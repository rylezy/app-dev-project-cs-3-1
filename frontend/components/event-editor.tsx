"use client";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import type { FormEvent } from "react";
import { api, Category, describe, EventRecord } from "@/lib/api";
import { useApi } from "@/lib/use-api";
import { Gate, Notice } from "./shell";
import { useAuth } from "./auth-provider";
function localDate(value?:string) {
 if(!value) return "";
 const parts=new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Manila",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).formatToParts(new Date(value));
 const get=(type:string)=>parts.find(p=>p.type===type)?.value;
 return `${get("year")}-${get("month")}-${get("day")}T${get("hour")}:${get("minute")}`;
}
function Fields({event}:{event?:EventRecord}) {
 const { user } = useAuth();
 const listPath = user?.role === "admin" ? "/admin/events" : "/organizer/events";
 const categories=useApi<Category[]>("/api/categories"); const router=useRouter(); const [busy,setBusy]=useState(false); const [error,setError]=useState("");
 async function submit(e:FormEvent<HTMLFormElement>) {
  e.preventDefault(); setBusy(true); setError(""); const form=new FormData(e.currentTarget);
  try {
   for(const field of ["starts_at","ends_at","registration_deadline"]) { const value=String(form.get(field)); form.set(field,new Date(`${value}:00+08:00`).toISOString()); }
   if(!(form.get("banner") as File)?.size) form.delete("banner");
   if(event) form.set("_method","PUT");
   await api<EventRecord>(event?`/api/events/${event.id}`:"/api/events",{method:"POST",body:form});
   router.push(listPath);
  } catch(e){setError(describe(e));} finally{setBusy(false);}
 }
 return <><Link className="link" href={listPath}>← Manage events</Link><div className="toolbar"><div><span className="eyebrow">Event information</span><h1>{event?"Edit event":"Create an event"}</h1></div></div><Notice>{error||categories.error}</Notice><section className="panel"><p className="muted">Enter schedules in Philippine time. New events are saved as drafts. Publishing is a separate action.</p><form className="form-grid" onSubmit={submit}><div className="wide"><label htmlFor="title">Event title</label><input id="title" name="title" required maxLength={200} defaultValue={event?.title}/></div><div><label htmlFor="category_id">Category</label><select id="category_id" name="category_id" required defaultValue={event?.category.id??""}><option value="">Choose category</option>{categories.data?.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></div><div><label htmlFor="venue">Venue</label><input id="venue" name="venue" required maxLength={255} defaultValue={event?.venue}/></div><div><label htmlFor="starts_at">Starts (Philippine time)</label><input type="datetime-local" id="starts_at" name="starts_at" required defaultValue={localDate(event?.starts_at)}/></div><div><label htmlFor="ends_at">Ends (Philippine time)</label><input type="datetime-local" id="ends_at" name="ends_at" required defaultValue={localDate(event?.ends_at)}/></div><div><label htmlFor="registration_deadline">Registration deadline</label><input type="datetime-local" id="registration_deadline" name="registration_deadline" required defaultValue={localDate(event?.registration_deadline)}/></div><div><label htmlFor="capacity">Capacity (leave blank for unlimited)</label><input type="number" min={1} max={100000} id="capacity" name="capacity" defaultValue={event?.capacity??""}/></div><div className="wide"><label htmlFor="description">Description</label><textarea id="description" name="description" required maxLength={20000} defaultValue={event?.description}/></div><div className="wide"><label htmlFor="banner">Banner (optional, JPEG / PNG / WebP, up to 2 MB)</label><input type="file" id="banner" name="banner" accept="image/jpeg,image/png,image/webp"/>{event?.banner_url&&<label className="checkline"><input type="checkbox" name="remove_banner" value="1"/>Remove current banner</label>}</div><div className="wide actions"><button disabled={busy||categories.loading}>{busy?"Saving…":"Save event"}</button><Link className="button secondary" href={listPath}>Cancel</Link></div></form></section></>;
}
function EditData(){const {id}=useParams<{id:string}>();const result=useApi<EventRecord>(`/api/events/${id}`);return result.loading?<p role="status">Loading event…</p>:result.data?<Fields event={result.data}/>:<Notice>{result.error}</Notice>;}
export function EventEditor({edit=false}:{edit?:boolean}){return <Gate roles={edit?["organizer","admin"]:["organizer"]}>{edit?<EditData/>:<Fields/>}</Gate>;}
