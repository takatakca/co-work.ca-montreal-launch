# CO-WORK privacy rights processing — implementation contract, not live
Existing privacy intake stores the selected right in the confidential request message. Only tenant admins may read or change status. No automatic deletion based on an unauthenticated form.

## Administrative operations
- Access: verify requester identity independently, bind a case to the verified subject and tenant, review third-party information, export only approved fields through a no-store authenticated response. Never use an email supplied in the public form as authorization.
- Rectification: record verified case and exact approved fields; validate values and apply scoped updates with an audit event. Preserve the original request idempotency contract.
- Deletion: review retention/legal holds and backups, approve the exact subject records, then execute a scoped transaction; retain only a minimal non-PII audit event. Do not delete shared TAKATAK identities or unrelated tenant records.
- Withdrawal: stop optional analytics immediately; process other consent withdrawal through the verified case.
- No broad DELETE or UPDATE grants to browser roles. Separate reviewed privileged workflow and restricted DB permissions required.

## Acceptance tests (pending implementation)
Unauthenticated 401; ordinary staff 403; cross-tenant case and subject 404; unverified identity denied; invalid fields rejected; legal hold blocks deletion; repeat operations idempotent; no-store export; audit contains no personal data; no shared identity mutation. Test with synthetic records only.
Production changes require backup/restore proof and approved migration window (#14).
