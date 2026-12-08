import { after, describe, it } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const DESIGN_CHECK = join(HERE, "design-check.mjs");
const scratchRoot = mkdtempSync(join(tmpdir(), "recanica-design-test-"));

after(() => {
  rmSync(scratchRoot, { recursive: true, force: true });
});

function runCheck(args) {
  let exitCode = 0;
  let stdout = "";
  let stderr = "";
  try {
    stdout = execFileSync(process.execPath, [DESIGN_CHECK, ...args], {
      encoding: "utf8",
    });
  } catch (err) {
    exitCode = err.status ?? 1;
    stdout = err.stdout ?? "";
    stderr = err.stderr ?? "";
  }
  return { exitCode, stdout, stderr };
}

describe("design-check.mjs", () => {
  it("scaffolds a valid <=30 line DESIGN.md with --init and passes validation", () => {
    const file = join(scratchRoot, "init.md");
    const initRes = runCheck(["--init", file]);
    assert.equal(initRes.exitCode, 0);
    const lines = readFileSync(file, "utf8").trimEnd().split("\n").length;
    assert.ok(lines <= 30, `Expected <= 30 lines, got ${lines}`);

    const valRes = runCheck([file, "--json"]);
    assert.equal(valRes.exitCode, 0);
    const data = JSON.parse(valRes.stdout);
    assert.equal(data.summary.failCount, 0);
    assert.equal(data.summary.warnCount, 0);
  });

  it("fails when DESIGN.md exceeds 30 lines", () => {
    const file = join(scratchRoot, "long.md");
    const content = [
      "- DESIGN_VARIANCE: 6",
      "- VISUAL_DENSITY: 5",
      "- MOTION_INTENSITY: 4",
      "- WARMTH: 5",
      ...Array.from({ length: 28 }, (_, i) => `- Note ${i + 1}`),
    ].join("\n");
    writeFileSync(file, content, "utf8");
    const res = runCheck([file, "--json"]);
    assert.equal(res.exitCode, 1);
    const data = JSON.parse(res.stdout);
    assert.ok(data.fails.some((f) => f.rule === "exceeds-line-cap"));
  });

  it("fails on invalid dials and placeholder text, warns on omitted dials", () => {
    const file = join(scratchRoot, "bad-dials.md");
    writeFileSync(
      file,
      `# DESIGN.md\n- DESIGN_VARIANCE: 11\n- VISUAL_DENSITY: high\n- Copy: TODO fill later\n`,
      "utf8"
    );
    const res = runCheck([file, "--json"]);
    assert.equal(res.exitCode, 1);
    const data = JSON.parse(res.stdout);
    const failRules = new Set(data.fails.map((f) => f.rule));
    assert.ok(failRules.has("invalid-dial"));
    assert.ok(failRules.has("placeholder-text"));
    assert.ok(data.warns.some((w) => w.rule === "missing-dial"));
    assert.ok(data.warns.some((w) => w.rule === "missing-structure-id"));
  });

  it("accepts a valid FIDELITY and fails on an unknown or empty one", () => {
    const dials = "- Structure ID: part → pick it → price\n- DESIGN_VARIANCE: 6\n- VISUAL_DENSITY: 5\n- MOTION_INTENSITY: 4\n- WARMTH: 5\n";
    const check = (value) => {
      const file = join(scratchRoot, "fidelity.md");
      writeFileSync(file, `${dials}- FIDELITY: ${value}\n`, "utf8");
      return JSON.parse(runCheck([file, "--json"]).stdout);
    };
    for (const ok of ["wireframe", "midfi", "hifi", "`wireframe`"]) {
      assert.deepEqual(check(ok).summary, { failCount: 0, warnCount: 0 }, ok);
    }
    for (const bad of ["ultra", ""]) {
      assert.ok(check(bad).fails.some((f) => f.rule === "invalid-fidelity"), bad);
    }
  });

  it("warns on Learned lines with no evidence, or too many of them", () => {
    const base = "- Structure ID: part → pick it → price\n- DESIGN_VARIANCE: 6\n- VISUAL_DENSITY: 5\n- MOTION_INTENSITY: 4\n- WARMTH: 5\n## Learned\n";
    const rules = (body) => {
      const file = join(scratchRoot, "learned.md");
      writeFileSync(file, base + body, "utf8");
      return JSON.parse(runCheck([file, "--json"]).stdout).warns.map((w) => w.rule);
    };
    const good = "- Learned: visitors missed the price | said: “where is the cost?” | next: unit pages\n";
    assert.deepEqual(rules(good.repeat(3)), []);
    for (const bad of ["photos lead", "photos lead, because the user asked", "photos lead | said: “” | next: home", "photos lead | said: “more photos”"]) {
      assert.deepEqual(rules(`- **Learned:** ${bad}\n`), ["learned-no-evidence"], bad);
    }
    assert.deepEqual(rules(good.repeat(5)), ["too-many-learned"]);
  });
});
