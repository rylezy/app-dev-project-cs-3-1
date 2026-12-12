import { Suspense } from "react";
import { EventEditor } from "@/components/event-editor";

export default function Page() {
  return <Suspense fallback={<p>Loading event…</p>}><EventEditor edit /></Suspense>;
}
