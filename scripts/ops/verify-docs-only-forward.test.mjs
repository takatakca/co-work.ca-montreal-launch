import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync, execFileSync } from "node:child_process";
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const guard = fileURLToPath(new URL("./verify-docs-only-forward.sh", import.meta.url));
function fixture(fn) {
  const dir = mkdtempSync(join(tmpdir(), "cowork-docs-forward-"));
  const git = (...args) => execFileSync("git", args, { cwd: dir, encoding: "utf8" }).trim();
  const update = (path, content) => {
    const destination = join(dir, path);
    mkdirSync(dirname(destination), { recursive: true });
    writeFileSync(destination, content);
    git("add", "-A"); git("commit", "-qm", "synthetic file update");
    return git("rev-parse", "HEAD");
  };
  const verify = (source, head) => spawnSync("bash", [guard, source, head], { cwd: dir, encoding: "utf8" });
  try {
    git("init", "-q");git("config", "user.email", "ci@example.invalid");
    git("config", "user.name", "CI Fixture");
    const baseline = update("src/index.tsx", "export const safe = true;\n");
    fn({dir,git,update,verify,baseline});
  } finally { rmSync(dir, { recursive: true, force: true }); }
}

test("exact approved SHA and later direct docs Markdown/WORKLOG updates pass", () => fixture(({baseline,update,verify}) => {
  assert.equal(verify(baseline,baseline).status,0);
  const a=update("docs/AGENT_HANDOFF.md","documented\n");
  assert.equal(verify(baseline,a).status,0);
  const b=update("WORKLOG.md","status done\n");
  assert.equal(verify(baseline,b).status,0);
}));

test("code, workflows, SQL and nested path changes require new full source CI", () => fixture(({baseline,update,verify}) => {
  const a=update("docs/AGENT_HANDOFF.md","documented\n");
  assert.equal(verify(baseline,a).status,0);
  const b=update("src/index.tsx","export const changed = true;\n");
  assert.notEqual(verify(baseline,b).status,0);
  const c=update(".github/workflows/ci.yml","name: changed\n");
  assert.notEqual(verify(baseline,c).status,0);
  const d=update("docs/sql/schema.sql","CREATE TABLE fake (id int);\n");
  assert.notEqual(verify(baseline,d).status,0);
  const e=update("docs/subdir/not-a-canonical-note.md","nested\n");
  assert.notEqual(verify(baseline,e).status,0);
}));

test("ancestry validation rejects unrelated or backward commits", () => fixture(({baseline,update,verify,git}) => {
  const forward = update("docs/TASK_QUEUE.md", "new\n");
  assert.notEqual(verify(forward,baseline).status,0);
  git("checkout","-qb","independent",baseline);
  const unrelated = update("docs/DECISIONS.md", "another branch\n");
  assert.notEqual(verify(forward,unrelated).status,0);
}));

test("bad commit arguments fail closed", () => fixture(({baseline,verify}) => {
  assert.notEqual(verify("bad",baseline).status,0);
  assert.notEqual(verify(baseline,"bad").status,0);
}));
