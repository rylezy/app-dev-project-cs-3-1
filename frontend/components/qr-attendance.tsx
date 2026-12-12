"use client";

import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { QRCodeSVG } from "qrcode.react";
import type { IScannerControls } from "@zxing/browser";
import { describe, send, when } from "@/lib/api";
import { useApi } from "@/lib/use-api";
import { Notice } from "./shell";

export function AttendanceTicket({ registrationId }: { registrationId: number }) {
  const ticket = useApi<{ token: string; expires_at: string }>(`/api/registrations/${registrationId}/ticket`);
  const [message, setMessage] = useState("");
  async function copy() {
    try { await navigator.clipboard.writeText(ticket.data!.token); setMessage("Check-in code copied."); }
    catch { setMessage("Select and copy the check-in code below."); }
  }
  return <section className="qr-ticket" aria-label="Your attendance ticket">
    <h3>Your attendance QR</h3>
    <Notice>{ticket.error}</Notice>
    {ticket.loading && <p role="status">Loading your ticket…</p>}
    {ticket.data && <>
      <div className="qr-image"><QRCodeSVG value={ticket.data.token} size={220} level="M" title="Attendance ticket for this registration" /></div>
      <p className="small">Show this QR to the organizer during the event. Valid until {when(ticket.data.expires_at)}.</p>
      <details><summary>Use a check-in code instead</summary><label htmlFor={`ticket-${registrationId}`}>Check-in code</label><textarea id={`ticket-${registrationId}`} readOnly value={ticket.data.token} /><button type="button" className="secondary" onClick={() => void copy()}>Copy code</button></details>
      <p role="status" className="small">{message}</p>
    </>}
  </section>;
}

export function AttendanceScanner({ eventId, onRecorded }: { eventId: number; onRecorded: (message: string) => void }) {
  const video = useRef<HTMLVideoElement>(null);
  const controls = useRef<IScannerControls | null>(null);
  const mounted = useRef(true);
  const scanning = useRef(false);
  const checking = useRef(false);
  const [cameraOn, setCameraOn] = useState(false);
  const [starting, setStarting] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [token, setToken] = useState("");

  function stop() { scanning.current = false; controls.current?.stop(); controls.current = null; setCameraOn(false); }
  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; scanning.current = false; controls.current?.stop(); };
  }, []);

  async function checkIn(value: string) {
    if (checking.current) return;
    checking.current = true; setBusy(true); setError("");
    try {
      const result = await send<{ message: string }>(`/api/events/${eventId}/qr-check-in`, { token: value.trim() });
      if (mounted.current) { stop(); setToken(""); onRecorded(result.message); }
    } catch (e) { if (mounted.current) setError(describe(e)); }
    finally { checking.current = false; if (mounted.current) setBusy(false); }
  }

  async function start() {
    setStarting(true); setError(""); scanning.current = true;
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw new Error("Camera scanning needs HTTPS and a supported browser. Use a QR image or the check-in code below.");
      const { BrowserQRCodeReader } = await import("@zxing/browser");
      if (!mounted.current || !scanning.current) return;
      const reader = new BrowserQRCodeReader();
      const next = await reader.decodeFromConstraints({ video: { facingMode: { ideal: "environment" } }, audio: false }, video.current!, (result, _error, scanner) => {
        if (result && scanning.current && !checking.current) {
          scanner.stop(); scanning.current = false;
          if (mounted.current) { setCameraOn(false); void checkIn(result.getText()); }
        }
      });
      if (!mounted.current || !scanning.current) next.stop();
      else { controls.current = next; setCameraOn(true); }
    } catch (e) { scanning.current = false; if (mounted.current) setError(`Camera unavailable: ${describe(e)} You can upload a QR image or paste its code.`); }
    finally { if (mounted.current) setStarting(false); }
  }

  async function readImage(file?: File) {
    if (!file) return;
    setError(""); setBusy(true);
    const url = URL.createObjectURL(file);
    try {
      const { BrowserQRCodeReader } = await import("@zxing/browser");
      const result = await new BrowserQRCodeReader().decodeFromImageUrl(url);
      if (mounted.current) await checkIn(result.getText());
    } catch { if (mounted.current) setError("Could not read a QR ticket from this image. Try a clear, uncropped image or paste the code."); }
    finally { URL.revokeObjectURL(url); if (mounted.current) setBusy(false); }
  }

  function submit(event: FormEvent<HTMLFormElement>) { event.preventDefault(); stop(); void checkIn(token); }

  return <section className="panel no-print" aria-label="QR attendance check-in">
    <h2>QR attendance check-in</h2>
    <p className="muted">Scan a student’s Eventify QR ticket to mark them present. Check their identity before scanning. Each ticket can be checked in once.</p>
    <Notice>{error}</Notice>
    <video ref={video} muted playsInline className={cameraOn || starting ? "qr-preview" : "hidden"} aria-label="QR scanner camera preview" />
    <div className="actions">
      {cameraOn || starting ? <button type="button" className="secondary" onClick={stop}>Stop camera</button> : <button type="button" disabled={busy} onClick={() => void start()}>Start camera</button>}
      <label className="button secondary" htmlFor={`qr-image-${eventId}`}>Read QR image</label>
      <input id={`qr-image-${eventId}`} type="file" accept="image/*" className="sr-only" disabled={busy || starting} onChange={e => { stop(); void readImage(e.target.files?.[0]); e.target.value = ""; }} />
    </div>
    <form className="qr-code-form" onSubmit={submit}>
      <label htmlFor={`qr-code-${eventId}`}>Or paste a student’s check-in code</label>
      <div className="row"><input id={`qr-code-${eventId}`} value={token} onChange={e => setToken(e.target.value)} required maxLength={200} autoComplete="off" placeholder="eventify.v1.…" /><button disabled={busy || starting || !token.trim()}>{busy ? "Checking in…" : "Check in"}</button></div>
    </form>
  </section>;
}
