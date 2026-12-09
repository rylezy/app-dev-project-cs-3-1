"use client";
import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { EventRecord, Registration, describe, send, when } from "@/lib/api";
import { useApi, useClock } from "@/lib/use-api";
import { useAuth } from "./auth-provider";
import { Notice } from "./shell";
import { Badge } from "./events";
export function EventDetail() {
  const clock = useClock();
  const { id } = useParams<{id:string}>(); const { user } = useAuth();
  const result = useApi<EventRecord>(`/api/events/${id}?viewer=${user?.id || 0}`);
  const [busy, setBusy] = useState(false); const [error, setError] = useState(""); const [message, setMessage] = useState("");
  async function register() { setBusy(true); setError(""); try { await send<Registration>(`/api/events/${id}/registrations`); setMessage("You’re registered. Find this event in My Events."); result.reload(); } catch(e) { setError(describe(e)); } finally { setBusy(false); } }
  if (result.loading) return <p role="status">Loading event…</p>;
  if (!result.data) return <Notice>{result.error || "Event not found."}</Notice>;
  const event = result.data;
  const open = event.status === "published" && new Date(event.registration_deadline).getTime() > clock && new Date(event.starts_at).getTime() > clock;
  const full = event.capacity !== null && event.active_registrations_count >= event.capacity;
  const registered = event.registration?.status === "registered";
  return <><Link className="link" href="/events">← All events</Link><div className="toolbar"><div><span className="eyebrow">{event.category.name}</span><h1>{event.title}</h1></div><Badge value={event.status}/></div><Notice>{error}</Notice><Notice good>{message}</Notice><div className="detail"><section className="panel">{event.banner_url && <Image unoptimized width={1200} height={600} src={event.banner_url} alt="" style={{width:"100%",maxHeight:380,objectFit:"cover",borderRadius:12,marginBottom:24}}/>}<h2>About this event</h2><p className="prose">{event.description}</p>{event.cancellation_reason && <Notice>Cancelled: {event.cancellation_reason}</Notice>}</section><aside className="panel"><h2>Plan your visit</h2><div className="meta"><span><strong>Starts</strong><br/>{when(event.starts_at)}</span><span><strong>Ends</strong><br/>{when(event.ends_at)}</span><span><strong>Venue</strong><br/>{event.venue}</span><span><strong>Registration closes</strong><br/>{when(event.registration_deadline)}</span><span><strong>Organizer</strong><br/>{event.organizer.name}</span><span>{event.capacity === null ? "Unlimited capacity" : `${event.active_registrations_count} / ${event.capacity} places taken`}</span></div>{!user ? <Link className="button" href="/login">Log in to register</Link> : user.role !== "student" ? <p className="muted">Registration is available to student accounts.</p> : registered ? <><Notice good>You are registered.</Notice><Link className="button" href="/student/my-events">My events</Link></> : <button disabled={busy || !open || full} onClick={register}>{busy ? "Registering…" : !open ? "Registration closed" : full ? "Event full" : event.registration ? "Register again" : "Register for event"}</button>}</aside></div></>;
}
