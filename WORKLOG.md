# Work log

Newest first, one line per piece of work. Rule: `AGENTS.md` › Work log rule.
Format: `YYYY-MM-DD | agent | branch → PR | status | what | next step`

- 2026-10-11 | ChatGPT (infrastructure) | ops/coolify-co-work-pilot-20261011 → PR #1 | blocked: Coolify SSH auth | CI passed; Coolify git ls-remote failed publickey before build | operator register dedicated read-only GitHub deploy key or repair installed GitHub App source, then retry preview

- 2026-10-11 | ChatGPT (infrastructure) | ops/coolify-co-work-pilot-20261011 → PR #1 | done | Documented static+API Coolify pilot, access and no-cutover safeguards; added env ignore patterns | review PR; audit already-tracked .env; verify Coolify/DNS before deployments

- 2026-10-08 | claude (owner setup) | default branch | done | Added the work log rule, this log and the stop reminder | every agent follows AGENTS.md › Work log rule
