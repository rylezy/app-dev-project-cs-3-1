import { Suspense } from "react";
import { EventReport } from "@/components/event-report";
export default function Page(){return <Suspense fallback={<p>Loading report…</p>}><EventReport/></Suspense>;}
