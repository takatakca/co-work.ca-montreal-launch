#!/usr/bin/env node
/**
 * Safeguard the production-shaped CI PostgreSQL startup gate.
 * The postgres Docker entrypoint runs a TEMPORARY Unix-socket server during
 * initialization, stops it, then starts the final TCP server. Waiting on
 * socket psql incorrectly accepts that temporary process.
 * No network access, database, secrets, customer data or external sends.
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const workflow = readFileSync(
  new URL('../../.github/workflows/cowork-preview-verify.yml', import.meta.url),
  'utf8',
);

test('disposable PostgreSQL readiness and all fixtures require the FINAL TCP server', () => {
  const start = workflow.indexOf('- name: Start disposable PostgreSQL 17 and verify SQL RLS');
  const end = workflow.indexOf('- uses: actions/setup-node@v4', start);
  assert.ok(start > 0 && end > start, 'isolated Postgres job exists');
  const step = workflow.slice(start, end);
  assert.match(step, /docker run -d --name cowork-schema-ci/);
  assert.match(step, /-p 127\.0\.0\.1:15432:5432/);
  assert.match(step, /POSTGRES_DB=cowork_ci/);
  assert.equal((step.match(/psql -h 127\.0\.0\.1/g) || []).length, 8,
    'two readiness checks and six SQL fixture checks must use TCP');
  assert.equal((step.match(/docker exec (-i )?-e PGPASSWORD=cowork-local-only/g) || []).length, 8);
  assert.doesNotMatch(step, /docker exec (?:-i )?cowork-schema-ci psql/,
    'do not accept temporary Unix-socket bootstrap as test DB readiness');
});

test('RLS and real Fastify ingress still run against the isolated CI-only database', () => {
  for (const fixture of [
    'scripts/sql/cowork-fixture.sql',
    'docs/sql/CO_WORK_TAKATAK_V1_SCHEMA_PROPOSAL.sql',
    'scripts/sql/cowork-isolation-tests.sql',
    'scripts/sql/cowork-ci-api-login.sql',
    'docs/sql/CO_WORK_SMTP_OUTBOX_PROPOSAL.sql',
    'scripts/sql/cowork-outbox-tests.sql',
  ]) assert.ok(workflow.includes(fixture), fixture);
  assert.match(workflow, /127\.0\.0\.1:15432\/cowork_ci/);
  assert.match(workflow, /npx tsx --test test\/cowork\.integration\.test\.ts/);
});
