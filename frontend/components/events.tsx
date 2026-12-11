"use client";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Category, EventRecord, Page, when } from "@/lib/api";
import { useApi } from "@/lib/use-api";
import { Notice } from "./shell";
export function Badge({ value }: { value: string }) { return <span className={`badge ${value}`}>{value.replaceAll("_", " ")}</span>; }
export function EventCard({ event }: { event: EventRecord }) {
  return (
    <article className="card">
      <div className={`cover ${event.banner_url ? "photo" : ""}`}>
        {event.banner_url
          ? <Image unoptimized width={1200} height={600} src={event.banner_url} alt="" />
          : <>
            <span>{event.category.name.slice(0, 2).toUpperCase()}</span>
            <span className="grid size-10 shrink-0 grid-cols-1 place-items-center rounded-full bg-white/40">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="size-5" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9" /></svg>
            </span>
          </>}
      </div>
      <div className="card-body">
        <Badge value={event.category.name} />
        <h2><Link href={`/events/${event.id}`}>{event.title}</Link></h2>
        <div className="meta">
          <span className="flex min-w-0 items-center gap-2">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="size-4 shrink-0" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>
            <span>{when(event.starts_at)}</span>
          </span>
          <span className="flex min-w-0 items-center gap-2">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="size-4 shrink-0" aria-hidden="true"><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" /></svg>
            <span>{event.venue}</span>
          </span>
          <span>{event.capacity === null ? "Open capacity" : `${Math.max(0,event.capacity-event.active_registrations_count)} slots remaining`}</span>
        </div>
        <div className="toolbar">
          <span className="small muted">By {event.organizer.name}</span>
          <Link className="link small inline-flex items-center gap-1" href={`/events/${event.id}`}>
            View event
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="size-4" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6" /></svg>
          </Link>
        </div>
      </div>
    </article>
  );
}
export function Pagination({ page, last, change }: { page: number; last: number; change: (n: number) => void }) { return last > 1 ? <div className="pagination"><button className="secondary" disabled={page <= 1} onClick={() => change(page-1)}>Previous</button><span>Page {page} of {last}</span><button className="secondary" disabled={page >= last} onClick={() => change(page+1)}>Next</button></div> : null; }
export function EventCatalogue() {
  const [page, setPage] = useState(1); const [filters, setFilters] = useState({ search: "", category: "", period: "upcoming" });
  const categories = useApi<Category[]>("/api/categories");
  const query = new URLSearchParams({ ...filters, page: String(page) });
  const events = useApi<Page<EventRecord>>(`/api/events?${query}`);
  return <><section className="hero"><span className="eyebrow">Sorsogon State University · Bulan</span><h1>Find your next<br />campus experience.</h1><p>Workshops, conversations, competitions, and everything in between. Make room for something that matters to you.</p><div className="pill-list"><span className="badge">Learn something new</span><span className="badge">Meet your community</span><span className="badge">Be part of campus life</span></div></section><div className="toolbar"><div><span className="eyebrow">Discover & participate</span><h2>What’s happening on campus</h2></div><span className="muted">Schedules shown in Philippine time</span></div><form className="filters" onSubmit={e => { e.preventDefault(); const f = new FormData(e.currentTarget); setFilters({ search: String(f.get("search") || ""), category: String(f.get("category") || ""), period: String(f.get("period") || "upcoming") }); setPage(1); }}><div><label htmlFor="search">Search events</label><input id="search" name="search" placeholder="Search by title or venue…" /></div><div><label htmlFor="category">Category</label><select id="category" name="category"><option value="">All categories</option>{categories.data?.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div><div className="row"><select aria-label="Event period" name="period"><option value="upcoming">Upcoming</option><option value="all">All published history</option></select><button>Search</button></div></form><Notice>{events.error || categories.error}</Notice>{events.loading ? <p role="status">Finding events…</p> : events.data?.data.length ? <div className="grid">{events.data.data.map(event => <EventCard key={event.id} event={event} />)}</div> : !events.error && <div className="empty"><h2>No events found</h2><p>Try another search or check back when organizers publish new activities.</p></div>}{events.data && <Pagination page={page} last={events.data.last_page} change={setPage} />}</>;
}
