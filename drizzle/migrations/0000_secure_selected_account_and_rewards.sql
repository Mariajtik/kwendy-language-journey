-- Profile identity and lifecycle fields remain server-managed.
REVOKE INSERT, UPDATE, DELETE ON public.profiles FROM authenticated;
GRANT UPDATE (nome, provincia, pais, motivacao, fonte_kwendi, chokwe, objetivo_diario, nivel_declarado, avatar_url)
  ON public.profiles TO authenticated;

-- A device becomes trusted only after otp-verify writes it with service_role.
DROP POLICY IF EXISTS user_devices_insert_own ON public.user_devices;
DROP POLICY IF EXISTS user_devices_update_own ON public.user_devices;
REVOKE INSERT, UPDATE ON public.user_devices FROM authenticated;
GRANT SELECT, DELETE ON public.user_devices TO authenticated;

-- Friendship acceptance is performed by aceitar_pedido_amizade, which checks the recipient.
DROP POLICY IF EXISTS "update if involved" ON public.friendships;
REVOKE UPDATE ON public.friendships FROM authenticated;

-- Users can edit only their own pending posts; moderation remains service-role only.
DROP POLICY IF EXISTS "update own" ON public.community_posts;
CREATE POLICY "update own pending" ON public.community_posts
  FOR UPDATE TO authenticated
  USING (user_id = (select auth.uid()) AND status = 'pending'::public.community_status)
  WITH CHECK (user_id = (select auth.uid()) AND status = 'pending'::public.community_status);

-- A role lookup may only answer for the caller's own account.
CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT COALESCE((select auth.uid()) = _user_id, false)
    AND EXISTS (
      SELECT 1 FROM public.user_roles
      WHERE user_id = _user_id AND role = _role
    );
$$;
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated, service_role;

-- Ranking excludes administrators without exposing arbitrary role lookups.
CREATE OR REPLACE FUNCTION public.listar_ranking(_limit integer DEFAULT 100)
RETURNS TABLE(user_id uuid, nome text, avatar_url text, xp integer, ofensiva integer)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT p.user_id, pr.nome, pr.avatar_url, p.xp, p.ofensiva
  FROM public.progresso p
  JOIN public.profiles pr ON pr.id = p.user_id
  WHERE pr.tipo = 'signup'::public.profile_tipo
    AND NOT EXISTS (
      SELECT 1 FROM public.user_roles ur
      WHERE ur.user_id = p.user_id AND ur.role = 'admin'::public.app_role
    )
  ORDER BY p.xp DESC
  LIMIT GREATEST(1, LEAST(COALESCE(_limit, 100), 200));
$$;
REVOKE EXECUTE ON FUNCTION public.listar_ranking(integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.listar_ranking(integer) TO authenticated;

-- Public community cards expose only display name and avatar, never location.
CREATE OR REPLACE FUNCTION public.get_public_profiles(_ids uuid[])
RETURNS TABLE(id uuid, nome text, avatar_url text, provincia text, pais text)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT p.id, p.nome, p.avatar_url, NULL::text, NULL::text
  FROM public.profiles p
  WHERE p.id = ANY(_ids)
    AND NOT EXISTS (
      SELECT 1 FROM public.user_roles ur
      WHERE ur.user_id = p.id AND ur.role = 'admin'::public.app_role
    );
$$;
REVOKE EXECUTE ON FUNCTION public.get_public_profiles(uuid[]) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_public_profiles(uuid[]) TO authenticated;

-- Social graph functions are scoped to the signed-in account.
CREATE OR REPLACE FUNCTION public.listar_amigos(_uid uuid)
RETURNS TABLE(id uuid, nome text, avatar_url text, xp integer)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT pr.id, pr.nome, pr.avatar_url, COALESCE(pg.xp, 0)::integer
  FROM public.friendships f
  JOIN public.profiles pr
    ON pr.id = CASE WHEN f.requester_id = _uid THEN f.addressee_id ELSE f.requester_id END
  LEFT JOIN public.progresso pg ON pg.user_id = pr.id
  WHERE _uid = (select auth.uid())
    AND (f.requester_id = _uid OR f.addressee_id = _uid)
    AND f.status = 'accepted';
$$;

CREATE OR REPLACE FUNCTION public.contar_amizades(_uid uuid)
RETURNS TABLE(seguidores integer, seguindo integer)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT
    count(*) FILTER (WHERE f.addressee_id = _uid AND f.status = 'accepted')::integer,
    count(*) FILTER (WHERE f.requester_id = _uid AND f.status = 'accepted')::integer
  FROM public.friendships f
  WHERE _uid = (select auth.uid());
$$;
REVOKE EXECUTE ON FUNCTION public.listar_amigos(uuid) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.contar_amizades(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.listar_amigos(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.contar_amizades(uuid) TO authenticated;

-- Streak updates require a lesson event recorded by the signed-in account today.
CREATE OR REPLACE FUNCTION public.aplicar_ofensiva_diaria()
RETURNS TABLE(ofensiva integer, chamas_congeladas integer, ofensiva_hoje boolean, quebrada boolean, incrementou boolean)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  _uid uuid := auth.uid();
  _row public.progresso%ROWTYPE;
  _dias_saltados integer;
  _quebrada boolean := false;
  _incrementou boolean := false;
  _hoje date := current_date;
BEGIN
  IF _uid IS NULL THEN RAISE EXCEPTION 'not_authenticated'; END IF;
  IF NOT EXISTS (
    SELECT 1 FROM public.lesson_events e
    WHERE e.user_id = _uid AND e.finished_at::date = _hoje
  ) THEN
    RAISE EXCEPTION 'lesson_required';
  END IF;

  PERFORM public._ensure_progresso_row(_uid);
  SELECT * INTO _row FROM public.progresso WHERE user_id = _uid FOR UPDATE;

  IF _row.ofensiva_ultimo_dia = _hoje THEN
    UPDATE public.progresso SET ofensiva_hoje = true WHERE user_id = _uid
    RETURNING public.progresso.ofensiva, public.progresso.chamas_congeladas, public.progresso.ofensiva_hoje
    INTO ofensiva, chamas_congeladas, ofensiva_hoje;
    quebrada := false; incrementou := false; RETURN NEXT; RETURN;
  END IF;

  IF _row.ofensiva_ultimo_dia IS NULL THEN
    UPDATE public.progresso
       SET ofensiva = 1, ofensiva_hoje = true, ofensiva_ultimo_dia = _hoje
     WHERE user_id = _uid
    RETURNING public.progresso.ofensiva, public.progresso.chamas_congeladas, public.progresso.ofensiva_hoje
    INTO ofensiva, chamas_congeladas, ofensiva_hoje;
    quebrada := false; incrementou := true; RETURN NEXT; RETURN;
  END IF;

  _dias_saltados := (_hoje - _row.ofensiva_ultimo_dia) - 1;
  IF _dias_saltados <= 0 THEN
    UPDATE public.progresso
       SET ofensiva = _row.ofensiva + 1, ofensiva_hoje = true, ofensiva_ultimo_dia = _hoje
     WHERE user_id = _uid
    RETURNING public.progresso.ofensiva, public.progresso.chamas_congeladas, public.progresso.ofensiva_hoje
    INTO ofensiva, chamas_congeladas, ofensiva_hoje;
    quebrada := false; incrementou := true; RETURN NEXT; RETURN;
  END IF;

  IF _row.chamas_congeladas >= _dias_saltados THEN
    UPDATE public.progresso
       SET chamas_congeladas = _row.chamas_congeladas - _dias_saltados,
           ofensiva = _row.ofensiva + 1,
           ofensiva_hoje = true,
           ofensiva_ultimo_dia = _hoje
     WHERE user_id = _uid
    RETURNING public.progresso.ofensiva, public.progresso.chamas_congeladas, public.progresso.ofensiva_hoje
    INTO ofensiva, chamas_congeladas, ofensiva_hoje;
    quebrada := false; incrementou := true; RETURN NEXT; RETURN;
  END IF;

  UPDATE public.progresso
     SET chamas_congeladas = 0, ofensiva = 1, ofensiva_hoje = true, ofensiva_ultimo_dia = _hoje
   WHERE user_id = _uid
  RETURNING public.progresso.ofensiva, public.progresso.chamas_congeladas, public.progresso.ofensiva_hoje
  INTO ofensiva, chamas_congeladas, ofensiva_hoje;
  quebrada := true; incrementou := false; RETURN NEXT;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.aplicar_ofensiva_diaria() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.aplicar_ofensiva_diaria() TO authenticated;

-- A streak shield is charged atomically at the existing shop price of 80 diamonds.
CREATE OR REPLACE FUNCTION public.adicionar_chama_congelada(_qtd integer DEFAULT 1)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  _uid uuid := auth.uid();
  _row public.progresso%ROWTYPE;
  _novo integer;
BEGIN
  IF _uid IS NULL THEN RAISE EXCEPTION 'not_authenticated'; END IF;
  IF _qtd <= 0 THEN RAISE EXCEPTION 'invalid_qty'; END IF;
  PERFORM public._ensure_progresso_row(_uid);
  SELECT * INTO _row FROM public.progresso WHERE user_id = _uid FOR UPDATE;
  IF _row.diamantes::bigint < 80::bigint * _qtd THEN RAISE EXCEPTION 'insufficient_diamonds'; END IF;
  UPDATE public.progresso
     SET chamas_congeladas = chamas_congeladas + _qtd,
         diamantes = diamantes - (80 * _qtd)
   WHERE user_id = _uid
  RETURNING chamas_congeladas INTO _novo;
  RETURN _novo;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.adicionar_chama_congelada(integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.adicionar_chama_congelada(integer) TO authenticated;

-- These balance-granting RPCs are not used by the app; do not expose them to clients.
REVOKE EXECUTE ON FUNCTION public.resgatar_conquista(text, integer, integer) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.aplicar_recompensa(integer, integer, integer) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.adicionar_bau(text, integer) FROM PUBLIC, anon, authenticated;
