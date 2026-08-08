# CO WORK.CA API (Node + Fastify + Prisma)

Backend scaffold for leads, booking requests, AI search, admin pipeline and
integration status. **Not deployed yet** — deploy it and set the environment
variables before enabling backend mode in the frontend.

## Install

```bash
cd server
npm install
cp .env.example .env   # fill in DATABASE_URL + Supabase values
```

## Environment variables

See `.env.example`. Required: `DATABASE_URL`, `SUPABASE_URL`,
`SUPABASE_ANON_KEY`, `SUPABASE_JWT_SECRET_OR_JWKS_URL`, `FRONTEND_URL`.
Optional keys (`OPENAI_API_KEY`, `RESEND_API_KEY`, `CRM_WEBHOOK_URL`,
Google Calendar, Stripe) simply flip the matching feature to
`setup_required` when missing. Never commit real secrets.

## Prisma

```bash
npm run prisma:generate     # generate client
npm run prisma:migrate      # create/apply a migration in development
npm run prisma:deploy       # production: prisma migrate deploy
```

## Run

```bash
npm run dev      # tsx watch, http://localhost:8787
npm run build    # tsc -> dist
npm start        # node dist/server.js
```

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
