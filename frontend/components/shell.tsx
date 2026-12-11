"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { useAuth } from "./auth-provider";
import { describe, Role } from "@/lib/api";

export function Notice({ children, good = false }: { children: ReactNode; good?: boolean }) {
  return children ? <div role={good ? "status" : "alert"} className={`notice ${good ? "good" : ""}`}>{children}</div> : null;
}

export function Gate({ children, roles }: { children: ReactNode; roles?: Role[] }) {
  const { user, loading, error, refresh } = useAuth();
  if (loading) return <div className="panel"><p role="status">Checking your session…</p></div>;
  if (error) return <div className="panel"><Notice>{error}</Notice><button onClick={() => void refresh()}>Retry session check</button></div>;
  if (!user) return <div className="panel"><h1>Sign in to continue</h1><p>Your account keeps your event registrations together.</p><Link className="button" href="/login">Log in</Link></div>;
  if (roles && !roles.includes(user.role)) return <div className="panel"><h1>Access restricted</h1><p>This page is for {roles.join(" or ")} accounts.</p><Link className="button" href={`/${user.role}`}>Go to your dashboard</Link></div>;
  return <>{children}</>;
}

export function Shell({ children }: { children: ReactNode }) {
  const { user, signOut } = useAuth();
  const path = usePathname();
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const links = [
    { href: "/", name: "Home" },
    { href: "/events", name: "Explore events" },
    { href: "/#about", name: "About SorSU" },
    { href: "/#contact", name: "Contact" },
    ...(user ? [{ href: `/${user.role}`, name: "Dashboard" }] : []),
    ...(user?.role === "student" ? [{ href: "/student/my-events", name: "My events" }] : []),
    ...(user?.role === "organizer" ? [{ href: "/organizer/events", name: "Manage events" }] : []),
    ...(user?.role === "admin" ? [
      { href: "/admin/users", name: "Accounts" },
      { href: "/admin/categories", name: "Categories" },
      { href: "/admin/events", name: "All events" },
    ] : []),
  ];

  useEffect(() => {
    const savedTheme = localStorage.getItem("eventify-theme");
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const enabled = savedTheme ? savedTheme === "dark" : prefersDark;
    document.documentElement.classList.toggle("dark", enabled);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setMenuOpen(false);
    }
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [menuOpen]);

  function toggleTheme() {
    const next = !document.documentElement.classList.contains("dark");
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem("eventify-theme", next ? "dark" : "light");
  }

  async function exit() {
    setBusy(true);
    try {
      await signOut();
      router.push("/login");
    } catch (e) {
      setError(describe(e));
    } finally {
      setBusy(false);
    }
  }

  const navClass = "rounded-lg px-3 py-2 text-sm font-medium text-stone-700 transition hover:bg-soft-maroon hover:text-sorsu-maroon focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dark-gold dark:text-slate-200 dark:hover:bg-slate-800 dark:hover:text-sorsu-gold";
  const controlClass = "!inline-flex !size-11 !items-center !justify-center !rounded-xl !border-0 !bg-transparent !p-2 !text-charcoal !shadow-none transition hover:!bg-soft-maroon focus-visible:!ring-2 focus-visible:!ring-dark-gold dark:!text-slate-100 dark:hover:!bg-slate-800";

  return <>
    <a className="skip" href="#content">Skip to content</a>
    <header className="sticky top-0 z-50 border-b border-stone-200/80 bg-white/80 shadow-sm backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/80">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        <Link href="/" className="group inline-flex min-w-0 items-center gap-3 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dark-gold" aria-label="SorSU Eventify home">
          <span className="grid size-11 shrink-0 grid-cols-1 place-items-center rounded-full border-2 border-muted-gold bg-warm-white text-sorsu-maroon shadow-sm transition group-hover:scale-105" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="size-7">
              <path d="m2.5 8 9.5-5 9.5 5-9.5 5-9.5-5Z" className="fill-light-gold" />
              <path d="M6 10v5c3.5 2.5 8.5 2.5 12 0v-5M21.5 8.5v6" />
            </svg>
          </span>
          <span className="min-w-0">
            <span className="block truncate font-display text-base font-bold leading-tight text-charcoal dark:text-white sm:text-lg">SorSU Eventify</span>
            <span className="mt-1 block text-[9px] font-semibold tracking-[0.2em] text-stone-500 dark:text-stone-400">BULAN CAMPUS</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Main navigation">
          {links.map(link => <Link key={link.href} href={link.href} aria-current={path === link.href ? "page" : undefined} className={navClass}>{link.name}</Link>)}
          <Link href={user ? `/${user.role}` : "/login"} className="ml-2 inline-flex min-h-10 items-center justify-center rounded-xl bg-sorsu-maroon px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-deep-maroon focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dark-gold focus-visible:ring-offset-2">
            {user ? "My portal" : "Log in"}
          </Link>
        </nav>

        <div className="flex shrink-0 items-center gap-1">
          <button type="button" className={controlClass} onClick={toggleTheme} aria-label="Toggle dark mode" title="Toggle dark mode">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-5 dark:hidden" aria-hidden="true"><path d="M20.5 15.5A8.5 8.5 0 0 1 8.5 3.5 8.5 8.5 0 1 0 20.5 15.5Z" /></svg>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="hidden size-5 dark:block" aria-hidden="true"><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" /></svg>
          </button>
          <button type="button" className={`${controlClass} md:!hidden`} onClick={() => setMenuOpen(open => !open)} aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"} aria-expanded={menuOpen} aria-controls="mobile-navigation">
            <span className="relative block size-5" aria-hidden="true">
              <span className={`absolute left-0 top-1 block h-0.5 w-5 rounded-full bg-current transition duration-300 ${menuOpen ? "translate-y-[6px] rotate-45" : ""}`} />
              <span className={`absolute left-0 top-[10px] block h-0.5 w-5 rounded-full bg-current transition duration-300 ${menuOpen ? "opacity-0" : "opacity-100"}`} />
              <span className={`absolute left-0 top-4 block h-0.5 w-5 rounded-full bg-current transition duration-300 ${menuOpen ? "-translate-y-[6px] -rotate-45" : ""}`} />
            </span>
          </button>
        </div>
      </div>
    </header>

    <button type="button" aria-label="Close navigation overlay" tabIndex={menuOpen ? 0 : -1} aria-hidden={!menuOpen} onClick={() => setMenuOpen(false)} className={`fixed inset-0 z-40 bg-slate-950/45 transition-opacity duration-300 md:hidden ${menuOpen ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"}`} />
    <nav id="mobile-navigation" aria-label="Mobile navigation" aria-hidden={!menuOpen} inert={!menuOpen} className={`fixed inset-y-0 right-0 z-50 flex w-[min(21rem,88vw)] flex-col overflow-y-auto bg-white px-6 pb-8 pt-6 shadow-2xl transition-transform duration-300 ease-in-out dark:bg-slate-900 md:hidden ${menuOpen ? "translate-x-0" : "translate-x-full"}`}>
      <div className="mb-6 flex items-center justify-between">
        <span className="font-display text-lg font-bold text-charcoal dark:text-white">Menu</span>
        <button type="button" className={controlClass} onClick={() => setMenuOpen(false)} aria-label="Close menu"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="size-5" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" /></svg></button>
      </div>
      <div className="flex flex-col gap-1">
        {links.map(link => <Link key={link.href} href={link.href} onClick={() => setMenuOpen(false)} aria-current={path === link.href ? "page" : undefined} className="rounded-xl px-4 py-3 font-medium text-stone-700 transition hover:bg-soft-maroon hover:text-sorsu-maroon focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dark-gold dark:text-slate-200 dark:hover:bg-slate-800 dark:hover:text-sorsu-gold">{link.name}</Link>)}
      </div>
      <div className="mt-auto grid gap-3 pt-8">
        {user
          ? <button type="button" onClick={() => { setMenuOpen(false); void exit(); }} disabled={busy} className="inline-flex min-h-12 items-center justify-center rounded-xl bg-sorsu-maroon px-5 py-3 font-semibold text-white transition hover:bg-deep-maroon disabled:opacity-60">{busy ? "Leaving…" : "Log out"}</button>
          : <Link href="/register" onClick={() => setMenuOpen(false)} className="inline-flex min-h-12 items-center justify-center rounded-xl bg-sorsu-maroon px-5 py-3 font-semibold text-white transition hover:bg-deep-maroon">Create student account</Link>}
      </div>
    </nav>

    <main id="content" className={path === "/" ? "w-full" : "container"}>
      <div className="mx-auto max-w-7xl px-4 pt-4 sm:px-6 lg:px-8"><Notice>{error}</Notice></div>
      {children}
    </main>

    <footer className="border-t border-stone-200 bg-white text-charcoal dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr] lg:px-8">
        <div>
          <Link href="/" className="font-display text-lg font-bold text-charcoal dark:text-white">SorSU Eventify</Link>
          <p className="mt-3 max-w-sm text-sm leading-6 text-stone-600 dark:text-stone-400">Discover campus events, connect with your community, and make the most of life at SorSU Bulan Campus.</p>
        </div>
        <div>
          <h2 className="font-display text-sm font-semibold text-charcoal dark:text-white">Explore</h2>
          <div className="mt-3 grid justify-items-start gap-2 text-sm text-stone-600 dark:text-stone-400">
            <Link href="/events" className="transition hover:text-sorsu-maroon dark:hover:text-sorsu-gold">Browse events</Link>
            <Link href="/register" className="transition hover:text-sorsu-maroon dark:hover:text-sorsu-gold">Create an account</Link>
            <Link href="/login" className="transition hover:text-sorsu-maroon dark:hover:text-sorsu-gold">Log in</Link>
          </div>
        </div>
        <div>
          <h2 className="font-display text-sm font-semibold text-charcoal dark:text-white">Stay connected</h2>
          <p className="mt-3 text-sm text-stone-600 dark:text-stone-400">Sorsogon State University · Bulan Campus</p>
          <div className="mt-4 flex items-center gap-3" role="group" aria-label="Social media">
            <span aria-label="Facebook" title="Facebook" className="grid size-9 grid-cols-1 place-items-center rounded-full bg-soft-maroon text-sorsu-maroon dark:bg-slate-800 dark:text-sorsu-gold">
              <svg viewBox="0 0 24 24" fill="currentColor" className="size-4" aria-hidden="true"><path d="M13.4 21v-8h2.7l.4-3h-3.1V8.1c0-.9.3-1.5 1.6-1.5h1.7V4a22 22 0 0 0-2.5-.1c-2.5 0-4.2 1.5-4.2 4.3V10H7.2v3h2.8v8h3.4Z" /></svg>
            </span>
            <span aria-label="Instagram" title="Instagram" className="grid size-9 grid-cols-1 place-items-center rounded-full bg-soft-maroon text-sorsu-maroon dark:bg-slate-800 dark:text-sorsu-gold">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="size-4" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><path d="M17.5 6.5h.01" /></svg>
            </span>
            <span aria-label="Email" title="Email" className="grid size-9 grid-cols-1 place-items-center rounded-full bg-soft-maroon text-sorsu-maroon dark:bg-slate-800 dark:text-sorsu-gold">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="size-4" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m4 7 8 6 8-6" /></svg>
            </span>
          </div>
        </div>
      </div>
      <div className="border-t border-stone-200 px-4 py-5 text-center text-xs text-stone-500 dark:border-slate-800 dark:text-stone-400">
        © {new Date().getFullYear()} SorSU Eventify · Sorsogon State University — Bulan Campus
      </div>
    </footer>
  </>;
}
