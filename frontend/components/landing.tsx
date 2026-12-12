"use client";

import Link from "next/link";
import { useState } from "react";
import type { FormEvent } from "react";

const features = [
  {
    title: "Find your people",
    description: "Explore campus events by category and discover activities that match your interests.",
    icon: <><path d="M12 21s-7-4.35-7-11a4 4 0 0 1 7-2.65A4 4 0 0 1 19 10c0 6.65-7 11-7 11Z" /><path d="M8 12h8" /></>,
  },
  {
    title: "Save your spot",
    description: "Register online, keep your plans organized, and see your upcoming events in one place.",
    icon: <><rect x="4" y="5" width="16" height="15" rx="2" /><path d="M8 3v4m8-4v4M4 10h16m-11 5 2 2 4-4" /></>,
  },
  {
    title: "Stay in the know",
    description: "Get the details that matter, from event schedules and venues to registration updates.",
    icon: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9m-8 12h4" /></>,
  },
  {
    title: "Be part of campus life",
    description: "Meet your community, try something new, and make every campus moment count.",
    icon: <><circle cx="9" cy="8" r="3" /><circle cx="17" cy="9" r="2.5" /><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6m1-5a5 5 0 0 1 5 5" /></>,
  },
];

export function LandingPage() {
  const [contactMessage, setContactMessage] = useState("");

  function prepareEmail(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const subject = encodeURIComponent(`SorSU Eventify inquiry from ${form.get("name")}`);
    const body = encodeURIComponent(`Name: ${form.get("name")}\nEmail: ${form.get("email")}\n\n${form.get("message")}`);
    window.location.href = `mailto:cict@sorsu.edu.ph?subject=${subject}&body=${body}`;
    setContactMessage("Your email app should open with your message addressed to the CICT office.");
  }

  return (
    <div className="overflow-hidden bg-warm-white text-charcoal dark:bg-slate-950 dark:text-slate-100">
      <section id="home" className="relative isolate overflow-hidden bg-warm-white dark:bg-slate-950">
        <div aria-hidden="true" className="pointer-events-none absolute -right-32 -top-32 size-96 rounded-full bg-light-gold/70 blur-3xl dark:bg-sorsu-maroon/20" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 md:py-24 lg:grid-cols-[1.05fr_0.95fr] lg:px-8">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-muted-gold/50 bg-light-gold px-4 py-2 text-sm font-semibold text-deep-maroon">
              <span className="size-2 rounded-full bg-sorsu-maroon" />
              Sorsogon State University · Bulan Campus
            </span>
            <h1 className="mt-7 max-w-2xl font-display text-4xl font-bold leading-tight tracking-tight text-charcoal dark:text-white sm:text-5xl lg:text-6xl">
              Campus life, <span className="text-sorsu-maroon dark:text-sorsu-gold">happening now.</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-8 text-stone-600 dark:text-stone-300">
              Find your next campus experience. Discover events, meet your community, and make room for something that matters to you.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link href="/events" className="inline-flex min-h-12 items-center justify-center gap-3 rounded-xl bg-sorsu-maroon px-6 py-3 font-semibold text-white shadow-lg shadow-sorsu-maroon/20 transition hover:-translate-y-0.5 hover:bg-deep-maroon focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dark-gold focus-visible:ring-offset-2">
                Explore events <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="size-4" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6" /></svg>
              </Link>
              <Link href="/register" className="inline-flex min-h-12 items-center justify-center rounded-xl border border-stone-300 bg-white px-6 py-3 font-semibold text-charcoal transition hover:border-muted-gold hover:bg-light-gold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dark-gold focus-visible:ring-offset-2 dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:hover:bg-slate-800">
                Join the community
              </Link>
            </div>
            <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-stone-500 dark:text-stone-400">
              <span className="inline-flex items-center gap-2"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="size-4 shrink-0 text-sorsu-maroon dark:text-sorsu-gold" aria-hidden="true"><path d="m4 10 4 4 8-8" /></svg> Student-friendly registration</span>
              <span className="inline-flex items-center gap-2"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="size-4 shrink-0 text-sorsu-maroon dark:text-sorsu-gold" aria-hidden="true"><path d="m4 10 4 4 8-8" /></svg> Campus events in one place</span>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-xl">
            <div className="rounded-[2rem] bg-gradient-to-br from-deep-maroon via-dark-maroon to-sorsu-maroon p-5 shadow-2xl shadow-sorsu-maroon/20 sm:p-8">
              <div className="flex items-center justify-between text-white">
                <div>
                  <p className="text-sm font-medium text-light-gold">YOUR CAMPUS CALENDAR</p>
                  <p className="mt-1 font-display text-2xl font-semibold">Make it a moment.</p>
                </div>
                <span className="grid size-12 grid-cols-1 place-items-center rounded-2xl bg-white/10 text-sorsu-gold" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className="size-6">
                    <rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18m-12 5h.01M12 15h.01M15 15h.01M9 18h.01M12 18h.01" />
                  </svg>
                </span>
              </div>
              <div className="mt-8 space-y-3">
                <div className="rounded-2xl bg-white p-4 shadow-lg">
                  <div className="flex items-start gap-4">
                    <span className="grid size-12 shrink-0 grid-cols-1 place-items-center rounded-xl bg-soft-maroon font-display font-bold text-sorsu-maroon">12</span>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold uppercase tracking-widest text-sorsu-maroon">Campus activity</p>
                      <p className="mt-1 font-display font-semibold text-charcoal">Your next great idea starts here</p>
                      <p className="mt-2 text-sm text-stone-500">Discover what’s happening around campus</p>
                    </div>
                    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className="mt-0.5 size-4 shrink-0 text-muted-gold" aria-hidden="true"><path d="M6 14 14 6M7 6h7v7" /></svg>
                  </div>
                </div>
                <div className="flex items-center gap-3 rounded-2xl border border-white/20 bg-white/10 p-4 text-white">
                  <span className="grid size-10 shrink-0 grid-cols-1 place-items-center rounded-full bg-sorsu-gold text-deep-maroon" aria-hidden="true"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="size-4"><path d="m4 10 4 4 8-8" /></svg></span>
                  <div>
                    <p className="font-semibold">One place for campus life</p>
                    <p className="text-sm text-white/75">Find it. Join it. Be there.</p>
                  </div>
                </div>
              </div>
            </div>
            <div aria-hidden="true" className="absolute -bottom-5 -left-5 -z-10 size-28 rounded-full border-[12px] border-light-gold dark:border-slate-800" />
          </div>
        </div>
      </section>

      <section id="features" className="bg-white py-16 dark:bg-slate-900 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-sm font-bold uppercase tracking-[0.18em] text-sorsu-maroon dark:text-sorsu-gold">A better campus experience</span>
            <h2 className="mt-3 font-display text-3xl font-bold text-charcoal dark:text-white md:text-4xl">Make more of your time at SorSU.</h2>
            <p className="mt-4 text-stone-600 dark:text-stone-300">Everything you need to get involved, from finding an event to showing up.</p>
          </div>
          <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((feature) => (
              <article key={feature.title} className="group rounded-2xl border border-stone-200 bg-warm-white p-6 shadow-lg shadow-stone-900/5 transition duration-300 hover:-translate-y-1 hover:border-muted-gold/70 dark:border-slate-700 dark:bg-slate-800">
                <span className="grid size-12 grid-cols-1 place-items-center rounded-xl bg-soft-maroon text-sorsu-maroon transition group-hover:bg-sorsu-maroon group-hover:text-white dark:bg-slate-700 dark:text-sorsu-gold">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className="size-6" aria-hidden="true">{feature.icon}</svg>
                </span>
                <h3 className="mt-5 font-display text-lg font-semibold text-charcoal dark:text-white">{feature.title}</h3>
                <p className="mt-2 text-sm leading-6 text-stone-600 dark:text-stone-300">{feature.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="about" className="bg-light-gold/50 py-16 dark:bg-slate-950 sm:py-20">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 md:grid-cols-2 lg:gap-16 lg:px-8">
          <div className="relative overflow-hidden rounded-[2rem] bg-dark-maroon p-8 text-white shadow-xl sm:p-12">
            <div aria-hidden="true" className="absolute -right-10 -top-10 size-48 rounded-full border-[24px] border-white/10" />
            <span className="relative text-sm font-bold uppercase tracking-[0.18em] text-sorsu-gold">SorSU · Bulan Campus</span>
            <div className="relative mt-8 grid grid-cols-2 gap-3">
              <div className="min-h-32 rounded-2xl bg-white/10 p-5">
                <span className="grid size-12 grid-cols-1 place-items-center rounded-xl bg-white/10 text-sorsu-gold" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className="size-6"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21V5.5Z" /><path d="M4 6v15m4-13h8m-8 4h8" /></svg></span>
                <p className="mt-3 text-sm font-semibold">Learn together</p>
              </div>
              <div className="min-h-32 rounded-2xl bg-white/10 p-5">
                <span className="grid size-12 grid-cols-1 place-items-center rounded-xl bg-white/10 text-sorsu-gold" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className="size-6"><circle cx="9" cy="8" r="3" /><circle cx="17" cy="9" r="2.5" /><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6m1-5a5 5 0 0 1 5 5" /></svg></span>
                <p className="mt-3 text-sm font-semibold">Grow together</p>
              </div>
              <div className="min-h-32 rounded-2xl bg-white/10 p-5">
                <span className="grid size-12 grid-cols-1 place-items-center rounded-xl bg-white/10 text-sorsu-gold" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className="size-6"><rect x="4" y="5" width="16" height="15" rx="2" /><path d="M8 3v4m8-4v4M4 10h16m-11 5 2 2 4-4" /></svg></span>
                <p className="mt-3 text-sm font-semibold">Show up</p>
              </div>
              <div className="min-h-32 rounded-2xl bg-sorsu-gold p-5 text-deep-maroon">
                <span className="grid size-12 grid-cols-1 place-items-center rounded-xl bg-white/35" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className="size-6"><path d="M20.8 8.6c0 4.5-8.8 10-8.8 10s-8.8-5.5-8.8-10a4.6 4.6 0 0 1 8.8-1.9 4.6 4.6 0 0 1 8.8 1.9Z" /></svg></span>
                <p className="mt-3 text-sm font-semibold">Find your place</p>
              </div>
            </div>
          </div>
          <div>
            <span className="text-sm font-bold uppercase tracking-[0.18em] text-sorsu-maroon dark:text-sorsu-gold">More than a calendar</span>
            <h2 className="mt-3 font-display text-3xl font-bold text-charcoal dark:text-white md:text-4xl">Campus is better when you’re part of it.</h2>
            <p className="mt-5 leading-7 text-stone-600 dark:text-stone-300">
              SorSU Eventify brings the Bulan Campus community closer to the activities, ideas, and people that make student life meaningful.
            </p>
            <p className="mt-4 leading-7 text-stone-600 dark:text-stone-300">
              Browse upcoming events, register in a few steps, and keep track of the experiences you don’t want to miss.
            </p>
            <Link href="/events" className="mt-7 inline-flex items-center gap-2 font-semibold text-sorsu-maroon transition hover:gap-3 dark:text-sorsu-gold">
              See what’s happening <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="size-4" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6" /></svg>
            </Link>
          </div>
        </div>
      </section>

      <section id="contact" className="bg-warm-white py-16 dark:bg-slate-900 sm:py-20">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-[0.8fr_1.2fr] lg:px-8">
          <div>
            <span className="text-sm font-bold uppercase tracking-[0.18em] text-sorsu-maroon dark:text-sorsu-gold">Get in touch</span>
            <h2 className="mt-3 font-display text-3xl font-bold text-charcoal dark:text-white md:text-4xl">Have a question or an event idea?</h2>
            <p className="mt-4 max-w-md leading-7 text-stone-600 dark:text-stone-300">Contact the College of Information and Communication Technology office at cict@sorsu.edu.ph. Your email app will open with your message ready to send.</p>
            <p className="mt-6 text-sm text-stone-500 dark:text-stone-400">SorSU Bulan Campus · Sorsogon State University</p>
          </div>
          <form onSubmit={prepareEmail} className="rounded-2xl border border-stone-200 bg-white p-6 shadow-lg shadow-stone-900/5 dark:border-slate-700 dark:bg-slate-800 sm:p-8">
            <div className="grid gap-5 sm:grid-cols-2">
              <label className="flex flex-col gap-2 text-sm font-semibold text-charcoal dark:text-slate-100">
                <span>Your name</span>
                <input name="name" required maxLength={120} className="rounded-xl border border-stone-300 bg-white px-4 py-3 font-normal text-charcoal outline-none transition placeholder:text-stone-400 focus:border-sorsu-maroon focus:ring-2 focus:ring-sorsu-maroon/20 dark:border-slate-600 dark:bg-slate-900 dark:text-white" placeholder="Juan Dela Cruz" />
              </label>
              <label className="flex flex-col gap-2 text-sm font-semibold text-charcoal dark:text-slate-100">
                <span>Email address</span>
                <input name="email" type="email" required maxLength={255} className="rounded-xl border border-stone-300 bg-white px-4 py-3 font-normal text-charcoal outline-none transition placeholder:text-stone-400 focus:border-sorsu-maroon focus:ring-2 focus:ring-sorsu-maroon/20 dark:border-slate-600 dark:bg-slate-900 dark:text-white" placeholder="you@sorsu.edu.ph" />
              </label>
              <label className="flex flex-col gap-2 text-sm font-semibold text-charcoal dark:text-slate-100 sm:col-span-2">
                <span>Your message</span>
                <textarea name="message" required maxLength={2000} rows={4} className="resize-y rounded-xl border border-stone-300 bg-white px-4 py-3 font-normal text-charcoal outline-none transition placeholder:text-stone-400 focus:border-sorsu-maroon focus:ring-2 focus:ring-sorsu-maroon/20 dark:border-slate-600 dark:bg-slate-900 dark:text-white" placeholder="Tell us what’s on your mind…" />
              </label>
            </div>
            <div className="mt-5 flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
              <button type="submit" className="inline-flex min-h-12 items-center gap-3 rounded-xl bg-sorsu-maroon px-6 py-3 font-semibold text-white transition hover:bg-deep-maroon focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dark-gold focus-visible:ring-offset-2">
                Prepare email <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="size-4" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6" /></svg>
              </button>
              <p aria-live="polite" className="text-sm text-stone-500 dark:text-stone-400">{contactMessage}</p>
            </div>
          </form>
        </div>
      </section>
    </div>
  );
}
