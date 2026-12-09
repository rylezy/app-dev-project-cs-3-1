# Production — manual configuration boundary

Do not deploy before reviewing these values and backing up TiDB. This package has not accessed your Render or TiDB account. Your existing Dockerfile, startup script, TLS certificate, and database configuration are preserved.

## Backend Render service

Keep runtime Docker, root directory `backend`, Dockerfile path `./Dockerfile`; startup is its existing CMD. Keep existing APP_KEY and actual TiDB host/user/password/database. Do not regenerate APP_KEY.

| Variable | Value / instruction |
| --- | --- |
| APP_ENV | production |
| APP_DEBUG | false |
| APP_URL | https://sorsu-eventify-api.onrender.com |
| APP_KEY | Existing secret key |
| DB_CONNECTION | mysql |
| DB_PORT | 4000, as shown by your TiDB Connect dialog |
| DB_HOST / DB_DATABASE / DB_USERNAME / DB_PASSWORD | Your actual TiDB settings; retain privately |
| MYSQL_ATTR_SSL_CA | /var/www/html/certs/tidb-ca.pem |
| SESSION_DRIVER | database |
| SESSION_COOKIE | eventify_session |
| SESSION_DOMAIN | null (host-only cookie) |
| SESSION_SECURE_COOKIE | true |
| SESSION_SAME_SITE | lax |
| SANCTUM_STATEFUL_DOMAINS | sorsu-eventify-web.onrender.com,sorsu-eventify-api.onrender.com |
| CACHE_STORE | database |
| EVENTIFY_BANNER_DISK | s3, after the bucket is configured |
| AWS_ACCESS_KEY_ID / AWS_SECRET_ACCESS_KEY | Restricted private bucket credentials |
| AWS_BUCKET | Chosen bucket |
| AWS_DEFAULT_REGION | Provider's region |
| AWS_ENDPOINT | Provider endpoint if using a non-AWS S3-compatible service |
| AWS_USE_PATH_STYLE_ENDPOINT | Provider-specific true/false |

A custom frontend domain must also be added to SANCTUM_STATEFUL_DOMAINS (no scheme). Do not set SESSION_DOMAIN to `.onrender.com`. Do not expose database credentials through NEXT_PUBLIC variables. Configure TiDB's IP access list for the backend service's outbound addresses. TLS verification stays enabled.

The startup script runs non-destructive `migrate --force`; do not add `migrate:fresh` or demo seeding. Review/backup existing data before deploy. Existing migrations are not rewritten by this package.

## Frontend Render service

Root `frontend`; build `npm ci && npm run build`; start `npm run start -- --hostname 0.0.0.0 --port $PORT`.

Set server-only `API_BASE_URL=https://sorsu-eventify-api.onrender.com` before building, without a trailing `/api` or `/backend`. Rebuild when this URL changes because rewrites are generated at build time. Keep the existing Next.js package files; this package does not replace them.

## First production administrator

Use `php artisan eventify:create-admin` in a trusted backend shell connected to TiDB. The command asks privately for a password (12+ characters with letters/numbers) and never overwrites an existing account. It is safe to use an existing real admin instead.

If your Render plan has no shell: STOP. A secure alternative is to run the same command locally against a separate, private production environment file. That requires entering your real TiDB settings/TLS certificate path and verifying the selected database first; do not switch your regular local `.env` blindly. No public admin-creation endpoint or reusable demo production password is included.

Production does not receive the local demo data automatically. Create actual categories through Admin and promote an actual organizer; have that organizer create future events.

## Acceptance on the deployed URL

1. Open the frontend, obtain CSRF cookies, log in, refresh, log out. Verify a protected page loses access. A direct unauthenticated API request must return JSON 401.
2. Verify validation errors, wrong-role 403, ownership, duplicate/full/deadline registration, cancellation/re-registration and inactive accounts.
3. Run organizer publish → student register/My events → organizer Present → student Present. Finalize an ended event and verify Absent/summary.
4. Upload an image, redeploy backend, confirm the image still exists and loads through the frontend.
5. Restart/redeploy and verify registrations/attendance persist in TiDB. Inspect logs with APP_DEBUG=false.
6. Check a mobile-width browser, keyboard navigation, form errors, empty results and print report.
7. Test two simultaneous students competing for the last seat against MySQL/TiDB; exactly one active registration must succeed. This was not proven by the SQLite tests.
8. Save actual screenshots and submit a working URL plus separate, appropriate demo accounts for each role. Do not share your personal production admin password.

References: https://render.com/docs/disks ; https://laravel.com/docs/13.x/sanctum ; https://nextjs.org/docs/app/api-reference/config/next-config-js/rewrites
