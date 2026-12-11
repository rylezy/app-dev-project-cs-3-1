import { Suspense } from "react";
import type { Metadata, Viewport } from "next";
import { Inter, Poppins } from "next/font/google";
import { AuthProvider } from "@/components/auth-provider";
import { Shell } from "@/components/shell";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const poppins = Poppins({ subsets: ["latin"], weight: ["500", "600", "700", "800"], variable: "--font-poppins" });

export const metadata: Metadata = {
  title: "SorSU Eventify",
  description: "Discover and join events at SorSU Bulan Campus.",
  icons: { icon: "/icon.svg", shortcut: "/icon.svg" },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1 };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body className={`${inter.variable} ${poppins.variable} bg-app-background font-sans text-charcoal dark:bg-slate-950 dark:text-slate-100`}><Suspense fallback={<main className="container">Loading Eventify…</main>}><AuthProvider><Shell>{children}</Shell></AuthProvider></Suspense></body></html>;
}
