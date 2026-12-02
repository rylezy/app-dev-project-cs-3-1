# Development plan

Only Step 1 documentation is complete in this package. Later milestones remain pending.

| Step | Work | Completion evidence |
| --- | --- | --- |
| 1 | Select stack and align documentation | README, architecture decision, and paper replacement text |
| 2 | Verify PHP/Composer/Node, install dependencies, configure MySQL, run starters | Both applications start; migrations run against MySQL; setup instructions verified |
| 3 | Connect frontend/backend and deploy starter | Live frontend fetches a live backend response; persistent database configured |
| 4 | Finalize rules and collect existing-process evidence | Requirements checklist, actual role assignments, observation/consultation notes |
| 5 | Implement business schema, models, relationships, seed data | Migrations and seeders succeed; ERD matches schema |
| 6 | Implement Sanctum authentication and permissions | Three roles can login/logout; sessions survive refresh; unauthorized requests fail |
| 7 | Implement event-to-registration workflow | Organizer publishes; student registers and sees saved registration in My Events |
| 8 | Enforce registration exceptions | Duplicate, deadline, full-event, cancellation, re-registration, and last-seat checks pass |
| 9 | Implement manual attendance | Organizer records attendance; student sees Present; finalization handles unrecorded registrants |
| 10 | Complete organizer/admin management | Ownership, categories, account activation, cancellation, and safe history retention work |
| 11 | Add report and interface polish | Event report, responsive screens, search/filter, empty/loading/error states |
| 12 | Verify deployed behavior | Main workflow and important failure cases pass; redeploy preserves records/uploads |
| 13 | Finish paper and presentation | Actual screenshots, diagrams, results, references, credentials, rehearsed live demo |
| 14 | Add approved Final enhancement | Midterm release preserved; approved improvement deployed and documented |

## Team assignments

Assign one named lead per required role; names have not been assigned by this package.

| Required role | Initial responsibility |
| --- | --- |
| System Analyst / Project Leader | Existing-process evidence, requirements, scope, coordination, deployment planning |
| Frontend Developer / UI-UX Designer | Next.js screens, forms, navigation, responsive states |
| Backend / Database Developer | Laravel endpoints, MySQL schema, authentication, authorization, business rules |
| Documentation Writer / Researcher | Paper alignment, diagrams, screenshots, source records, presentation coordination |

All members contribute and must explain their own work and the overall application.

## Initial rules to finalize in Step 4

- Public signup creates students; admin grants organizer access.
- Organizers manage only their own events; admin oversight is explicit.
- Published, eligible events accept immediate registration.
- NULL capacity means unlimited; count active registrations only.
- Student cancellation is allowed before the registration deadline.
- Re-registration reuses the existing cancelled row when eligible.
- Event cancellation preserves registration history.
- No attendance row means Not yet recorded; it does not mean Absent.
- Manual attendance opens at event start; finalization after event end marks remaining active registrants absent.
- Password recovery requires working email delivery if included.

## Scheduling dependencies

Both printed course deadlines are November 30, 2026. Obtain the actual submission/defense schedule from the adviser. No extension is assumed. Seek emerging-technology approval early while continuing baseline work; implementation is Step 14.
