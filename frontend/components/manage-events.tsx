"use client";
import Link from "next/link";
import { useState } from "react";
import { EventRecord, Page, describe, send, when } from "@/lib/api";
import { useApi, useClock } from "@/lib/use-api";
import { Badge, Pagination } from "./events";
import { Gate, Notice } from "./shell";
function Records({admin}:{admin:boolean}) {
 const clock=useClock();
 const [page,setPage]=useState(1); const result=useApi<Page<EventRecord>>(`/api/managed-events?page=${page}`); const [error,setError]=useState(""); const [busy,setBusy]=useState(false); const [message,setMessage]=useState("");
 async function change(event:EventRecord,action:"publish"|"cancel") {
  let reason=""; if(action==="cancel") { const value=window.prompt("Reason for cancelling this event:"); if(!value?.trim()) return; reason=value; } else if(!window.confirm("Publish this event for students?")) return;
  setBusy(true); setError(""); try { await send(`/api/events/${event.id}/${action}`,action==="cancel" ? {reason} : {}); setMessage(action==="publish" ? "Event published." : "Event cancelled."); result.reload(); } catch(e){setError(describe(e));} finally{setBusy(false);}
 }
 return <><div className="toolbar"><div><span className="eyebrow">{admin?"System oversight":"Organizer workspace"}</span><h1>{admin?"All events":"Manage events"}</h1></div>{!admin&&<Link className="button" href="/organizer/events/new">+ New event</Link>}</div><Notice>{error||result.error}</Notice><Notice good>{message}</Notice>{result.loading?<p role="status">Loading events…</p>:result.data?.data.length?<section className="panel table-wrap"><table><thead><tr><th>Event</th><th>Schedule</th><th>Status</th><th>Registered</th><th>Actions</th></tr></thead><tbody>{result.data.data.map(event=><tr key={event.id}><td><strong>{event.title}</strong><br/><span className="muted">{event.organizer.name}</span></td><td>{when(event.starts_at)}</td><td><Badge value={event.status}/></td><td>{event.active_registrations_count} / {event.capacity??"Unlimited"}</td><td><div className="row"><Link className="link" href={`/organizer/events/${event.id}`}>Participants / report</Link>{["draft","published"].includes(event.status)&&new Date(event.starts_at).getTime()>clock&&<Link className="link" href={`${admin?"/admin/events":"/organizer/events"}/${event.id}/edit`}>Edit</Link>}{!admin&&event.status==="draft"&&<button disabled={busy} onClick={()=>change(event,"publish")}>Publish</button>}{["draft","published"].includes(event.status)&&<button className="secondary" disabled={busy} onClick={()=>change(event,"cancel")}>Cancel</button>}</div></td></tr>)}</tbody></table></section>:!result.error&&<div className="empty"><h2>No events yet</h2><p>Create a draft, then publish it when the details are ready.</p></div>}{result.data&&<Pagination page={page} last={result.data.last_page} change={setPage}/>}</>;
}
export function ManageEvents({admin=false}:{admin?:boolean}) { return <Gate roles={[admin?"admin":"organizer"]}><Records admin={admin}/></Gate>; }
