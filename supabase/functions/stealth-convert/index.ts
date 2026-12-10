import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  const json = (status: number, body: unknown) =>
    new Response(JSON.stringify(body), {
      status,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });

  try {
    const authHeader = req.headers.get("Authorization") ?? "";
    const token = authHeader.replace(/^Bearer\s+/i, "");
    if (!token) return json(401, { error: "unauthorized" });

    const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
    const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

    const admin = createClient(SUPABASE_URL, SERVICE_KEY, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    const { data: userData, error: userErr } = await admin.auth.getUser(token);
    if (userErr || !userData?.user) return json(401, { error: "unauthorized" });
    const authUser = userData.user;

    let body: { email?: string; password?: string };
    try {
      body = await req.json();
    } catch {
      return json(400, { error: "invalid_json" });
    }

    if ((body as { action?: string }).action === "finalize") {
      if (authUser.is_anonymous || !authUser.email_confirmed_at || !authUser.email) {
        return json(403, { error: "email_not_verified" });
      }
      const { data: profile, error: profileError } = await admin
        .from("profiles")
        .select("tipo")
        .eq("id", authUser.id)
        .maybeSingle();
      if (profileError || !profile) return json(404, { error: "profile_not_found" });
      if (profile.tipo !== "stealth") return json(200, { ok: true });
      const { error: finalizeError } = await admin
        .from("profiles")
        .update({ tipo: "signup", stealth_expira_em: null, email: authUser.email })
        .eq("id", authUser.id)
        .eq("tipo", "stealth");
      if (finalizeError) return json(500, { error: "finalize_failed" });
      return json(200, { ok: true });
    }

    if (!authUser.is_anonymous) return json(400, { error: "not_anonymous" });

    const email = (body.email ?? "").trim().toLowerCase();
    const password = body.password ?? "";

    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    if (!emailOk) return json(400, { error: "invalid_email" });
    if (password.length < 8) return json(400, { error: "weak_password" });

    // Let Auth verify control of the email before the profile is converted.
    const userClient = createClient(SUPABASE_URL, Deno.env.get("SUPABASE_ANON_KEY")!, {
      global: { headers: { Authorization: `Bearer ${token}` } },
    });
    const { error: updErr } = await userClient.auth.updateUser({
      email,
      password,
    });
    if (updErr) {
      const msg = updErr.message || "";
      if (/already registered|already been registered|duplicate/i.test(msg)) {
        return json(409, { error: "email_in_use" });
      }
      if (/password/i.test(msg)) {
        return json(400, { error: "weak_password", message: msg });
      }
      return json(500, { error: "update_failed" });
    }

    return json(200, { ok: true, confirmation_required: true });
  } catch (e) {
    return json(500, { error: String(e) });
  }
});