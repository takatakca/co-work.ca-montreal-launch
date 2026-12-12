# CO WORK.CA API (Node + Fastify + Prisma)

Backend for leads, booking requests, AI search, admin pipeline and integration
status. **Not deployed yet** — deploy it and set the environment variables
before enabling backend mode in the frontend (`VITE_API_BASE_URL`).

Verified locally: `npm install` → `npm run prisma:generate` → `npm run build`
(TypeScript build passes) → `npm start` → `GET /api/health` returns
`{"status":"ok","version":"0.1.0","database":"unconfigured",...}` when
`DATABASE_URL` is not set. Database-backed routes require `DATABASE_URL`.

## Install

```bash
cd server
npm install            # creates/updates package-lock.json
cp .env.example .env   # fill in DATABASE_URL + Supabase values
```

## Environment variables

See `.env.example`. Required: `DATABASE_URL`, `SUPABASE_URL`,
`SUPABASE_ANON_KEY`, `SUPABASE_JWT_SECRET_OR_JWKS_URL`, `FRONTEND_URL`.
Optional keys (`OPENAI_API_KEY`, SMTP settings, `CRM_WEBHOOK_URL`,
Google Calendar, Stripe) simply flip the matching feature to
`setup_required` when missing. Never commit real secrets — only
`.env.example` is tracked. `OPENAI_API_KEY` is read server-side only and is
never exposed to the browser.

SMTP only: configure `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, `SMTP_SECURE` and `NOTIFICATION_FROM_EMAIL` in server secrets. Port 587 uses mandatory STARTTLS with SMTP_SECURE=false; port 465 typically uses implicit TLS with SMTP_SECURE=true. TLS certificate validation and AUTH PLAIN over TLS are required. Use a bare verified sender mailbox. SMTP acceptance is not inbox delivery. The isolated tenant API does not automatically enable legacy notification routes. Never commit credentials.

## Prisma

```bash
npm run prisma:generate     # generate client (required before build/start)
npm run prisma:migrate      # create/apply a migration in development
npm run prisma:deploy       # production: prisma migrate deploy
```

`DATABASE_URL` must be set before `prisma:migrate` / `prisma:deploy`.
`prisma generate` works without a live database.

## Run

```bash
npm run dev      # tsx watch, http://localhost:8787
npm run build    # tsc -> dist
npm start        # node dist/server.js  (production)
```

Health check: `curl http://localhost:8787/api/health`.


## API routes

Public: `GET /api/health`, `GET /api/config/public`,
`GET /api/public/locations|products|amenities|knowledgebase`,
`GET /api/public/integrations/status`, `POST /api/leads`,
`POST /api/booking-requests`, `POST /api/contact`, `POST /api/ai/search`.

Admin (staff only): `GET /api/admin/leads`,
`PATCH /api/admin/leads/:id/status`, `GET /api/admin/booking-requests`,
`PATCH /api/admin/booking-requests/:id/status`, `GET /api/admin/integrations`.

Member: `GET /api/me`, `GET /api/me/profile`, `PATCH /api/me/profile`,
`GET /api/me/booking-requests`.

All public POST routes are Zod-validated, rate limited (60 req/min/IP) and
honeypot-protected. Errors return `{ error: { code, message, details } }` and
stack traces are never returned in production.

## Auth verification

The frontend sends the Supabase access token as `Authorization: Bearer …`.
The API verifies it against the project JWKS (falling back to the Supabase
Auth `/auth/v1/user` endpoint) — frontend claims are never trusted.
`401` when unauthenticated, `403` when authenticated without an
admin/staff role.

## Admin role setup

Create a `UserProfile` for the Supabase user, then insert a `Role` row with
`admin` or `staff`. `ADMIN_EMAILS` can bootstrap the first admin.

## Deployment notes

Deploy to any Node-capable host (Render, Railway, Fly, a MochaHost Node app —
**not** static Apache hosting). Set env vars, run `npm run prisma:deploy`,
start with `npm start`, and set `FRONTEND_URL=https://co-work.ca` so CORS
allows the static frontend.

## CORS

Set `FRONTEND_URL=https://co-work.ca` (and `EXTRA_ALLOWED_ORIGINS` for preview
or localhost origins, comma separated). Requests from other origins are
rejected. Allowed methods: GET, POST, PATCH, OPTIONS.

### Authorized SMTP receipt verification

From `server/`, in an authorized runtime already configured with CO-WORK SMTP secrets, set `COWORK_SMTP_PROBE_RECIPIENT` to an approved mailbox and `COWORK_SMTP_PROBE_APPROVED=true`, then run `npx tsx scripts/smtp-probe.ts`. Never place secrets in commands, logs or GitHub. The probe emits only a correlation UUID and SMTP acceptance status; independently locate the matching subject in the approved inbox before certifying receipt. No automatic send in CI. Do not use the completion email subject for this probe.

### Dedicated CO-WORK notification worker (not a production approval)

Set COWORK_API_ONLY=true and COWORK_SMTP_TENANT_ID to the exact owner-approved COWORK_TENANT_ID; set COWORK_SMTP_RECIPIENT to one authorized bare mailbox for that tenant. No fallback to ADMIN_EMAILS. Missing, invalid or mismatched configuration prevents delivery and worker claims. Keep COWORK_SMTP_OUTBOX_ENABLED=false until the reviewed SQL proposal, recovery and runtime settings are approved. When enabled, lead insertion and outbox enqueue share a transaction; delivery is outside the transaction. Claims use SKIP LOCKED, two-minute leases, eight attempts maximum, bounded backoff and token plus expiration fencing on completion. A stale completion is reported, not counted as success. SMTP acceptance is not inbox receipt. A crash after acceptance but before commit may cause duplicate delivery (at-least-once, not exactly-once). CI uses only disposable PostgreSQL and injected synthetic transport; never run the live probe without explicit recipient approval.
