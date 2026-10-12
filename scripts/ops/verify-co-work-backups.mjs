#!/usr/bin/env node
/**
 * CO-WORK pre-cutover local-only backup evidence preflight (Node >= 20).
 * No customer data is transmitted or uploaded. A successful inspection does
 * NOT establish restore success: the isolated restore must be logged separately.
 *
 * Usage:
 * node scripts/ops/verify-co-work-backups.mjs --webroot /secure/site.tar.gz --database /secure/db.sql.gz [--account /secure/cpanel.tar.gz]
 * Output goes to ~/co-work-private-backup-evidence (never to Git by default).
 */
import { createReadStream } from 'node:fs';
import { mkdir, stat, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { pipeline } from 'node:stream/promises';
import { Writable } from 'node:stream';
import { createGunzip } from 'node:zlib';
import { spawn } from 'node:child_process';
import os from 'node:os';
import path from 'node:path';

const EXIT_FAIL = 1;
const supported = ['.tar.gz', '.tgz', '.tar', '.zip', '.sql.gz', '.sql'];
const inputs = { webroot: null, database: null, account: null };
const args = process.argv.slice(2);
for (let i = 0; i < args.length; i += 2) {
  const key = args[i];
  if (!['--webroot', '--database', '--account'].includes(key) || !args[i + 1]) {
    console.error('Expected --webroot <archive> --database <dump> [--account <archive>]. No backups are uploaded.');
    process.exit(EXIT_FAIL);
  }
  inputs[key.slice(2)] = args[i + 1];
}
if (!inputs.webroot || !inputs.database) {
  console.error('Both a website file archive and an independent database export are required.');
  process.exit(EXIT_FAIL);
}

function format(file) {
  const s = file.toLowerCase();
  return supported.find(ext => s.endsWith(ext)) ?? null;
}
function streamDiscard() {
  return new Writable({ write(_chunk, _enc, done) { done(); } });
}
async function verifyGzip(file) {
  await pipeline(createReadStream(file), createGunzip(), streamDiscard());
}
async function runQuiet(command, argv) {
  return await new Promise((resolve, reject) => {
    const child = spawn(command, argv, { stdio: ['ignore', 'ignore', 'ignore'], windowsHide: true });
    child.on('error', reject);
    child.on('exit', (code) => code === 0 ? resolve() : reject(Error('Archive integrity test failed')));
  });
}
async function validateArchive(file, ext) {
  if (ext === '.sql') return 'SQL_FILE_NONEMPTY_NOT_RESTORED';
  if (ext === '.sql.gz') {
    await verifyGzip(file);
    return 'GZIP_STREAM_VALID_NOT_RESTORED';
  }
  if (ext === '.tar.gz' || ext === '.tgz') {
    await verifyGzip(file);
    await runQuiet('tar', ['-tzf', file]);
    return 'GZIP_AND_TAR_LIST_VALID_NOT_RESTORED';
  }
  if (ext === '.tar') {
    await runQuiet('tar', ['-tf', file]);
    return 'TAR_LIST_VALID_NOT_RESTORED';
  }
  if (ext === '.zip') {
    try {
      await runQuiet('unzip', ['-tqq', file]);
    } catch (error) {
      // Only fall back when unzip is unavailable: never mask a corrupt ZIP.
      if (error.code !== 'ENOENT') throw error;
      // Windows ships bsdtar even when unzip is not installed.
      await runQuiet('tar', ['-tf', file]);
    }
    return 'ZIP_ARCHIVE_READABLE_NOT_RESTORED';
  }
  throw Error('Unsupported backup format');
}
async function fingerprint(file, purpose) {
  const metadata = await stat(file);
  if (!metadata.isFile() || metadata.size < 16) throw Error('Backup absent, empty or implausibly small');
  const ext = format(file);
  if (!ext) throw Error('Unsupported backup format');
  // A compressed website archive is not evidence of an independent DB export.
  if (purpose === 'database' && ext !== '.sql' && ext !== '.sql.gz') {
    throw Error('The database artifact must be .sql or .sql.gz (independent SQL export).');
  }
  if (purpose !== 'database' && (ext === '.sql' || ext === '.sql.gz')) throw Error('Website/account source must be a file archive.');
  const hasher = createHash('sha256');
  for await (const chunk of createReadStream(file)) hasher.update(chunk);
  const integrity = await validateArchive(file, ext);
  return { purpose, format: ext, bytes: metadata.size, sha256: hasher.digest('hex'), integrity };
}

try {
  const evidence = [];
  for (const role of ['webroot', 'database', 'account']) {
    if (inputs[role]) evidence.push(await fingerprint(inputs[role], role));
  }
  const report = {
    version: 1,
    domain: 'co-work.ca',
    generatedAt: new Date().toISOString(),
    status: 'LOCAL_PREFLIGHT_ONLY_RESTORE_NOT_VERIFIED',
    evidence,
    stillRequired: [
      'Restore webroot and independent SQL into isolated NONPUBLIC environment.',
      'Verify recovered site/media, correct database tables, critical customer/order records and application behavior.',
      'Record restore location privately, tester, timestamp, screenshots and successful verification.',
      'Verify CO-WORK Supabase Auth, file storage and external payment/order sources separately.',
    ],
    guarantee: 'Hash/integrity checks are not a restorable-backup or production release approval.',
  };
  const dir = path.join(os.homedir(), 'co-work-private-backup-evidence');
  await mkdir(dir, { recursive: true, mode: 0o700 });
  const out = path.join(dir, 'preflight-' + new Date().toISOString().replace(/[:.]/g, '-') + '.json');
  await writeFile(out, JSON.stringify(report, null, 2) + '\n', { mode: 0o600, flag: 'wx' });
  console.log('Local archive preflight passed. Isolated restoration still REQUIRED.');
  console.log('Private report saved: ' + out);
  console.log('Do not upload the archives, database dump, or private report to GitHub.');
} catch (error) {
  // No paths/customer data in error output.
  console.error('Backup preflight FAILED: ' + (error.message.includes('ENOENT') ? 'Input file or required archive tool unavailable.' : error.message));
  process.exit(EXIT_FAIL);
}
