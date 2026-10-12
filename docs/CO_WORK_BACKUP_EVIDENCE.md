# CO-WORK.CA — original website recovery evidence (local-only)

**Owner decision B (2026-10-11):** replace the former commercial-kitchen website with the office coworking product at co-work.ca, **but never retire or overwrite the original before a tested, independent recovery copy exists.**

## What is known

- TAKATAK V1 scheduled **Supabase database** backups were shown in the owner's screenshot. They are **not** a MochaHost/cPanel backup of the original co-work.ca files and customer/order system. The screenshot did not prove any restore.
- The historical CO-WORK webroot, independent database, restaurant/customer records, media and third-party integrations are not available to the connected repository and Supabase tools. The new Supabase staging schema cannot restore them.
- **Do not** put any backup, SQL dump, source secrets, private output report, or customer data into GitHub, Actions artifacts, AI chat, or public Coolify preview.

## Obtain the original source copies (authorized cPanel operator)

1. In the **existing** MochaHost/cPanel account identify the actual document root, framework, configured database(s), other dependent applications, and any external POS/order/lead service. Do not assume WordPress or that the site is database-free.
2. Use Backup Wizard/Backup to create a full cPanel-account backup where available. Store it encrypted **off-server**.
3. Independently export the **co-work.ca webroot and hidden files** (ZIP, TAR or TAR.GZ) and every associated database's **complete SQL** export (.sql or .sql.gz). Preserve media, rewrite rules, server config, cron and redirects. If several databases exist, archive/evaluate each SQL export separately and record which one serves which component.
4. Confirm exported assets are actually downloaded off-server and not just shown as completed in cPanel.
5. Retain the original hosting and data unchanged.

## Run the local preflight (on an authorized Windows or Linux workstation)

Requires **Node.js 20+**, and a system tar utility. ZIP validation uses unzip when available or the system tar reader. Example in PowerShell after cloning the **existing migration branch**:

~~~powershell
git clone --branch ops/coolify-co-work-pilot-20261011 https://github.com/takatakca/co-work.ca-montreal-launch.git E:\Installation\co-work-recovery-check
cd E:\Installation\co-work-recovery-check
node scripts/ops/verify-co-work-backups.mjs --webroot "E:\SecureBackups\co-work-webroot.tar.gz" --database "E:\SecureBackups\co-work-db.sql.gz" --account "E:\SecureBackups\full-cpanel.tar.gz"
~~~

The account archive is **optional** at the command level; the independent webroot and SQL dumps are mandatory. Substitute actual private local paths. If an archive contains multiple websites, do not expose the archive or the report; handle and encrypt it as account-level confidential material.

The script reads local backups, computes SHA-256 for each, checks format/stream readability and creates a report in the user's home folder under co-work-private-backup-evidence. It does **not** send data to a server or write into Git. ZIP/TAR listing is not a full extraction test; a plain SQL file is not syntax/restore verified; gzip integrity does not establish correct table coverage.

To check the helper using **synthetic fixtures only**, CI runs node scripts/verify-backup-preflight.mjs. This does **not** verify any real backup.

## Restore test (mandatory, still a release blocker)

- In a nonpublic, isolated environment separate from production, restore the webroot, database and uploads. Test the historical homepage, essential paths, media, user/customer and ordering records, and related business services. Do not email or charge actual customers.
- Confirm expected table counts or protected record counts against the original using approved read-only operator methods; never publish or paste the data.
- Record *privately* the source asset identifiers, restored environment, SHA-256 checksums, tester, UTC timestamps, test outcomes, and the rollback procedure.
- If database credentials or Auth tokens were ever committed to Git, rotate separately in their actual provider and update the deployment secret store. Do not expose the old .env contents.
- Run an independent backup/recovery check for **TAKATAK V1 production** before any schema or account migration. Supabase scheduled physical backups alone are not a successful recovery test, and Storage file bytes need separate consideration.

## Release acceptance

Only mark **Original site backup + restoration** DONE when an authorized operator has verified an offsite independent file/database archive **and** successful isolated recovery. The GitHub CI result, Supabase staging schema, Coolify Running screenshot, local backup hash report or public-site HTTP audit alone **must not** unlock the live DNS cutover.

Track verified evidence (without actual secrets or customer data) in [release gate issue #3](https://github.com/takatakca/co-work.ca-montreal-launch/issues/3); keep PR #1 unmerged until all other production gates are also complete. No CO-WORK domain email mailbox/forwarder is requested.
