# CO-WORK.CA × GROUPE TAKATAK — Product boundaries and execution map
**Date:** 2026-10-11 | **Status:** Implementation in progress; no approved master integration / public DNS cutover.

## Business scope and ownership

- **Independent product**: CO-WORK.CA — Montréal office coworking/search, workspace inquiries and potential partner/operator submissions. The owner approved replacing the older shared-kitchen site; prior site and business records must be archived safely.
- **TAKATAK**: ecosystem operator and potential source of shared identity, entitlements, lead-event routing, QMAPS/FLEXS integrations and support tooling. It is **not** the operator or merchant of record of CO-WORK's commercial bookings or the global owner of all workspace transactions.
- **Customer isolation**: CO-WORK sees only its authorized business customers and leads. TAKATAK's master identity must not automatically grant access to CO-WORK operator/admin records. No global DB connection or copied customer table between repositories.
- **Code**: `takatakca/co-work.ca-montreal-launch` (React/TanStack Start, Vite static export, optional independent Node/Fastify API under `server/`). Central master: `takatakca/takatak-v1` (Next.js). Deploy each independently.
- **No domain email**: Owner declined CO-WORK mailboxes and forwarding. Remove misleading inbox promises. Customer, privacy and accessibility requests must use a **verified operational online** mechanism.

## Verified state and meaningful limitations

| Capability | Evidence | Status |
|---|---|---|
| EN/FR website routes and responsive UI | Source routes; GitHub build, static export & Nginx-container HTTP smoke tests | TESTED IN CI; public preview not functionally verified |
| Office listings/products | `src/data/locations.ts`, `src/data/products.ts` | IMPLEMENTED IN CODE; physical locations, prices, availability, photographs require owner's source-of-truth approval |
| Public workspace inquiry | `src/components/site/LeadForm.tsx`; `workspace_leads` migration | CODE COMPLETE, database persistence NOT verified |
| Operator inquiry | `src/components/site/OperatorForm.tsx` | CODE COMPLETE, database persistence NOT verified |
| Admin leads, roles | `src/routes/admin.leads.tsx`; `user_roles` policies | CODE PRESENT; live identity, permissions and role policy NOT verified |
| Auth | Supabase OTP + Lovable-managed Google OAuth in current source | PARTIALLY CODED; correct existing Supabase project inaccessible in connected account; OAuth and callbacks NOT production verified |
| Separate Fastify/Prisma API | `server/` and `server/README.md` | NOT DEPLOYED / NOT VERIFIED; never advertise as live |
| TAKATAK master integration | Read-only audit of existing TAKATAK User Official Dashboard V1 Supabase + `takatak-v1/src/app/api/v1` | **INTEGRATION TARGET VERIFIED; no CO-WORK schema/client mapping/API contract applied** |
| CO-WORK Coolify container | Owner screenshot: Running | RUNNING at screenshot time; last live code revision and HTTPS preview tests NOT VERIFIED |
| DNS/email | cPanel Zone Editor and routing screenshots | Apex MX follows web A, no CO-WORK mailbox/forwarder, default rejects unknown recipients; no-mail DNS cutover requires careful approval |
| Legacy backup | Awaiting operator evidence | **BLOCKED** until off-server backup AND restore tested |

Do not claim anything beyond this evidence.

## Business capability map

**CORE — REQUIRED**:
- Clear French/English workspace discovery without fabricated locations or review counts.
- Honest search/navigation, accessible mobile site, privacy and legal contacts.
- Lead form that succeeds only after *confirmed persistence*; protected staff view with tenant access controls.
- Verified secure authentication or visibly disabled/coming-soon account actions; no unverified paid booking.
- Health, logs, rollback, backups and safe DNS handling.

**GROWTH — RECOMMENDED once core works**:
- Verified QMAPS profiles, tagged lead attribution, marketing reporting, optional approved FLEXS referrals.
- Legitimate reviews only from authorized data sources; follow-up workflows and notifications only when customer consent and delivery support exist.
- Location inventory from a verified business owner, not hardcoded demonstration records.

**PREMIUM — OPTIONAL PAID MODULE**:
- Team memberships, advanced reports, business analytics, approved scheduling, invoicing and optional AI assistant. Activate only with real APIs, entitlements, contracts and verified downstream services.

**NOT APPLICABLE by default**: hockey-association administration, telecom subscriber management, restaurant POS, payment processing on TAKATAK's behalf or automatic sharing of cross-business customer data.

## User journeys and administrative workflow

**Visitor:** search / compare real workspace options → review factual location/service information → request information → validation → persist request → see confirmation **only on success**. If backend unavailable, show an actionable unavailable state (not fake success).

**Prospective workspace operator:** learn partnership requirements → provide minimal operator application → validated save → internal review with authorization → optional verified QMAPS/TAKATAK onboarding at an explicit later stage.

**Authorized staff:** login with verified existing provider → server/RLS membership check → view only approved CO-WORK leads → update lead status → audit changes and follow-up. Never use a browser role flag for access control.

**Privacy/accessibility request:** reach a meaningful accessible online request route; provide status, staff escalation and retention behavior without inventing an email inbox.

## Navigation

Public: home/discovery → listings and factual location pages → workspace products → FAQ / about → online contact → legal/privacy/accessibility.
Account: login/signup/callbacks (only once external provider is verified) → customer dashboard.
Private: role-gated CO-WORK admin/leads; no unapproved TAKATAK central management menus.

## Supabase location and migration gate (2026-10-11)

The owner identified **TAKATAK User Official Dashboard V1** as CO-WORK's intended Supabase project. A read-only inspection confirmed the project is active and already has isolated product schemas, but there is **no CO-WORK-specific schema, workspace lead or role table, or exact CO-WORK master client/brand/domain record**. The historical CO-WORK frontend points to a *different* Supabase project, so changing its URL in Coolify without data/auth migration would break existing flows.

A proposed tenant-scoped `cowork` schema lives in `docs/sql/CO_WORK_TAKATAK_V1_SCHEMA_PROPOSAL.sql`. **It has not been applied to the live TAKATAK database.** GitHub CI runs it against disposable PostgreSQL and tests tenant A/B isolation, unaffiliated users, anonymous table denial and limited role permissions. This verifies the migration contract only, not production authentication.

The existing CO-WORK Fastify Prisma API and browser Supabase queries are *not yet connected* to the new schema. Complete issue #5 before enabling forms and admin functions; do not use the existing 1LV-only master API key or REVERS-specific event endpoint. A dedicated rate-limited server-side submission interface and explicit CO-WORK entitlements are required.

## Master API integration matrix (observed, not projected)

The central repository currently exposes `/api/v1/auth/...`, `/api/v1/events`, `/api/v1/identity/resolve-person`, `/api/v1/identity/resolve-merchant` and `/api/v1/integrations/revers/...`. Inspection of the implementation shows:
- `src/lib/integrations/master-api/auth.ts` validates a **1LV-specific** server API key.
- `src/lib/integrations/master-api/merchant.ts` explicitly rejects source applications other than `1lv`.
- The REVERS lead event endpoint accepts only the REVERS product's signed envelope.
- These contracts **cannot be reused** for CO-WORK by changing a client-side URL or passing a different tenant ID.

Before a CO-WORK integration can become operational, the central TAKATAK team must authorize its product identity and implement or document a matching tenant-scoped contract with verified signature/OAuth, identity mapping, permission checks, payload privacy rules, idempotency, delivery failures, event receipts and integration tests. Do not change the central production site or master repository without a separate approved PR.

**Current allowed implementation**: internal typed interface / documentation only; fail closed if no CO-WORK-approved contract exists. Do not send customer PII to an unverified endpoint or put server credentials in `VITE_*` variables.

## Priority and dependency order

1. **P0** Stop misleading data: no unverified ratings/testimonials, fake submissions, mail inboxes, or guaranteed turnaround.
2. **P0** Prove the authorized existing database, `workspace_leads` insert and admin read/RLS using synthetic records.
3. **P0** Validate exact real office addresses, prices and products; suppress unverified items until approved.
4. **P0** Back up and test-restore the original MochaHost web assets, database, files and old order/customer responsibilities.
5. **P0** Verify actual HTTPS Coolify preview, health, auth, lead forms, direct route refresh, logs, resource limits and rollback.
6. **P0** Explicitly approve no-mail DNS strategy (apex-targeted MX cannot follow web A), archive DNS zone and perform controlled cutover.
7. **P1** Coordinate distinct TAKATAK/Auth, QMAPS and FLEXS integration PRs only after contracts/tenant permissions are approved.
8. **P2** Optional automation, AI and premium entitlements after the foundational system is proven.

## Operational guardrails

Continue on the existing PR and branch, update `WORKLOG.md`, run relevant tests and review CI. No unrequested Supabase project creation, database mutations, shared secrets in GitHub, live DNS changes, cross-tenant access or changes to `takatak-v1` production. Every live claim must be backed by actual test results.

Main release checklist: https://github.com/takatakca/co-work.ca-montreal-launch/issues/3
