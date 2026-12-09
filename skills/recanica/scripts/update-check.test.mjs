import { after, describe, it } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { command, compare, versionOf } from "./update-check.mjs";

const SCRIPT = join(dirname(fileURLToPath(import.meta.url)), "update-check.mjs");
const root = mkdtempSync(join(tmpdir(), "recanica-update-"));
after(() => rmSync(root, { recursive: true, force: true }));
const skill = (v) => `---\nname: recanica\nmetadata:\n  version: ${v}\n---\n# Recanica\n`;
const run = (latest) => {
  const f = join(root, "latest.md");
  writeFileSync(f, latest);
  return JSON.parse(execFileSync(process.execPath, [SCRIPT, "--json", "--latest", f], { encoding: "utf8" }));
};
const mine = versionOf(readFileSync(join(dirname(SCRIPT), "..", "SKILL.md"), "utf8"));

describe("update-check.mjs", () => {
  it("reads and compares version numbers", () => {
    assert.equal(versionOf(skill("3.4.0")), "3.4.0");
    assert.equal(versionOf("---\nname: x\n---\nversion: 9.9.9"), null);
    assert.equal(compare("3.4.0", "3.10.0"), -1);
    assert.equal(compare("3.4.0", "3.4.0"), 0);
  });

  it("this copy has a version number", () => assert.match(mine, /^\d+\.\d+\.\d+$/));

  it("offers the update only when the published version is newer, and never installs", () => {
    const r = run(skill("99.0.0"));
    assert.equal(r.status, "update");
    assert.match(r.command, /^npx skills add booyen\/recanica -y/);
    assert.equal(run(skill(mine)).status, "current");
    assert.equal(run(skill("0.0.1")).status, "current");
  });

  it("carries on quietly when it cannot check", () => {
    const out = execFileSync(process.execPath, [SCRIPT, "--latest", join(root, "missing.md")], { encoding: "utf8" });
    assert.match(out, /^SKIP/);
  });

  it("keeps a global install global", () => {
    assert.match(command(join(homedir(), ".agents", "skills", "recanica")), / -g$/);
    assert.doesNotMatch(command("/work/app/.claude/skills/recanica"), / -g$/);
  });
});
