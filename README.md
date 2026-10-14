# CO WORK.CA — Montreal Coworking Site

CO-WORK office marketplace application. **Public production cutover is still gated** by verified office inventory, a restorable legacy-site backup, authentic database and authorization checks, and a safe DNS/no-mail plan.
Built with React 19 + TypeScript + Tailwind v4 on TanStack Start (Vite 7),
configured to **prerender to fully static HTML** for upload to any
shared hosting (MochaHost, cPanel, Apache, Nginx, S3, etc.).

---

## 1. Run locally

```bash
npm install
npm run dev
```

Open http://localhost:8080 (or whichever port Vite reports).

---

## 2. Build a static site

```bash
npm run build
npm run verify:static
```

`npm run build` produces a static export of the homepage. The TanStack Start
plugin (in `vite.config.ts`) prerenders `/` to a real `index.html` plus a
hydrating SPA bundle. No Node server is required at runtime — Apache can serve it.

`npm run verify:static` then auto-detects whether the build output landed in
`dist/client/` or `dist/`, checks that all required files are present
(`index.html`, `.htaccess`, `assets/`, `robots.txt`, `sitemap.xml`), and
prints the **exact folder to upload**, e.g.:

```
✅ Static build verified. Upload the contents of: dist/client
```

Use whichever folder the verifier reports — that's the one to zip in step 3.

```
dist/
├── client/
│   ├── index.html        ← prerendered homepage
│   ├── .htaccess          ← copied from public/.htaccess
│   ├── assets/            ← hashed JS / CSS / images
│   └── ...                ← favicons, fonts, og images
```

> If your local build emits a different folder name, upload whichever folder
> contains `index.html` directly at its root.

---

## 3. Deploy to MochaHost / cPanel

1. Run `npm run build`.
2. Open the build output folder containing `index.html` (typically
   `dist/client/`, otherwise just `dist/`).
3. **Select all files _inside_ that folder** — including the hidden
   `.htaccess` — and create a `.zip` archive. Do **not** zip the parent
   folder itself.
4. Log in to MochaHost → **cPanel** → **File Manager**.
5. Navigate to `public_html/` (delete any default `index.html` already there).
6. Click **Upload**, upload your `.zip`.
7. Back in File Manager, right-click the `.zip` → **Extract** into
   `public_html/`.
8. Verify `public_html/index.html` exists at the root (not nested in a
   subfolder). If it ended up in `public_html/dist/`, move the contents up
   one level.
9. Make sure `.htaccess` is visible in `public_html/`. In File Manager,
   click **Settings** (top right) and enable **Show Hidden Files** if you
   don't see it.
10. Open your domain in a browser. Hard-refresh once to bust any cache.

### Why the `.htaccess` matters

`public/.htaccess` ships with the build. On Apache it:

- Falls back to `index.html` for unknown paths (so client-side routes don't 404 on refresh).
- Enables gzip compression.
- Adds long-cache headers for hashed assets and a no-cache header for `index.html`.
- Sets baseline security headers.
- Includes a commented-out HTTPS redirect — uncomment it after AutoSSL is active.

---

## 4. Connect a custom domain on MochaHost

1. cPanel → **Domains** → **Create A New Domain** (or **Aliases**).
2. At your registrar, point the domain's DNS to MochaHost's nameservers.
3. cPanel → **SSL/TLS Status** → run **AutoSSL** for free Let's Encrypt HTTPS.
4. Once HTTPS works, edit `public_html/.htaccess` and uncomment the
   "Force HTTPS" block.

---

## 5. Replacing placeholders

| What | Where |
|---|---|
| Hero & location images | `src/assets/*.jpg` |
| Locations list & pricing | `src/data/locations.ts` |
| Workspace product cards | `src/data/products.ts` |
| Amenities list | `src/data/amenities.ts` |
| FAQ entries | `src/data/faqs.ts` |
| SEO title / description / JSON-LD | `src/routes/index.tsx` |
| Header nav & top banner | `src/components/site/Header.tsx` |
| Footer columns & social | `src/components/site/Footer.tsx` |

### Lead submission (the currently implemented workflow)

CO-WORK does **not** require an email mailbox or newsletter service. In `src/config/site.ts`, the current default is `leadFormMode="demo"` (no submission). Only the independently verified CO-WORK tenant API can enable production inquiries when both `VITE_API_BASE_URL` and `VITE_COWORK_LEADS_API_ENABLED=true` are configured; historical Supabase lead writes are disabled by default.

- `src/components/site/LeadForm.tsx` sends requests to `/api/v1/cowork/leads` only after the tenant API opt-in. The former `public.workspace_leads` path exists for explicitly controlled legacy migration only, not the current production workflow.
- `src/components/site/OperatorForm.tsx` submits to its approved API or database table only when configured.
- Both forms display **success only after an actual save**. Unconfigured or failed submissions show an error; demonstration mode must never pretend an inquiry was accepted.
- Production sign-in is gated by **two independent build-time approvals**: `VITE_COWORK_INVENTORY_VERIFIED=true` for real office facts and `VITE_COWORK_AUTH_VERIFIED=true` for an independently tested Auth provider, user mapping, callback allowlist, account recovery and tenant permissions. Both default to false in `Dockerfile.coolify`. Inventory sign-off alone must never activate OTP or Google OAuth.
- An authorized CO-WORK staff user must confirm receiving the inquiry through the independent admin dashboard and audit role-based data access.
- The CO-WORK Supabase project referenced by the historical public config has **not** been verified in the currently connected Supabase account. Do not create a duplicate project or use TAKATAK's master database instead.
- The independent `server/` API is not verified deployed. Do not set `VITE_API_BASE_URL` before it is ready.

See `docs/CO_WORK_SUPABASE_READONLY_CHECKS.sql` for read-only RLS/schema checks and `docs/TAKATAK_ECOSYSTEM.md` for the authorized master-platform boundary.

## Coolify deployment (in progress)

- Resource: `CO-WORK / production / co-work-web-production`; image built using `Dockerfile.coolify`, internal Nginx port `8080`, health endpoint `/healthz`.
- Migration branch: `ops/coolify-co-work-pilot-20261011`; PR #1. CI validates npm install, TypeScript, auth redirects, static routes, Docker image and container HTTP requests.
- Owner's screenshot showed **Running**, but this does not verify the latest commit or customer database/auth flows.
- **Keep `co-work.ca` DNS at the original host** until release issue #3 is resolved and the operator approves cutover. Back up the legacy site and all data, test restore, verify preview and office facts, and preserve other domains' mail/hosting.

## 6. Authentication (OTP + Google)

Auth UI supports passwordless OTP and Google OAuth through native Supabase client code, but both are **disabled in the default Coolify build** until the historical provider, account mapping, redirect allowlist and tenant permissions are independently verified. This repository no longer requires Lovable's managed auth adapter or build wrapper.

- **Email OTP / magic link** — passwordless, no passwords stored client-side.
- **Google OAuth** — provider must be configured and verified by the authorized Supabase administrator before `VITE_COWORK_AUTH_VERIFIED=true`.

Both methods land on the same `/auth/callback` (or `/fr/auth/callback`) route,
which exchanges the session and redirects to the intended destination
(`?redirect=/admin/leads` when coming from admin, otherwise the dashboard).

### Public routes
- `/login`, `/signup` — English forms
- `/fr/connexion`, `/fr/inscription` — French forms

### Callback / private routes (SPA shells, `noindex`, excluded from sitemap)
- `/auth/callback`, `/fr/auth/callback` — completes the magic-link exchange
- `/dashboard`, `/fr/tableau-de-bord` — member area (client-gated)
- `/admin`, `/admin/leads` — tenant-specific staff UI; protected access requires verified Auth plus a server-authorized `cowork.staff_memberships` entry, not a global master admin role.

All auth/private pages emit `<meta name="robots" content="noindex">` and are
NOT listed in `public/sitemap.xml`.

### Supabase Auth → URL Configuration

Add **all** of these under Cloud → Auth → URL Configuration → Redirect URLs:

Production:
- `https://co-work.ca/auth/callback`
- `https://co-work.ca/fr/auth/callback`

Local dev:
- `http://localhost:8080/auth/callback`
- `http://localhost:8080/fr/auth/callback`

Staging preview: use only the **exact HTTPS hostname** approved for the separate Coolify staging resource. Add exact `/auth/callback` and `/fr/auth/callback` URLs after reviewing provider migration; do not retain permissive Lovable wildcard redirects.

Set **Site URL** to `https://co-work.ca`.

### Enable native Google login with the approved Supabase provider

Google OAuth is **not** confirmed production-ready. Do not switch providers or rotate identities until existing CO-WORK accounts and callbacks have been inventoried. Only the project administrator can enable the approved provider. After validating that project, complete these steps:

1. Cloud dashboard → **Users → Authentication Settings → Sign In Methods → Google**.
2. Review and enable the Google provider only in the verified Auth project (not automatically assumed enabled).
3. To use your own credentials:
   - Open [Google Cloud Console → APIs & Services → Credentials](https://console.cloud.google.com/apis/credentials).
   - Create an **OAuth Client ID** of type **Web application**.
   - Under **Authorized redirect URIs**, paste the callback URL shown in the
     Cloud Google provider panel (looks like
     `https://<project-ref>.supabase.co/auth/v1/callback`).
   - Copy the generated **Client ID** and **Client Secret** back into the Cloud
     Google provider settings and save.
4. Make sure the redirect URLs in the previous section include all of the
   environments you actually use (approved co-work.ca, exact Coolify preview, localhost).
5. Test:
   - `/login` → click **Continue with Google** → complete Google consent →
     land on `/auth/callback` → redirect to `/dashboard`.
   - `/signup` → **Sign up with Google** → same flow, user metadata created.
   - `/admin/leads` (signed out) → `/login?redirect=/admin/leads` → sign in
     with Google or OTP → return to `/admin/leads` (if admin role granted).



1. **Signup** — go to `/signup`, fill first/last name + company + email,
   submit. Check inbox for the magic link. Clicking it lands on
   `/auth/callback`, which exchanges the token and redirects to `/dashboard`.
2. **Login** — go to `/login`, enter the same email. Magic link lands on
   `/auth/callback` → `/dashboard`.
3. **Dashboard** — `/dashboard` (or `/fr/tableau-de-bord`) shows the member
   shell only when a session exists; otherwise it redirects to `/login`.
4. **Admin leads** — visit `/admin/leads`. If signed out you'll be sent to
   `/login?redirect=/admin/leads`. If signed in but not an admin, you'll see
   an unauthorized state (RLS blocks the read). If signed in as an admin,
   you'll see and can update workspace leads.

### Granting the first admin role

**Do not run a `public.user_roles` insert.** That table is absent in the verified TAKATAK V1 production project. The intended CO-WORK tenant API authorizes staff through `cowork.staff_memberships`, with a verified Auth UUID and owner-provisioned tenant/client mapping. See `docs/CO_WORK_TENANT_API_ROLLOUT.md`. The schema has been proven in disposable CI and TAKATAK STAGING but not deployed to TAKATAK V1 production. Provisioning or granting any staff role requires an owner-approved, separately recoverable production migration.

### Security reminders

- The **service role key is server-only** — it must never appear in
  browser code, `VITE_*` variables, or the `dist/client/` bundle. Only
  `src/integrations/supabase/client.server.ts` may import it, and that
  file is not reachable from any component.
- Only the **publishable/anon key** ships to the browser (via
  `VITE_SUPABASE_PUBLISHABLE_KEY`). Combined with RLS this is safe.
- Member/admin browser gates are only UX. The verified tenant API must enforce membership and tenant RLS independently; do not rely on client checks alone.

---

## 7. Deploying updates to MochaHost

The MochaHost upload folder is still the contents of **`dist/client/`**
(unchanged by the auth work). Rebuild, verify, then zip:

```bash
bun run build
bun run verify:static
```

Zip the files **inside** `dist/client/` (including `.htaccess`) and extract
into `public_html/`.

---



## 6. Tech notes

- Brand: **CO WORK.CA** — original copy and assets, no protected
  third-party brand elements.
- Design tokens live in `src/styles.css` (`oklch` color space).
- Fonts: Fraunces (display) + Inter (body), loaded from Google Fonts.
- SEO: title, meta description, Open Graph, canonical, and
  `CoworkingSpace` + `FAQPage` JSON-LD are set in `src/routes/index.tsx`
  and baked into `index.html` at build time by the prerenderer.
- Native TanStack Start/Vite builds and the current Coolify image replace Lovable-specific build tooling; `npm run build` produces the static preview. Verify exact deployment commit in GitHub Actions.

## Backend API (Phase 2B)

The Node/Fastify + Prisma API lives in `server/` and deploys **separately** from
the static frontend. See `server/README.md`.

- Frontend static build: `bun run build` → upload `dist/client/*` to MochaHost `public_html/`.
- Backend: deploy `server/` to a Node-capable host, set `DATABASE_URL`, run
  `npm run prisma:deploy`, start with `npm start`. Static Apache hosting cannot run it.

### `VITE_API_BASE_URL`

`VITE_API_BASE_URL` is a **build-time** frontend variable pointing at the deployed
API, e.g. `https://api.co-work.ca`. It is baked into the bundle at build time:

```bash
VITE_API_BASE_URL=https://api.co-work.ca bun run build
bun run verify:static
```

Leave it unset for a pure static deployment. Only public URLs belong here —
never put API keys, OpenAI keys, or service-role keys in `VITE_*` variables.
Also set `FRONTEND_URL=https://co-work.ca` on the API so CORS allows the site.

### AI search modes

`src/config/site.ts` derives `aiSearchMode` from `VITE_API_BASE_URL`:

| Mode | When | Behaviour | Badge |
|---|---|---|---|
| `local` | no `VITE_API_BASE_URL` | deterministic offline matcher only, works on static MochaHost with no backend | Local knowledgebase |
| `backend` | force in `site.ts` | calls `POST /api/ai/search`; a failure shows a polished error with a retry button | Backend AI |
| `hybrid` | default when `VITE_API_BASE_URL` is set | calls the API first (8s timeout) and automatically falls back to the local matcher | Backend AI / Fallback result |

Only the submitted query text is sent to the API — never audio, never keys.
The local matcher is always retained as the fallback path.

### Front page status cards

`PlatformFeatures` and `ConnectedTools` read the same config, so the "Backend API"
card shows **Setup required** until `VITE_API_BASE_URL` is configured, and the
integration board switches to live API statuses only when the API answers
`/api/public/integrations/status`. Nothing is claimed as live that isn't.

