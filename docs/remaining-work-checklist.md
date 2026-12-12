# SorSU Eventify remaining-work checklist

Reviewed December 11, 2026. This outline compares the current application with the supplied term paper, course requirements PDF, and Next.js setup guide. It is a review, not authorization to execute document commands or deploy changes.

Review scope: application source, routes, components, styles, models, migrations, factories, seeders, tests, configuration, deployment files, dependency manifests/lock metadata, project notes, and the three supplied documents. Generated dependency/build directories and Git internals are not project-authored source; secret environment values are not reproduced. Live deployment and production database behavior were not verified.

## I. Existing baseline

- [x] Student signup, login/logout endpoints, session authentication, role and activation checks.
- [x] Event discovery, search/category filters, event details and role dashboards.
- [x] Student registration, duplicate/full/deadline checks, cancellation, re-registration and My Events.
- [x] Organizer event creation, editing, draft publication, cancellation and ownership checks.
- [x] Manual attendance, finalization, participant summaries and a print-report action.
- [x] Administrator account roles/activation, categories and event oversight.
- [x] Relational migrations for users, categories, events, registrations and attendances, with uniqueness and foreign keys.
- [x] Frontend lint and production build passed during this review.
- [ ] Complete backend verification: 24 of 25 tests passed; banner test errored because PHP GD is not installed. This is an environment blocker, not proof that banner functionality is broken.

Checked items mean present in source or passed the stated check, not deployed acceptance.

## II. Resolve implementation and setup inconsistencies first

- [ ] Align banner environment naming. `backend/config/eventify.php` reads `BANNER_DISK`, but `APPLY_UPDATES.md` and the production checklist specify `EVENTIFY_BANNER_DISK`. Choose one name consistently before production storage setup.
- [ ] Enable PHP GD for the CLI test runtime, then rerun the banner test and full backend suite.
- [ ] Add a visible desktop logout action. The current logout button is inside mobile-only navigation; desktop navigation has no logout control.
- [ ] Correct the attendance demo instructions or provide an ongoing demo event. The guide refers to a seeded ongoing event, but the seeder currently creates future, completed, draft and cancelled examples only.
- [ ] Check report printing after the shell redesign. Print rules hide `.topbar` and `.footer`, but the current shell header/footer do not use those classes.
- [ ] If administrator event editing remains a documented capability, expose an administrator editing route/form or narrow the claim: the API permits it, but the editor is organizer-only and the administrator list omits Edit.
- [ ] Finish the contact area if it is retained: the `mailto:` URL has no recipient and the social/email icons are non-clickable spans.
- [ ] Review mobile menu focus behavior, desktop navigation crowding, dark mode, keyboard access, validation feedback and small-screen reports in the browser.
- [ ] Refresh setup/status notes after verification; do not present December 9 package results as current results.

## III. Decide how to apply the supplied frontend guide

- [ ] Establish whether the guide is a required classroom implementation choice or a reference. The course rubric itself does not mandate shadcn/ui or Lucide.
- [ ] If following the guide: initialize shadcn/ui with Base UI and Nova; add Button, Card, Input, Label, Separator, Sheet and Badge; install and use Lucide React.
- [ ] Adapt those components to the existing forms, cards and mobile navigation, then verify their behavior and styling.
- [ ] Reconcile the guide's PostCSS instructions with the current working Tailwind/Turbopack setup before adding configuration. Tailwind is already present; do not treat all guide commands as missing requirements.

Current code uses custom UI components and inline SVG icons; no shadcn configuration/components or Lucide dependency was found.

## IV. Verify the complete workflow locally

- [ ] Walk through all three roles against the intended MySQL database.
- [ ] Organizer creates a future draft, uploads a valid banner, edits and publishes it.
- [ ] Student signs up/logs in, searches, opens event details, registers and sees My Events.
- [ ] Verify duplicate, full, expired-deadline, invalid-input and unauthorized requests are rejected.
- [ ] Verify cancellation releases a seat and re-registration reuses the original record.
- [ ] At the event start, organizer marks Present; student sees the updated attendance.
- [ ] After the event ends, finalize attendance and confirm remaining active unrecorded participants become Absent.
- [ ] Confirm administrator role changes, activation and categories work, while the last active administrator and unfinished organizers remain protected.
- [ ] Verify logout/session expiry/deactivation remove protected access and that a second organizer cannot manage another organizer's event.
- [ ] Verify persisted records after refresh and process restart; inspect print output and banner replacement/removal.

## V. Complete the deployed application deliverable

- [ ] Back up the target database and review the deployed version before rollout.
- [ ] Confirm backend Docker configuration, PHP/dependency compatibility, TiDB TLS/access and non-destructive migrations.
- [ ] Confirm frontend API proxy URL and production session/CSRF cookie settings.
- [ ] Configure durable banner storage after resolving the environment-variable mismatch.
- [ ] Create or verify a named production administrator privately; configure actual categories and an organizer.
- [ ] Deploy the intended backend and frontend versions, then repeat the main workflow on the actual public URL.
- [ ] Verify login survives refresh, logout revokes access, and uploads/database records survive redeployment.
- [ ] Test two simultaneous students competing for the last seat against MySQL/TiDB. The existing automated test is sequential and uses SQLite.
- [ ] Prepare the instructor-accessible URL and appropriate sample accounts for the required roles.

## VI. Finish the term paper

- [ ] Chapter 1: align objectives, implemented scope and actual limitations with the current system.
- [ ] Chapter 2: replace the hypothetical existing-process narrative with actual campus observation/consultation findings; record method, date, participants and evidence. Remove the informal note on PDF page 7.
- [ ] Chapter 2: revise the existing-versus-proposed comparison using the confirmed process.
- [ ] Chapter 3: update the flowchart, wireframes and database diagram to the implemented workflow and schema.
- [ ] Chapter 3: correct field/table names and types: primary keys are `id`; users use `name`; categories use `name`; events use `starts_at`, `ends_at` and `registration_deadline`; registrations use `registered_at` and `cancelled_at`; `attendances` uses `status` and `recorded_by`. Include activation, student fields, banner/cancellation fields, constraints and relationships.
- [ ] Chapters 3 and 4: replace Bootstrap descriptions with the actual Next.js, React, TypeScript and Tailwind frontend; describe Laravel/Sanctum, MySQL/TiDB and the actual deployment architecture.
- [ ] Chapter 3: distinguish the landing page from the separate `/events` catalogue.
- [ ] Chapter 4: describe actual development and database behavior. Explain retained history through cancellation/deactivation rather than implying unsupported general delete/archive features.
- [ ] Chapter 4: replace screenshot placeholders for Figures 3-9 with current application images and accurate captions; include both landing and catalogue views where useful.
- [ ] Chapter 5: replace the proposed framework with observed completed features, the demonstrated workflow, supported improvements and actual limitations. Avoid invented performance/usability results.
- [ ] Chapter 6: write conclusions based on completed and verified work; identify remaining features as recommendations.
- [ ] References: remove `REFERENCES NGANI`, add sources actually consulted, and apply the required citation style consistently.
- [ ] Add accurate member roles and contributions: System Analyst/Project Leader, Frontend/UI-UX, Backend/Database, and Documentation Writer/Researcher. The paper lists four members but does not map their contributions.
- [ ] Export one complete PDF with all six chapters, references, diagrams and screenshots; check page flow, captions and legibility.

## VII. Complete the Final-only emerging technology requirement

- [ ] Confirm one meaningful emerging technology with the instructor. The paper proposes AI event recommendations subject to approval; QR attendance is another proposal, not an implemented or automatically approved requirement.
- [ ] Preserve a documented Midterm baseline so the Final improvement is identifiable.
- [ ] Implement, deploy and demonstrate the approved feature, including its actual database/UI needs and failure behavior.
- [ ] Update Chapter 4, results, limitations, diagrams/screenshots and presentation to explain the implemented improvement.

## VIII. Prepare presentation and submission

- [ ] Prepare PowerPoint or PDF slides covering: title/members; existing problems; proposed system/objectives; comparison; technologies; features; deployed demo; individual contributions; conclusion/recommendations.
- [ ] For the Final, explain and demonstrate the approved emerging technology.
- [ ] Rehearse a live deployed registration-to-attendance workflow with prepared accounts and event timing.
- [ ] Assign speaking responsibilities and ensure every member can explain their work and answer questions about the overall system.
- [ ] Submit only the three required deliverables: complete paper PDF, working application URL/sample credentials if needed, and presentation slides/live demonstration.
- [ ] Confirm the real submission/defense schedule with the instructor. The supplied brief lists November 30, 2026 for both Midterm and Final; both dates are earlier than this review date.

## IX. Optional improvements, outside the stated minimum

- [ ] Password recovery and actual email delivery.
- [ ] Registration confirmations, reminders, calendar integration, feedback and advanced analytics.
- [ ] QR attendance or AI recommendations beyond the single approved Final enhancement.
- [ ] Consolidate the older unused `frontend/lib/auth.ts` helper with the current API/auth provider if it is confirmed unused.
- [ ] Maintain an AI-use/prompt log if separately required. The local notes request six prompts, but that requirement is absent from the supplied course brief.

Separate API development and a formal testing report are explicitly not required by the supplied brief. Useful internal verification does not create extra submission requirements.

## Reference documents

1. `C:/Users/ZIREK RYLE/Downloads/SORSU-EVENTIFY.pdf` - 35-page draft paper.
2. `C:/Users/ZIREK RYLE/Downloads/ADET 1  (Midterm and Final Project ) (2).pdf` - 5-page course brief, required deliverables, rubric and dates.
3. `C:/Users/ZIREK RYLE/Downloads/Nextjs_Frontend_Quick_Guide(commands).docx` - frontend setup reference.

Suggested order: II -> IV -> V -> VI/VIII. Resolve III as appropriate, and complete VII for the Final submission.
