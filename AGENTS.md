# Agent instructions

## Work log rule (every agent: Claude, Codex, Cursor, people)

Cheap to follow: read only what is listed here.

1. **Before you start:** read `docs/AGENT_HANDOFF.md`, `docs/PROJECT_STATUS.md`, `docs/TASK_QUEUE.md`, `docs/DEPLOYMENT.md`, `docs/DECISIONS.md`, the top of `WORKLOG.md` and open pull requests/issues. If a line for the same work is `active` or has an open PR, do not redo it: continue that branch or pick other work.
2. **Claim it:** add one line at the top of the log with status `active`.
3. **Before you stop:** update your line with the status (`done`, `PR #n`, `blocked: reason`) and the next step. Update all five canonical docs as applicable, especially `docs/AGENT_HANDOFF.md` with last pushed SHA, exact CI and deployment status, and next action. Commit and push. Never stop with unlogged work.
4. One line per piece of work, newest first. Details go in the PR, not the log.

Line format: `YYYY-MM-DD | agent | branch → PR | status | what | next step`

## Brand rule

Everything visual or written for TAKATAK follows `BRAND.md` (logo, colours, tagline, services). Electric blue on deep navy; never the old gold "TK" logo; green is for status only.

## Deployment truth rule

A successful GitHub Actions job with skipped Coolify deployment steps is **not** a deployed release. Verify the current tested *static source digest* against HTTPS `preview.co-work.ca/__release.json` with noncached same-host checks. The public apex and www hostnames must be audited separately and may only be required as release gates after original-site backup/restore, safe MX/DNS cutover and written owner approval. The version-2 release manifest has distinct source and public Vite build-configuration SHA-256 digests plus a fail-closed `previewSafe` declaration; it excludes docs and the separate API. A preview must match **both** digests and keep inventory/Auth/leads/API disabled; also verify Auth/DB/business release gates independently. Do not alter TAKATAK V1 production, co-work.ca DNS, mail routing, or original customer records without the documented recovery evidence and required authorization. Never put credentials, tokens or customer data in source/handoff files.
