# SorSU Eventify — replacement package

Read this before copying files. This is an additive/replacement package, not a full project.

## 1. Apply locally first

1. Close the frontend and backend development servers.
2. Make a backup copy of your existing project. Keep your database backup separately.
3. Extract this ZIP into a temporary folder. Copy its `backend`, `frontend`, and `docs` folders into `C:\Users\ZIREK RYLE\Documents\app-dev-project-cs-3-1`, merging folders and replacing matching files. Copy the root README and this guide too. Do not delete the original project or replace whole folders by moving them out.
4. Your existing `.env`, `.env.local`, APP_KEY, certificate, uploads, and database are deliberately excluded. Keep them.
5. `REPLACEMENT_MANIFEST.json` lists every supplied application file and SHA-256 checksum. Earlier local authentication files are superseded by the supplied controller, middleware, routes, and frontend pages.
6. The historical Sanctum migration uses the exact original filename `2026_12_02_024704_create_personal_access_tokens_table.php`. Do not create a second migration for that table.

Run these commands in Command Prompt, copying only commands:

```bat
cd /d "C:\Users\ZIREK RYLE\Documents\app-dev-project-cs-3-1\backend"
composer install
php artisan optimize:clear
php artisan migrate
php artisan test --compact
```

The automated tests require the PHP `pdo_sqlite` extension; normal application use continues to use your configured MySQL database.

Do not run `migrate:fresh`, `migrate:refresh`, or regenerate APP_KEY. Keep your current XAMPP MySQL settings. PHP 8.4.1+ is required by the supplied lock file; your reported PHP 8.5 meets this.

Add/confirm these values in the existing LOCAL `backend/.env`, leaving database settings unchanged:

```dotenv
APP_URL=http://localhost:8000
SESSION_DRIVER=database
SESSION_DOMAIN=null
SESSION_SECURE_COOKIE=false
SESSION_SAME_SITE=lax
SANCTUM_STATEFUL_DOMAINS=localhost:3000,localhost:8000
EVENTIFY_BANNER_DISK=public
```

Keep `frontend/.env.local` with `API_BASE_URL=http://localhost:8000`. Use `localhost` consistently in your browser. Restart both servers after edits.

```bat
cd /d "C:\Users\ZIREK RYLE\Documents\app-dev-project-cs-3-1\frontend"
"C:\Program Files\nodejs\npm.cmd" ci
"C:\Program Files\nodejs\npm.cmd" run lint
"C:\Program Files\nodejs\npm.cmd" run build
"C:\Program Files\nodejs\npm.cmd" run dev
```

In another terminal:

```bat
cd /d "C:\Users\ZIREK RYLE\Documents\app-dev-project-cs-3-1\backend"
php artisan serve
```

Start XAMPP MySQL and open http://localhost:3000. Apache is not required for `artisan serve`. An empty accidental `frontend/npm.cmd` can shadow the real npm command; the absolute commands above bypass it.

Existing local demo users retain their current passwords. The earlier seeder uses `student1@eventify.test`, `organizer1@eventify.test`, and `admin@eventify.test`, password `EventifyDemo!2026`. These are LOCAL examples, not production accounts. If absent, the existing `php artisan db:seed` is local/testing only and updates its demo records; do not use it on production.

## 2. Verify the full workflow

1. Log in as an organizer. Create a future event with an active category and future deadline; save the draft, then publish it.
2. Log out. Log in as a student, find the event, register, and verify My events.
3. Try a second registration; it must be rejected. Cancel before the deadline; re-register and verify it reuses the registration.
4. For a local attendance demonstration, use the existing seeded ongoing event. An event created in the form must start in the future; attendance opens at its actual start. Do not bypass the rule by changing your computer clock.
5. Organizer opens Participants/report, records Present. Student refreshes My events and sees Present.
6. After an event ends, organizer finalizes attendance; remaining active unrecorded registrants become Absent. Corrections remain available to authorized staff.
7. Admin checks account activation, organizer promotion, categories, and All events. Another organizer must receive 403 for the first organizer's events.
8. Log out; protected endpoints return 401. Opening `/backend/api/user` directly while logged out correctly returns `Unauthenticated.`.

## 3. STOP — manual production inputs

Local baseline code is prepared. Before changing Render, the next decisions/inputs are yours:

- Persistent S3-compatible banner storage: choose a provider and create a private bucket and restricted credentials. Render's default local storage is ephemeral. Production banner upload intentionally returns 503 until the S3 disk is configured. Events without banners still work.
- A named production administrator: choose its name, email, and a private strong password. No hard-coded production admin or public bootstrap route is provided.
- Confirm production environment values and TiDB access for Render; keep all secrets private. Never paste passwords or access keys into chat.

Read `docs/production-checklist.md` when these inputs are ready. No remote deployment, Git push, production database change, or account creation was performed by preparing this ZIP.

## 4. Limits and remaining academic work

This package implements the baseline event system, not an instructor-approved Final enhancement. QR attendance, AI recommendations, password recovery/email delivery, and any extra calendar requirement are not claimed as completed. Campus interviews/observations, named team contributions, final screenshots, and presentation records require your actual input. The revised paper notes identify these gaps rather than inventing evidence.
