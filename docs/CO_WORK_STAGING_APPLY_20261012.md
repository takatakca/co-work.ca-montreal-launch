# CO-WORK — Staging schema application and verification (2026-10-12)

## Applied to EXISTING TAKATAK STAGING

- **Supabase project:** TAKATAK STAGING (`utuvzrqvivqyziibobvu`) — pre-existing project, no new paid project or branch.
- **Migration name:** `cowork_tenant_scoped_schema_staging_20261012`.
- **Exact source:** `docs/sql/CO_WORK_TAKATAK_V1_SCHEMA_PROPOSAL.sql` at branch revision `465a75e7` (same SQL last changed by commit `259c7f4a`).
- **Migration outcome:** Supabase `apply_migration` returned `success: true`.
- **Read-only post-migration metadata verification:** four `cowork` tables, nine RLS policies, no `cowork.tenants`, `cowork.staff_memberships`, `cowork.workspace_leads` or `cowork.api_principal_tenants` rows. `anon` has no `cowork` schema access nor `workspace_leads` SELECT permission; `cowork_api` has no direct SELECT on owner-controlled principal-to-tenant mapping.
- No new client/brand/tenant identity or synthetic lead was inserted into this shared staging database.
- All three GitHub CI jobs (web, API container, disposable PostgreSQL/real HTTP integration) passed for revision `465a75e7`: https://github.com/takatakca/co-work.ca-montreal-launch/actions/runs/38191715092 .

## Important boundaries

This stage confirms **DDL compatibility and initial access grants on an existing Supabase project**, NOT full authorization or operational customer requests:

1. No login `cowork_app_*` has been provisioned in staging or production.
2. No approved CO-WORK client ID, tenant record or TAKATAK Auth user memberships were seeded.
3. No shared production database changes were made; **TAKATAK User Official Dashboard V1 (`pcjfahhlozsseqqevimi`) remains unchanged**.
4. No Coolify API deployment, HTTPS, old user Auth migration or live customer form submission has been proven.
5. The historical CO-WORK frontend still points to a different Supabase Auth project. Switching auth without a migration would break users.
6. Original MochaHost CO-WORK site, related files and any DB still require an off-server verified backup.
7. Physical office addresses, photographs, prices, ratings and inventory still require business verification. `VITE_COWORK_INVENTORY_VERIFIED` is **false** by default.
8. Backup screenshot for V1 proves snapshots exist but not a tested restore of DB or Storage contents.

**Next database sequence:** verify recoverable production backup; identify and approve real master CO-WORK client and Auth user mapping; review restricted database login+owner-bound `cowork.api_principal_tenants` mapping; complete staff E2E against STAGING with explicit test identities; schedule separately approved V1 production migration. Do not create duplicate master identities or insert made-up client UUIDs.

**Security detail:** CO-WORK RLS binds `session_user` through the owner-only `cowork.api_principal_tenants` table in addition to the transaction-local `app.cowork_tenant_id` setting. A compromised API login cannot reach tenant B merely by forging that setting. Disposable CI tests attempt cross-tenant read and write with a restricted login.

See [release issue #3](https://github.com/takatakca/co-work.ca-montreal-launch/issues/3) and [backend issue #5](https://github.com/takatakca/co-work.ca-montreal-launch/issues/5).
