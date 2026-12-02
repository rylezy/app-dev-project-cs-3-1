# SorSU Eventify

A university event discovery, registration, and attendance application for Sorsogon State University – Bulan Campus.

## Agreed implementation direction

| Layer | Selected technology | Responsibility |
| --- | --- | --- |
| Frontend | Next.js, React, TypeScript, Tailwind CSS | Pages, navigation, forms, responsive interface |
| Backend | Laravel / PHP | Authentication, authorization, validation, event workflows, JSON endpoints |
| Database | MySQL | Users, categories, events, registrations, attendance |
| Authentication | Laravel Sanctum SPA session authentication (planned) | Session cookies and CSRF protection |

Use the existing `frontend/` and `backend/` applications. Application pages belong in Next.js; Laravel owns business rules and database access. The frontend does not connect directly to MySQL.

## Source snapshot reviewed

The uploaded source contains framework starters. Laravel is locked to v13.38.0; the frontend declares Next.js 16.4.2 and React 19.3.0. Dependency declarations and lock files do not establish that dependencies are installed or that the applications run.

Implemented: framework scaffolding, default user model, default migrations, starter pages, and example tests.

Not implemented in the reviewed snapshot: Eventify authentication, roles, event endpoints, event tables, registrations, attendance, reports, or custom interface pages. Database connectivity and deployment have not been verified. The backend example environment currently defaults to SQLite; switching to MySQL is Step 2 work.

## Project layout

- `frontend/`: Next.js application.
- `backend/`: Laravel application.
- `docs/architecture.md`: stack, boundaries, authentication and hosting direction.
- `docs/development-plan.md`: ordered milestones and completion checks.
- `docs/paper-revisions.md`: replacement text for relevant paper sections.

## Current checkpoint

Step 1 is documented: architecture and paper alignment. Next: verify the local toolchain, configure MySQL, install locked dependencies, and run both starters. Project-specific setup commands will be recorded after verification in Step 2.

The course requires a term paper, deployed application, and presentation. Separate API development is not a grading requirement; endpoints are an implementation consequence of this project's separate Next.js and Laravel applications. Formal testing reports are not required.
