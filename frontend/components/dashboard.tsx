"use client";
import Link from "next/link";
import { Role } from "@/lib/api";
import { useApi } from "@/lib/use-api";
import { useAuth } from "./auth-provider";
import { Gate, Notice } from "./shell";
function DashboardData({role}:{role:Role}) {
 const {user}=useAuth(); const result=useApi<Record<string,number>>("/api/dashboard");
 return <><section className="hero"><span className="eyebrow">{role} workspace</span><h1>Hello, {user?.name.split(" ")[0]}.</h1><p>{role==="student" ? "Make the most of your campus experience. Your registrations and attendance stay connected here." : "Bring your campus community together. Keep event information and participation records up to date."}</p><div className="actions"><Link className="button" href={role==="student" ? "/events" : role==="organizer" ? "/organizer/events/new" : "/admin/users"}>{role==="student" ? "Find an event" : role==="organizer" ? "Create an event" : "Manage accounts"}</Link><Link className="button secondary" href={role==="student" ? "/student/my-events" : role==="organizer" ? "/organizer/events" : "/admin/events"}>{role==="student" ? "My events" : "View events"}</Link></div></section><Notice>{result.error}</Notice>{result.loading ? <p role="status">Loading your overview…</p> : <div className="stats">{Object.entries(result.data || {}).map(([key,value])=><div key={key} className="stat"><span>{key}</span><strong>{value}</strong></div>)}</div>}<section className="panel"><h2>{role==="student" ? "Keep your plans in one place" : "Ready for your next event?"}</h2><p className="muted">{role==="student" ? "Check My Events for schedule updates, registration status, and attendance records." : "Publish clear schedules, review participants, and mark attendance only when your event starts."}</p></section></>;
}
export function Dashboard({role}:{role:Role}) { return <Gate roles={[role]}><DashboardData role={role}/></Gate>; }
