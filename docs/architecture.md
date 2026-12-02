# Architecture decision: retain Next.js and Laravel

Date: December 2, 2026
Status: selected implementation direction for Step 1; runtime integration remains unimplemented.

## Decision

Retain the existing Next.js frontend and Laravel backend. Use TypeScript and Tailwind CSS for the interface, and MySQL for relational persistence. Use Laravel Sanctum's SPA session authentication for the first-party frontend.

The earlier Blade/Bootstrap proposal is superseded. Do not add a second application interface through Laravel UI, Blade authentication screens, or Bootstrap scaffolding. Retain any framework default welcome page until it is replaced or removed during implementation.

## Boundaries

| Concern | Owner |
| --- | --- |
| Event cards, forms, navigation, dashboards, status displays | Next.js |
| Request validation and user-facing error rendering | Laravel validates; Next.js displays errors |
| Role checks, event ownership, capacity, deadlines, attendance rules | Laravel |
| Persistence, transactions, unique constraints, foreign keys | Laravel and MySQL |
| Authentication identity and session | Laravel |
| UI session state and role-based navigation | Next.js; Laravel remains authoritative |
| Banner validation and storage | Laravel, with persistent production storage |

Frontend validation improves usability; every rule must also be enforced by Laravel. Do not create a second user/password database or duplicate authorization rules in Next.js as the authority.

## Authentication direction

Use Sanctum SPA session cookies and CSRF protection. Implement register, login, current-user, and logout endpoints in a later milestone. New accounts are students regardless of submitted role fields. Administrators grant organizer permissions.

Use one consistent hostname locally, such as localhost, with separate frontend/backend ports. Configure frontend credentials, CSRF handling, allowed origins, and stateful domains when integrating authentication.

For production, plan frontend and backend under a shared parent domain (for example, app.example.edu and api.example.edu), or a verified same-origin reverse proxy. These are topology examples, not acquired domains. Confirm hosting and cookie/session configuration before deploying authentication. Unrelated provider domains are not the assumed Sanctum SPA arrangement.

Keep application secrets and database credentials in the backend. Frontend variables exposed to the browser may contain public configuration such as an API base URL, never secrets.

## Data direction

Five business entities: users, categories, events, registrations, attendances. Use conventional Laravel IDs and matching foreign-key types. One student/event registration; at most one attendance row per registration. Store times consistently and display schedules in Asia/Manila. Full schema and migration implementation belong to Step 5.

## Baseline scope

Student: account access, published event discovery, registration/cancellation, My Events, attendance status.

Organizer: own-event creation/publication, participant list, manual attendance, basic event report.

Administrator: organizer permissions, account activation, categories, system oversight.

Final enhancement: one instructor-approved emerging technology after the Midterm baseline is preserved. QR attendance and AI recommendations remain proposals, not completed features or approved selections.

## References

- Sanctum SPA authentication: https://laravel.com/docs/13.x/sanctum#spa-authentication
- Framework versions: repository dependency manifests and lock files reviewed from the uploaded ZIP.
- Deliverables: uploaded ADET 1 course guidelines.
