import { Suspense } from "react";
import type { Metadata } from "next";
import { AuthProvider } from "@/components/auth-provider";
import { Shell } from "@/components/shell";
import "./globals.css";
export const metadata: Metadata = { title: "SorSU Eventify", description: "Discover and join events at SorSU Bulan Campus." };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body><Suspense fallback={<main className="container">Loading Eventify…</main>}><AuthProvider><Shell>{children}</Shell></AuthProvider></Suspense></body></html>;
}
