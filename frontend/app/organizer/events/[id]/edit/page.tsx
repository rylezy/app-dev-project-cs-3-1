import { Suspense } from "react";
import { EventEditor } from "@/components/event-editor";
export default function Page(){return <Suspense fallback={<p>Loading editor…</p>}><EventEditor edit/></Suspense>;}
