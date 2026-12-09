# Verification evidence — replacement package

Checks run locally while preparing this package on December 9, 2026:

| Check | Result |
| --- | --- |
| Laravel PHPUnit suite | 25 passed, 96 assertions |
| Eventify-specific feature tests | 23 scenarios: auth, roles/activation, ownership, publication, registration/capacity/deadline/cancellation, attendance, admin and banner validation |
| Dependency audits | Composer and npm both reported no known vulnerabilities |
| PHP Pint | Changed PHP files formatted |
| Frontend ESLint | Passed |
| Next.js production build | Passed, Next.js 16.4.6 |
| Actual HTTP through Next.js proxy | CSRF-less login rejected (419); session login/current-user/logout, organizer create/publish, student register/duplicate/cancel/rejoin, admin access denied to student all passed |

The HTTP check used real local server processes and cookies, separate from Laravel's HTTP test runner. Feature tests used an isolated in-memory SQLite database. No production credentials, Render service or TiDB production database were used. Existing deployment URLs were not modified.

These are development checks, not a formal user acceptance study, performance study or proof of MySQL concurrency. Follow the production acceptance checklist after installation.
