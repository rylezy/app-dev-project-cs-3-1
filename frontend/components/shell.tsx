"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import type { ReactNode } from "react";
import { useAuth } from "./auth-provider";
import { describe, Role } from "@/lib/api";
export function Notice({ children, good = false }: { children: ReactNode; good?: boolean }) { return children ? <div role={good ? "status" : "alert"} className={`notice ${good ? "good" : ""}`}>{children}</div> : null; }
export function Gate({ children, roles }: { children: ReactNode; roles?: Role[] }) {
  const { user, loading, error, refresh } = useAuth();
  if (loading) return <div className="panel"><p role="status">Checking your session…</p></div>;
  if (error) return <div className="panel"><Notice>{error}</Notice><button onClick={() => void refresh()}>Retry session check</button></div>;
  if (!user) return <div className="panel"><h1>Sign in to continue</h1><p>Your account keeps your event registrations together.</p><Link className="button" href="/login">Log in</Link></div>;
  if (roles && !roles.includes(user.role)) return <div className="panel"><h1>Access restricted</h1><p>This page is for {roles.join(" or ")} accounts.</p><Link className="button" href={`/${user.role}`}>Go to your dashboard</Link></div>;
  return <>{children}</>;
}
export function Shell({ children }: { children: ReactNode }) {
  const { user, signOut } = useAuth(); const path = usePathname(); const router = useRouter();
  const [error, setError] = useState(""); const [busy, setBusy] = useState(false);
  const links = [{ href: "/events", name: "Explore events" }, ...(user ? [{ href: `/${user.role}`, name: "Dashboard" }] : []), ...(user?.role === "student" ? [{ href: "/student/my-events", name: "My events" }] : []), ...(user?.role === "organizer" ? [{ href: "/organizer/events", name: "Manage events" }] : []), ...(user?.role === "admin" ? [{ href: "/admin/users", name: "Accounts" }, { href: "/admin/categories", name: "Categories" }, { href: "/admin/events", name: "All events" }] : [])];
  async function exit() { setBusy(true); try { await signOut(); router.push("/login"); } catch (e) { setError(describe(e)); } finally { setBusy(false); } }
  return <><a className="skip" href="#content">Skip to content</a><header className="topbar"><Link className="brand" href="/events"><span className="brandmark">E</span><span>SorSU <strong>Eventify</strong><small>BULAN CAMPUS</small></span></Link><nav aria-label="Main navigation">{links.map(l => <Link key={l.href} className={path === l.href ? "selected" : ""} href={l.href}>{l.name}</Link>)}</nav><div className="account">{user ? <><span>{user.name}<small>{user.role}</small></span><button className="secondary" onClick={exit} disabled={busy}>{busy ? "Leaving…" : "Log out"}</button></> : <><Link href="/login">Log in</Link><Link className="button" href="/register">Join Eventify</Link></>}</div></header><main id="content" className="container"><Notice>{error}</Notice>{children}</main><footer className="footer">SorSU Eventify · Sorsogon State University — Bulan Campus<span>Discover. Participate. Connect.</span></footer></>;
}
