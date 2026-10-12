#!/usr/bin/env node
/** Only synthetic archives. This does not test actual website restoration. */
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, readFile, readdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { gzipSync } from 'node:zlib';

const root = await mkdtemp(join(tmpdir(), 'cowork-backup-preflight-ci-'));
const cli = new URL('./ops/verify-co-work-backups.mjs', import.meta.url).pathname;
function run(cmd, args, env = process.env) {
  return spawnSync(cmd, args, { encoding: 'utf-8', env, stdio: ['ignore', 'pipe', 'pipe'] });
}
try {
  const siteDir = join(root, 'site');
  await mkdir(siteDir);
  await writeFile(join(siteDir, 'index.html'), '<html><body>synthetic CI fixture, NOT customer data</body></html>');
  const tarball = join(root, 'site.tar.gz');
  const tarResult = run('tar', ['-czf', tarball, '-C', siteDir, '.']);
  assert.equal(tarResult.status, 0, 'tar fixture creation must succeed');
  const sql = join(root, 'test.sql.gz');
  await writeFile(sql, gzipSync('-- synthetic fixture only\nCREATE TABLE backup_test (id int);\n'));
  const env = { ...process.env, HOME: root, USERPROFILE: root };
  const good = run('node', [cli, '--webroot', tarball, '--database', sql], env);
  assert.equal(good.status, 0, 'valid local synthetic backup preflight must pass: ' + good.stderr);
  const evidenceDir = join(root, 'co-work-private-backup-evidence');
  const reports = await readdir(evidenceDir);
  assert.equal(reports.length, 1, 'one private report expected');
  const report = JSON.parse(await readFile(join(evidenceDir, reports[0]), 'utf-8'));
  assert.equal(report.status, 'LOCAL_PREFLIGHT_ONLY_RESTORE_NOT_VERIFIED');
  assert.deepEqual(report.evidence.map(x => x.purpose), ['webroot', 'database']);
  assert.match(report.evidence[0].sha256, /^[a-f0-9]{64}$/);
  assert.ok(!JSON.stringify(report).includes(siteDir), 'do not save local file paths');
  const damaged = join(root, 'damaged.sql.gz');
  const badBytes = gzipSync('-- synthetic fixture only\nCREATE TABLE backup_test (id int);\n');
  badBytes[badBytes.length - 1] ^= 0x01;
  await writeFile(damaged, badBytes);
  const bad = run('node', [cli, '--webroot', tarball, '--database', damaged], env);
  assert.notEqual(bad.status, 0, 'corrupt compressed SQL must fail');
  const reportsAfter = await readdir(evidenceDir);
  assert.equal(reportsAfter.length, 1, 'failed check must not create a success report');
  console.log('Synthetic CO-WORK local backup preflight: valid archive accepted, corrupted SQL rejected.');
} finally {
  await rm(root, { force: true, recursive: true });
}
