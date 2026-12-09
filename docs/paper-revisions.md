# Paper replacement notes — implemented baseline

These notes describe code included in the replacement package. They do not establish that the files have been installed or deployed. Use past tense for implementation you have actually reviewed; use verified deployment claims only after checking your own live system.

## Technologies and implementation

SorSU Eventify uses Next.js, React, TypeScript and Tailwind CSS for its browser interface. Laravel implements JSON endpoints, session authentication through Sanctum, role and ownership authorization, validation, event publication, registration and manual attendance. MySQL is the local target database; TiDB is the selected hosted MySQL-compatible database. Laravel migrations define relational constraints and Eloquent models provide relationships. The frontend forwards same-origin requests through `/backend/*` to Laravel. Passwords are hashed, mutations use CSRF protection, and persistent database sessions support login.

The student interface provides event search and category filtering, event details, registration/cancellation, and My events with attendance status. Organizers create drafts, publish eligible events, manage their own event participants and record attendance. Administrators manage account roles/activation, categories and event oversight. A report summarizes registered, cancelled, present, absent and unrecorded participants; its attendance rate is provisional while attendance remains unrecorded. The report can be printed. Banner uploads use validated JPG/PNG/WebP images; persistent production storage still requires account configuration.

## Chapter 5: walkthrough to document with actual screenshots

Record your actual execution of: organizer draft/publish → student login/search/register → My events → organizer Present → student attendance display. Also document duplicate/full/deadline rejection, cancellation/re-registration, ownership restriction and administrator account/category management. Use your actual event names, dates and screenshots. Describe observed behavior and limitations rather than invented usability scores or measured time savings.

## Actual inputs still needed

- Chapter 2 existing process: observer/interview date, participants and consent where applicable, how announcements/registration/attendance currently happen, actual problems and evidence. Remove “possible” descriptions and leftover observation notes only after replacing them with evidence.
- Team contributions: names, assigned roles and actual work done. Four required role labels: System Analyst/Project Leader; Frontend/UI-UX; Backend/Database; Documentation Writer/Researcher. Each member must understand their own contribution.
- Screenshots: capture only the installed/live current version; label each figure accurately. No placeholders presented as completed evidence.
- Diagrams: use the existing five entities and implemented role/workflow rules; include actual field names from migrations. Do not add unsupported entities or features.
- Final improvement: instructor-approved technology and the actual change from the preserved Midterm baseline. QR codes or AI are still proposals.
- AI records: include at least six actual prompts spanning scaffolding, frontend, backend/database, and debugging/refactoring. Quote your real prompts; identify tool, purpose, your evaluation and actual edits. Do not invent prompts or claim you reviewed code before you did.
- References: cite Laravel, Next.js, Tailwind, MySQL/TiDB documentation plus genuinely read related work; use the school's required citation style.
- Defense: follow the original required presentation items, assign explanations and rehearse the live scenario. Confirm the actual schedule with your adviser.

## Limits to acknowledge

Local checks used SQLite and PHP 8.5, not the production TiDB service. Concurrent last-seat behavior needs MySQL/TiDB validation. Production cookies, storage durability, actual deployment, campus observations and user acceptance remain unverified. Password reset/email, QR attendance, AI recommendations and a calendar are not included in this baseline package.
