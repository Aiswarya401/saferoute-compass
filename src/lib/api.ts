// Data layer. If VITE_API_URL is set, talks to the Express + MySQL backend in /backend.
// Otherwise uses browser localStorage so the prototype works stand-alone (demo mode).

export const API_URL = (import.meta.env["VITE_API_URL"] as string | undefined)?.replace(/\/$/, "");
export const DEMO_MODE = !API_URL;

export interface User { id: number; name: string; email: string; phone?: string | undefined }
export interface Contact { id: number; name: string; phone: string; relation?: string | undefined }
export interface Trip { id: number; origin: string; destination: string; route_name: string; distance_km: number; minutes: number; safety_score: number; risk: string; created_at: string }
export interface SosEvent { id: number; lat: number; lng: number; location_label: string; status: string; created_at: string }

const isBrowser = () => typeof window !== "undefined";
const read = <T,>(k: string, d: T): T => {
  if (!isBrowser()) return d;
  try { return JSON.parse(localStorage.getItem("sr_" + k) || "null") ?? d; } catch { return d; }
};
const write = (k: string, v: unknown) => localStorage.setItem("sr_" + k, JSON.stringify(v));
const listeners = new Set<() => void>();
export const onAuthChange = (fn: () => void) => { listeners.add(fn); return () => listeners.delete(fn); };
const emit = () => listeners.forEach((f) => f());

async function http<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = read<string | null>("token", null);
  const res = await fetch(API_URL + path, {
    ...init,
    headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}), ...init.headers },
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(body.error || "Request failed");
  return body as T;
}

export const getUser = (): User | null => read<User | null>("user", null);

type LocalUser = User & { password: string };
const uid = () => Date.now() + Math.floor(Math.random() * 1000);
const myKey = (k: string) => `${k}_${getUser()?.id ?? 0}`;

export async function register(name: string, email: string, password: string, phone?: string) {
  if (!DEMO_MODE) {
    const r = await http<{ token: string; user: User }>("/api/auth/register", { method: "POST", body: JSON.stringify({ name, email, password, phone }) });
    write("token", r.token); write("user", r.user); emit(); return r.user;
  }
  const users = read<LocalUser[]>("users", []);
  if (users.some((u) => u.email === email.toLowerCase())) throw new Error("An account with this email already exists");
  // Demo mode only: stored locally in this browser. The real backend hashes passwords with bcrypt.
  const u: LocalUser = { id: uid(), name, email: email.toLowerCase(), phone, password };
  write("users", [...users, u]);
  const { password: _p, ...pub } = u; write("user", pub); emit(); return pub;
}

export async function login(email: string, password: string) {
  if (!DEMO_MODE) {
    const r = await http<{ token: string; user: User }>("/api/auth/login", { method: "POST", body: JSON.stringify({ email, password }) });
    write("token", r.token); write("user", r.user); emit(); return r.user;
  }
  const u = read<LocalUser[]>("users", []).find((x) => x.email === email.toLowerCase() && x.password === password);
  if (!u) throw new Error("Incorrect email or password");
  const { password: _p, ...pub } = u; write("user", pub); emit(); return pub;
}

export function logout() { localStorage.removeItem("sr_user"); localStorage.removeItem("sr_token"); emit(); }

export async function updateProfile(name: string, phone: string) {
  if (!DEMO_MODE) { const u = await http<User>("/api/users/me", { method: "PUT", body: JSON.stringify({ name, phone }) }); write("user", u); emit(); return u; }
  const u = { ...getUser()!, name, phone };
  write("users", read<LocalUser[]>("users", []).map((x) => (x.id === u.id ? { ...x, name, phone } : x)));
  write("user", u); emit(); return u;
}

function localList<T extends { id: number }>(k: string) {
  return {
    all: () => read<T[]>(myKey(k), []),
    add: (item: Omit<T, "id">) => { const v = { ...item, id: uid() } as T; write(myKey(k), [v, ...read<T[]>(myKey(k), [])]); return v; },
    remove: (id: number) => write(myKey(k), read<T[]>(myKey(k), []).filter((x) => x.id !== id)),
  };
}

export const contacts = {
  list: async () => (DEMO_MODE ? localList<Contact>("contacts").all() : http<Contact[]>("/api/contacts")),
  add: async (c: Omit<Contact, "id">) => (DEMO_MODE ? localList<Contact>("contacts").add(c) : http<Contact>("/api/contacts", { method: "POST", body: JSON.stringify(c) })),
  remove: async (id: number) => { if (DEMO_MODE) localList<Contact>("contacts").remove(id); else await http(`/api/contacts/${id}`, { method: "DELETE" }); },
};

export const trips = {
  list: async () => (DEMO_MODE ? localList<Trip>("trips").all() : http<Trip[]>("/api/trips")),
  add: async (t: Omit<Trip, "id" | "created_at">) => DEMO_MODE ? localList<Trip>("trips").add({ ...t, created_at: new Date().toISOString() }) : http<Trip>("/api/trips", { method: "POST", body: JSON.stringify(t) }),
};

export const sos = {
  list: async () => (DEMO_MODE ? localList<SosEvent>("sos").all() : http<SosEvent[]>("/api/sos")),
  create: async (e: { lat: number; lng: number; location_label: string }) => DEMO_MODE
    ? localList<SosEvent>("sos").add({ ...e, status: "simulated", created_at: new Date().toISOString() })
    : http<SosEvent>("/api/sos", { method: "POST", body: JSON.stringify(e) }),
};
