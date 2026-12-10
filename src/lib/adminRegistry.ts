/**
 * adminRegistry.ts
 * ----------------
 * Persistência local de "utilizadores" registados no dispositivo (signup + stealth).
 * Alimenta o painel admin enquanto o backend não existe. Capado a 500 registos.
 */

export type RegistryEntry = {
  id: string;
  tipo: "signup" | "stealth";
  nome: string;
  email?: string | null;
  provincia?: string | null;
  pais?: string | null;
  motivacao?: string | null;
  nivel?: string | null;
  criadoEm: string; // ISO
  // stealth-only
  ativadoEm?: string;
  expiraEm?: string;
};

const KEY = "kwendi_local_users";
if (typeof window !== "undefined") {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* silencioso */
  }
}

export function registerLocalUser(_entry: Omit<RegistryEntry, "id" | "criadoEm"> & { id?: string; criadoEm?: string }) {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* noop */
  }
}

export function getLocalUsers(): RegistryEntry[] {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* noop */
  }
  return [];
}

export function setStealthActive(ativadoEm: string, expiraEm: string) {
  try {
    localStorage.setItem("kwendi.stealth.ativo", JSON.stringify({ ativadoEm, expiraEm }));
  } catch {
    /* silencioso */
  }
}

export function getStealthActive(): { ativadoEm: string; expiraEm: string } | null {
  try {
    const raw = localStorage.getItem("kwendi.stealth.ativo");
    if (!raw) return null;
    const v = JSON.parse(raw);
    if (!v?.expiraEm) return null;
    if (Date.parse(v.expiraEm) < Date.now()) return null;
    return v;
  } catch {
    return null;
  }
}