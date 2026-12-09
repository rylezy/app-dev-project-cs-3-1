import { Suspense } from "react";
import { EventDetail } from "@/components/event-detail";
export default function Page() { return <Suspense fallback={<p>Loading event…</p>}><EventDetail/></Suspense>; }
