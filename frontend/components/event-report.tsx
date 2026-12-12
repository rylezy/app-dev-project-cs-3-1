"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { describe, EventRecord, Registration, send, when } from "@/lib/api";
import { useApi, useClock } from "@/lib/use-api";
import { Badge } from "./events";
import { Gate, Notice } from "./shell";
import { AttendanceScanner } from "./qr-attendance";
import { useAuth } from "./auth-provider";
type Report={event:EventRecord;registrations:Registration[];summary:{registered:number;cancelled:number;present:number;absent:number;unrecorded:number;attendance_rate:number|null}};
function Records(){
 const clock=useClock();
 const {user}=useAuth();
 const {id}=useParams<{id:string}>();const result=useApi<Report>(`/api/events/${id}/report`);const [error,setError]=useState("");const [message,setMessage]=useState("");const [busy,setBusy]=useState(false);
 async function mark(registration:Registration,status:string){setBusy(true);setError("");try{await send(`/api/events/${id}/attendance/${registration.id}`,{status});setMessage("Attendance saved.");result.reload();}catch(e){setError(describe(e));}finally{setBusy(false);}}
 async function finalize(){if(!window.confirm("Complete this event and mark all remaining unrecorded active registrants absent?"))return;setBusy(true);setError("");try{await send(`/api/events/${id}/finalize`,{confirmed:true});setMessage("Attendance finalized.");result.reload();}catch(e){setError(describe(e));}finally{setBusy(false);}}
 if(result.loading)return <p role="status">Loading participant report…</p>;
 if(!result.data)return <Notice>{result.error}</Notice>;
 const {event,registrations,summary}=result.data;const started=new Date(event.starts_at).getTime()<=clock;const ended=new Date(event.ends_at).getTime()<=clock;const markable=["published","completed"].includes(event.status)&&started;
 return <><Link className="link no-print" href={user?.role==="admin"?"/admin":"/organizer"}>← Dashboard</Link><div className="toolbar"><div><span className="eyebrow">Registration & attendance report</span><h1>{event.title}</h1><p className="muted">{when(event.starts_at)} · {event.venue} · {event.organizer.name}</p><Badge value={event.status}/></div><div className="row no-print"><button className="secondary" onClick={()=>window.print()}>Print report</button>{event.status==="published"&&ended&&<button disabled={busy} onClick={finalize}>Finalize attendance</button>}</div></div><Notice>{error||result.error}</Notice><Notice good>{message}</Notice><div className="stats">{[["Registered",summary.registered],["Present",summary.present],["Absent",summary.absent],["Unrecorded",summary.unrecorded]].map(([label,value])=><div className="stat" key={label}><span>{label}</span><strong>{value}</strong></div>)}</div><p className="muted">Cancelled registrations: {summary.cancelled}. Attendance rate: {summary.attendance_rate===null?"N/A":`${summary.attendance_rate}%`}{summary.unrecorded>0?" (provisional)":""}. {event.status==="cancelled"&&"Attendance does not apply to a cancelled event."}</p>{event.status==="published"&&started&&!ended&&<AttendanceScanner eventId={event.id} onRecorded={message=>{setMessage(message);result.reload();}}/>}<section className="panel table-wrap"><table><thead><tr><th>Participant</th><th>Student number</th><th>Program / year</th><th>Registration</th><th>Attendance</th><th className="no-print">Record / correct</th></tr></thead><tbody>{registrations.map(r=><tr key={r.id}><td><strong>{r.user.name}</strong><br/>{r.user.email}</td><td>{r.user.student_number||"—"}</td><td>{r.user.program||"—"}<br/>Year {r.user.year_level||"—"}</td><td><Badge value={r.status}/></td><td>{r.status==="cancelled"||event.status==="cancelled"?"Not applicable":r.attendance?<Badge value={r.attendance.status}/>:"Not yet recorded"}</td><td className="no-print">{markable&&r.status==="registered"?<div className="row"><button disabled={busy||r.attendance?.status==="present"} onClick={()=>mark(r,"present")}>Present</button><button className="secondary" disabled={busy||!ended||r.attendance?.status==="absent"} onClick={()=>mark(r,"absent")}>Absent</button></div>:"—"}</td></tr>)}</tbody></table>{!registrations.length&&<p>No registrations yet.</p>}</section><p className="muted no-print">Present marking opens at the event start. Absence and finalization open after the end. Cancelled registrations are excluded from attendance totals.</p></>;
}
export function EventReport(){return <Gate roles={["organizer","admin"]}><Records/></Gate>;}
