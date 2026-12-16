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
    const data = JSON.parse(valRes.stdout);
    // The untouched scaffold must fail until the audience is inferred.
    assert.deepEqual(data.fails.map((f) => f.rule), ["missing-audience"]);
    const filled = readFileSync(file, "utf8")
      .replace(/^(- Audience:).*$/m, "$1 parents of children 6–12 choosing a class")
      .replace(/^(- Decision:).*$/m, "$1 enrol or not, RM180 a month")
      .replace(/^(- Questions:).*$/m, "$1 right level?; cost?; who teaches?")
      .replace(/^(- Evidence:).*$/m, "$1 prices in RM; class list by age")
      .replace(/\[[^\]]*\]/g, "filled")
      .replace(/Structure ID: .*/, "Structure ID: level → pick → book");
    writeFileSync(file, filled, "utf8");
    const ok = JSON.parse(runCheck([file, "--json"]).stdout);
    assert.deepEqual(ok.summary, { failCount: 0, warnCount: 0 });
  });

  it("fails when the audience is missing, has too few questions, or has no evidence", () => {
    const rest = "- Structure ID: a → b → c\n- DESIGN_VARIANCE: 6\n- VISUAL_DENSITY: 5\n- MOTION_INTENSITY: 4\n- WARMTH: 5\n";
    const rules = (head) => {
      const file = join(scratchRoot, "aud.md");
      writeFileSync(file, head + rest, "utf8");
      return JSON.parse(runCheck([file, "--json"]).stdout).fails.map((f) => f.rule);
    };
    const aud = "- Audience: parents\n- Decision: enrol\n";
    assert.deepEqual(rules(""), ["missing-audience"]);
    assert.deepEqual(rules(aud + "- Questions: cost?; level?\n- Evidence: prices; ages\n"), ["audience-few-questions"]);
    assert.deepEqual(rules(aud + "- Questions: cost?; level?; teacher?\n- Evidence: guess\n"), ["audience-no-evidence"]);
    assert.deepEqual(rules(aud + "- Questions: cost?; level?; teacher?\n- Evidence: prices; ages\n"), []);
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
    const dials = "- Audience: parents\n- Decision: enrol\n- Questions: cost?; level?; teacher?\n- Evidence: prices; ages\n- Goal: trial booking\n- Facts: FACTS.md\n- Voice: plain\n- Scale: 16 · 24 · 40; 400 / 700\n- Structure ID: part → pick it → price\n- DESIGN_VARIANCE: 6\n- VISUAL_DENSITY: 5\n- MOTION_INTENSITY: 4\n- WARMTH: 5\n";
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
    const base = "- Audience: parents\n- Decision: enrol\n- Questions: cost?; level?; teacher?\n- Evidence: prices; ages\n- Goal: trial booking\n- Facts: FACTS.md\n- Voice: plain\n- Scale: 16 · 24 · 40; 400 / 700\n- Structure ID: part → pick it → price\n- DESIGN_VARIANCE: 6\n- VISUAL_DENSITY: 5\n- MOTION_INTENSITY: 4\n- WARMTH: 5\n## Learned\n";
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

  it("warns, never fails, when goal, facts or voice are missing, and lets them be skipped with a reason", () => {
    const base = "- Audience: parents\n- Decision: enrol\n- Questions: cost?; level?; teacher?\n- Evidence: prices; ages\n- Structure ID: a → b → c\n- DESIGN_VARIANCE: 6\n- VISUAL_DENSITY: 5\n- MOTION_INTENSITY: 4\n- WARMTH: 5\n";
    const run = (extra) => {
      const file = join(scratchRoot, "copy.md");
      writeFileSync(file, base + extra, "utf8");
      return JSON.parse(runCheck([file, "--json"]).stdout);
    };
    const bare = run("");
    assert.equal(bare.summary.failCount, 0);
    assert.deepEqual(bare.warns.map((w) => w.rule).sort(), ["missing-facts", "missing-goal", "missing-scale", "missing-voice"]);
    assert.deepEqual(run("- Goal: none (internal tool)\n- Facts: none (tweak)\n- Voice: none (tweak)\n- Scale: none (tweak)\n").summary, { failCount: 0, warnCount: 0 });
  });

  it("warns when a BRAND.md sits beside DESIGN.md without a Brand line", () => {
    const dir = mkdtempSync(join(scratchRoot, "brand-"));
    const body = "- Audience: parents\n- Decision: enrol\n- Questions: a?; b?; c?\n- Evidence: x; y\n- Goal: form\n- Facts: FACTS.md\n- Voice: plain\n- Scale: 16 · 24 · 40; 400 / 700\n- Structure ID: a → b → c\n- DESIGN_VARIANCE: 6\n- VISUAL_DENSITY: 5\n- MOTION_INTENSITY: 4\n- WARMTH: 5\n";
    writeFileSync(join(dir, "DESIGN.md"), body, "utf8");
    writeFileSync(join(dir, "BRAND.md"), "- logo: logo.svg\n", "utf8");
    assert.deepEqual(JSON.parse(runCheck([join(dir, "DESIGN.md"), "--json"]).stdout).warns.map((w) => w.rule), ["missing-brand-id"]);
    writeFileSync(join(dir, "DESIGN.md"), body + "- Brand: dk (BRAND.md)\n", "utf8");
    assert.deepEqual(JSON.parse(runCheck([join(dir, "DESIGN.md"), "--json"]).stdout).summary, { failCount: 0, warnCount: 0 });
  });
});
