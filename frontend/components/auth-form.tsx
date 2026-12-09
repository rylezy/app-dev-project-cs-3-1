"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useRouter } from "next/navigation";
import { describe, roleHome, send, User } from "@/lib/api";
import { useAuth } from "./auth-provider";
import { Notice } from "./shell";
export function AuthForm({ register = false }: { register?: boolean }) {
  const { user, loading, accept } = useAuth(); const router = useRouter();
  const [busy, setBusy] = useState(false); const [error, setError] = useState("");
  useEffect(() => { if (user) router.replace(roleHome(user.role)); }, [user, router]);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setError("");
    const fields = Object.fromEntries(new FormData(e.currentTarget));
    try { const result = await send<{ user: User }>(`/auth/${register ? "register" : "login"}`, fields); accept(result.user); router.replace(roleHome(result.user.role)); }
    catch (err) { setError(describe(err)); } finally { setBusy(false); }
  }
  if (loading || user) return <p role="status">Checking your session…</p>;
  return <section className="panel auth"><span className="eyebrow">Your campus, connected</span><h1>{register ? "Join your campus community." : "Good to see you again."}</h1><p>{register ? "Create a student account to register for campus events." : "Log in to discover events and keep track of your participation."}</p><Notice>{error}</Notice><form onSubmit={submit} className="form-grid">
    {register && <div className="wide"><label htmlFor="name">Full name</label><input id="name" name="name" required maxLength={255} autoComplete="name" /></div>}
    <div className="wide"><label htmlFor="email">Email address</label><input id="email" name="email" type="email" required maxLength={255} autoComplete="username" /></div>
    {register && <><div><label htmlFor="student_number">Student number</label><input id="student_number" name="student_number" required maxLength={50} /></div><div><label htmlFor="year_level">Year level</label><select id="year_level" name="year_level" required><option value="">Select year</option>{[1,2,3,4,5,6].map(n => <option key={n} value={n}>Year {n}</option>)}</select></div><div className="wide"><label htmlFor="program">Program / course</label><input id="program" name="program" required maxLength={150} placeholder="e.g. BS Computer Science" /></div></>}
    <div className="wide"><label htmlFor="password">Password</label><input id="password" name="password" type="password" required minLength={register ? 8 : undefined} maxLength={128} autoComplete={register ? "new-password" : "current-password"} />{register && <small>At least 8 characters, including letters and numbers.</small>}</div>
    {register && <div className="wide"><label htmlFor="password_confirmation">Confirm password</label><input id="password_confirmation" name="password_confirmation" type="password" required maxLength={128} autoComplete="new-password" /></div>}
    <button className="wide" disabled={busy}>{busy ? "Please wait…" : register ? "Create student account" : "Log in"}</button>
  </form><p className="small">{register ? "Already have an account? " : "New to Eventify? "}<Link className="link" href={register ? "/login" : "/register"}>{register ? "Log in" : "Create an account"}</Link></p></section>;
}
