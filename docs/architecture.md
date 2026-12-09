# Implemented architecture

Prepared December 9, 2026, using recovered main commit `6dafe65` plus the authentication work described in the conversation. Existing unpushed files could not be inspected. This package supersedes their matching paths.

## Request boundary

The browser loads Next.js and calls relative `/backend/*` URLs. Next.js rewrites these to Laravel using the server-only `API_BASE_URL`. Laravel owns identity, permissions, validation and database writes. This keeps browser cookies on the frontend host even though the two Render services have different names. Do not set SESSION_DOMAIN to the backend's Render hostname.

Sanctum stateful requests use database-backed sessions. Mutations first request `/sanctum/csrf-cookie`, then send the decoded XSRF-TOKEN as X-XSRF-TOKEN. Passwords are hashed by the User model; browser localStorage does not hold authentication tokens. Laravel returns JSON 401/403 rather than redirecting API requests.

## Data and business rules

Existing migrations are retained. Users have one role and activation flag; categories can be deactivated. Events belong to an organizer and category. Registration has a unique user/event pair; attendance has a unique registration. Foreign keys preserve referential integrity.

- Events: draft → published → completed; draft/published may become cancelled. Completed/cancelled events cannot be edited. Publication requires an active category and future event/deadline.
- Registration: registered ↔ cancelled, with the original row reused. Only published events before both deadline and start accept registrations. NULL capacity means unlimited. Capacity counts active registrations only.
- Register/cancel operations lock the event row within a transaction. The unique key remains a second defense against duplicates. Last-seat behavior under concurrent MySQL/TiDB connections still needs a production-like check.
- Present marking opens at start; Absent marking and finalization open after end. Finalization marks active unrecorded registrants Absent and completes the event. Cancelled registrations/events do not have applicable attendance.
- Organizer can manage only owned events. Admin can inspect/edit/cancel and correct/finalize attendance; event creation/publication belongs to organizers.
- Public signup creates students. Admin grants organizer privileges. Removal/deactivation of the last active admin is blocked; organizers with unfinished draft/published events cannot be demoted/deactivated.
- Cancellation retains registration history. No attendance record means Not yet recorded.

Schedules are serialized in UTC; input and display use Asia/Manila. Production database sessions/cache use TiDB. Production banners require private S3-compatible persistent storage; Laravel serves the image through a permission-aware endpoint. No publicly writable bucket is required.

## References

- https://laravel.com/docs/13.x/sanctum
- https://laravel.com/docs/13.x/authorization
- https://laravel.com/docs/13.x/database
- https://nextjs.org/docs/app/api-reference/config/next-config-js/rewrites
- https://render.com/docs/disks
