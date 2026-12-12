"use client";
import Link from "next/link";
import { useState } from "react";
import { Page, Registration, describe, send, when } from "@/lib/api";
import { useApi, useClock } from "@/lib/use-api";
import { Gate, Notice } from "./shell";
import { Badge, Pagination } from "./events";
import { AttendanceTicket } from "./qr-attendance";
function Records() {
  const clock=useClock();
  const [ticketId,setTicketId]=useState<number|null>(null);
  const [page,setPage]=useState(1); const result=useApi<Page<Registration>>(`/api/registrations?page=${page}`);
  const [error,setError]=useState(""); const [busy,setBusy]=useState<number|null>(null);
  async function cancel(id:number) { if (!window.confirm("Cancel this registration and release your seat?")) return; setBusy(id); setError(""); try { await send(`/api/registrations/${id}/cancel`); result.reload(); } catch(e) { setError(describe(e)); } finally { setBusy(null); } }
  return <><span className="eyebrow">Your participation</span><h1>My events</h1><p className="muted">Registration and attendance are separate. No attendance mark means it has not been recorded yet.</p><Notice>{error || result.error}</Notice>{result.loading ? <p role="status">Loading registrations…</p> : result.data?.data.length ? <div className="grid">{result.data.data.map(r => <article className="panel" key={r.id}><div className="row"><Badge value={r.status}/><Badge value={r.event.status}/></div><h2 style={{marginTop:18}}><Link href={`/events/${r.event.id}`}>{r.event.title}</Link></h2><div className="meta"><span>{when(r.event.starts_at)}</span><span>{r.event.venue}</span><span>Attendance: <strong>{r.event.status === "cancelled" || r.status === "cancelled" ? "Not applicable" : r.attendance?.status || "Not yet recorded"}</strong></span></div>{r.event.cancellation_reason && <Notice>{r.event.cancellation_reason}</Notice>}<div className="actions">{r.status === "registered" && r.event.status === "published" && new Date(r.event.registration_deadline).getTime() > clock && <button className="secondary" disabled={busy!==null} onClick={()=>cancel(r.id)}>{busy===r.id ? "Cancelling…" : "Cancel registration"}</button>}{r.status === "cancelled" && <Link className="link" href={`/events/${r.event.id}`}>View registration availability</Link>}</div>{r.status==="registered"&&r.event.status==="published"&&new Date(r.event.ends_at).getTime()>clock&&<><button type="button" className="secondary" style={{marginTop:16}} onClick={()=>setTicketId(ticketId===r.id?null:r.id)}>{ticketId===r.id?"Hide QR ticket":"Show attendance QR"}</button>{ticketId===r.id&&<AttendanceTicket registrationId={r.id}/>}</>}</article>)}</div> : !result.error && <div className="empty"><h2>Your next experience starts here</h2><Link className="button" href="/events">Explore events</Link></div>}{result.data && <Pagination page={page} last={result.data.last_page} change={setPage}/>}</>;
}
export function MyEvents() { return <Gate roles={["student"]}><Records/></Gate>; }
