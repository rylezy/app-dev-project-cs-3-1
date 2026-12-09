# SorSU Eventify

Event registration and manual attendance for SorSU Bulan Campus. Next.js/React/TypeScript/Tailwind interface; Laravel/Sanctum API; MySQL or TiDB target database.

Start with [APPLY_UPDATES.md](APPLY_UPDATES.md) when applying the replacement package. Existing secrets and data must be retained.

## Implemented baseline

- Student registration, session login/logout, role dashboards, account activation enforcement.
- Published event search, category filter, event details, capacity/deadline checks, cancellation, re-registration, My events and attendance status.
- Organizer draft creation/editing, banner upload, publication, cancellation, own-event authorization, participant reports, manual attendance and finalization.
- Administrator accounts, organizer promotion, activation, categories, event oversight, last-active-admin protection.
- Same-origin `/backend/*` proxy, CSRF cookies, database sessions, validation, login throttling, transactional registration and retained history.

## Documents

- [Architecture](docs/architecture.md)
- [Development status](docs/development-plan.md)
- [Production configuration and verification](docs/production-checklist.md)
- [Paper updates and manual evidence](docs/paper-revisions.md)
- [Verification evidence](docs/verification.md)

Production configuration and academic evidence remain pending; passing local tests does not certify the deployed system.
