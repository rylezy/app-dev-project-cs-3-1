"use client";
import { createContext, useContext, useEffect, useState, useCallback } from "react";
import type { ReactNode } from "react";
import { api, ApiError, describe, send, User } from "@/lib/api";
type Auth = { user: User | null; loading: boolean; error: string; refresh: () => Promise<void>; accept: (user: User) => void; signOut: () => Promise<void> };
const Context = createContext<Auth | null>(null);
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const refresh = useCallback(async () => {
    try { const result = await api<{ user: User }>("/api/user"); setUser(result.user); setError(""); }
    catch (e) { setUser(null); setError(e instanceof ApiError && e.status === 401 ? "" : describe(e)); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { const timer = setTimeout(() => { void refresh(); }, 0); return () => clearTimeout(timer); }, [refresh]);
  async function signOut() { await send<void>("/auth/logout"); setUser(null); setError(""); }
  return <Context.Provider value={{ user, loading, error, refresh, accept: setUser, signOut }}>{children}</Context.Provider>;
}
export function useAuth() { const value = useContext(Context); if (!value) throw new Error("Missing AuthProvider"); return value; }
