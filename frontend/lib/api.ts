export type Role = "student" | "organizer" | "admin";
export type User = { id: number; name: string; email: string; role: Role; is_active: boolean; student_number: string | null; program: string | null; year_level: number | null };
export type Category = { id: number; name: string; description: string | null; is_active: boolean };
export type EventRecord = { id: number; organizer_id: number; title: string; description: string; venue: string; starts_at: string; ends_at: string; registration_deadline: string; capacity: number | null; status: string; cancellation_reason: string | null; banner_url: string | null; organizer: User; category: Category; active_registrations_count: number; registration?: Registration | null };
export type Registration = { id: number; status: string; registered_at: string; cancelled_at: string | null; event: EventRecord; user: User; attendance: { status: string; recorded_at: string } | null };
export type Page<T> = { data: T[]; current_page: number; last_page: number; total: number };
export class ApiError extends Error {
  constructor(message: string, public status: number, public errors: Record<string, string[]> = {}) { super(message); }
}
async function csrf() {
  const r = await fetch("/backend/sanctum/csrf-cookie", { credentials: "same-origin", cache: "no-store", headers: { Accept: "application/json" } });
  if (!r.ok) throw new ApiError("Could not initialize the secure session. Please retry.", r.status);
  const cookie = document.cookie.split("; ").find(v => v.startsWith("XSRF-TOKEN="));
  if (!cookie) throw new ApiError("Security cookie missing. Check the session settings.", 419);
  return decodeURIComponent(cookie.slice(11));
}
export async function api<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers);
  headers.set("Accept", "application/json");
  if (typeof options.body === "string") headers.set("Content-Type", "application/json");
  if (!["GET", "HEAD"].includes((options.method || "GET").toUpperCase())) headers.set("X-XSRF-TOKEN", await csrf());
  const response = await fetch(`/backend${path}`, { ...options, headers, credentials: "same-origin", cache: "no-store", signal: options.signal ?? AbortSignal.timeout(90000) });
  if (!response.ok) {
    const body = await response.json().catch(() => ({ message: `Service returned HTTP ${response.status}. Please retry.` }));
    throw new ApiError(body.message || "Request failed.", response.status, body.errors || {});
  }
  return response.status === 204 ? undefined as T : response.json();
}
export const send = <T,>(path: string, body: unknown = {}, method = "POST") => api<T>(path, { method, body: JSON.stringify(body) });
export function describe(error: unknown): string {
  if (error instanceof ApiError) return Object.values(error.errors).flat().join(" ") || error.message;
  return error instanceof Error ? error.message : "Something went wrong. Please retry.";
}
export const roleHome = (role: Role) => `/${role}`;
export const when = (value: string) => new Intl.DateTimeFormat("en-PH", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Manila" }).format(new Date(value));
