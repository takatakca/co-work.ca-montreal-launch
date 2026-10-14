# CO-WORK.CA — Persistent development queue

Queue reviewed 2026-10-14. Never fabricate accounts, physical inventory, online bookings, payments or production data to close tasks. Mark tasks done only with evidence.

| Priority | Status | Task / acceptance criteria | Evidence or blocker |
|---|---|---|---|
| P0 | code done / live check pending | Reliable deployment attestation: build `/__release.json`, compare its digest with tested source on all HTTPS hostnames; differentiate skipped workflow from deployed release. | Main pipeline and Coolify deploy must run with required exact-SHA CI. |
| P0 | done | Add five canonical handoff/status/decisions/release files, update `AGENTS.md` to require them, track current SHA/steps. | All five files created; session handoff and worklog updated. |
| P0 | blocked external | Independently restorable old MochaHost CO-WORK kitchen/restaurant backup and secure storage. | Issue #3; owner/operator only. |
| P0 | blocked external | Verify real cowork locations, operator rights, photos, prices, availability, contact policy, legal content. | Issue #3; no guessed claims. |
| P0 | blocked external | Verify authoritative mail/MX route, original DNS inventory and rollback; later approve specific web cutover. | Issue #3; do not touch DNS prematurely. |
| P1 | blocked external | Confirm old CO-WORK users/leads/Auth, owner-controlled Supabase provider migration and allowed redirects, staff entitlements. | Issue #4; must not merge identities by email alone. |
| P1 | blocked external | Register canonical CO-WORK tenant in existing TAKATAK control plane, restore-tested master V1 backup and separately approved additive schema/limited login. | Issue #5; staging schema alone insufficient. |
| P1 | ready after P1 prerequisites | HTTPS isolated Fastify API and integration E2E: saved lead once, duplicate idempotency, conflict 409, consent 422, unauthorized/cross-tenant reads denied, admin status transitions. | Use actual operator-approved staging/test identities first. |
| P1 | blocked external | Enable production forms and native Google/OTP only after successful E2E and owner approvals; no false success. | Leads additionally require `VITE_COWORK_INVENTORY_VERIFIED=true`; Auth flags and lead API independently gated. |
| P2 | future scope | Real operator-provisioned inventory, availability, booking/payments and notifications with authoritative backend. | No product facts or payment provider authorization yet. |
| P2 | ongoing | Accessibility, bilingual copy, mobile responsive QA, SEO review, release monitoring. | Verify on real site after deployed commit attestation. |

## Execution cycle
1. Read `AGENTS.md`, `WORKLOG.md`, `docs/AGENT_HANDOFF.md` and current GitHub issues/CI.
2. Pick highest-priority executable task that does not conflict with an active agent.
3. Implement, run focused tests, commit to `main` when permitted, inspect GitHub CI, then verify only those deploy steps actually executed.
4. Update `docs/AGENT_HANDOFF.md`, `docs/PROJECT_STATUS.md` and the single claimed work-log line. Never leave status `active` after the session ends.

## Source and release references
- Open release gate: https://github.com/takatakca/co-work.ca-montreal-launch/issues/3
- Auth/vendor migration: https://github.com/takatakca/co-work.ca-montreal-launch/issues/4
- Restricted TAKATAK tenant API: https://github.com/takatakca/co-work.ca-montreal-launch/issues/5
- Domain packet: `docs/CO_WORK_PRODUCTION_CUTOVER_20261012.md`
- Backups: `docs/CO_WORK_BACKUP_EVIDENCE.md`
