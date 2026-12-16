import { after, describe, it } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { findBrowser } from "./mockup-export.mjs";
import { LAYERS, RULES, classify } from "./qc-rules.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const root = mkdtempSync(join(tmpdir(), "recanica-qc-test-"));
after(() => rmSync(root, { recursive: true, force: true }));
const sh = (script, args) => {
  try { return { code: 0, out: execFileSync(process.execPath, [join(HERE, script), ...args], { encoding: "utf8" }) }; }
  catch (e) { return { code: e.status, out: (e.stdout ?? "") + (e.stderr ?? "") }; }
};
const LOGO = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='100'%3E%3Crect width='200' height='100' fill='red'/%3E%3C/svg%3E";
const page = (body) => `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Chess classes</title><style>body{margin:0;font:16px/1.4 sans-serif}</style></head><body>${body}</body></html>`;
const project = (withDesign = true) => {
  const d = mkdtempSync(join(root, "p-"));
  writeFileSync(join(d, "a.html"), page(`<header style="padding:8px"><img class="logo" src="${LOGO}" style="height:40px;width:auto" alt="Logo"></header><main><h1 style="margin:16px;color:#111;font-size:40px">Chess classes for ages 6–12</h1><p style="margin:16px;color:#222">Weekly classes in Bangi.</p></main>`));
  if (withDesign) {
    const f = join(d, "DESIGN.md");
    sh("design-check.mjs", ["--init", f]);
    writeFileSync(f, readFileSync(f, "utf8")
      .replace(/^(- Audience:).*$/m, "$1 parents of children 6–12 choosing a class")
      .replace(/^(- Decision:).*$/m, "$1 enrol or not, RM180 a month")
      .replace(/^(- Questions:).*$/m, "$1 right level?; cost?; who teaches?")
      .replace(/^(- Evidence:).*$/m, "$1 prices in RM; class list by age")
      .replace(/\[[^\]]*\]/g, "filled")
      .replace(/Structure ID: .*/, "Structure ID: level → pick → book"));
  }
  return d;
};

describe("qc-rules.mjs", () => {
  it("gives every rule one layer, and FAIL always means blocker", () => {
    for (const [rule, meta] of Object.entries(RULES)) {
      assert.ok(LAYERS.includes(meta.layer), rule);
      assert.equal(classify(rule, "FAIL", "audit").severity, "blocker");
      assert.equal(classify(rule, "FAIL", "visual-gate").layer, meta.layer, "same layer whichever script finds it");
    }
  });
  it("makes a warning major unless it is a known minor one, and falls back by script for unknown rules", () => {
    assert.equal(classify("buttons-compete", "WARN", "visual-gate").severity, "major");
    assert.equal(classify("seo-share", "WARN", "marketing-check").severity, "minor");
    assert.equal(classify("brand-new-rule", "WARN", "brand-check").layer, "brand");
    assert.equal(classify("habit-whatever", "WARN", "visual-gate").layer, "originality");
  });
  it("knows every rule the scripts can print", () => {
    const src = readdirSync(HERE).filter((f) => /^(audit|media-check|flow-check|design-check|fact-check|marketing-check|brand-check|habit-check|reason-check|visual-gate|qc)\.mjs$/.test(f)).map((f) => readFileSync(join(HERE, f), "utf8")).join("\n");
    const ids = new Set([...src.matchAll(/(?:rule: |add\(|push\()?"([a-z]+(?:-[a-z0-9]+)+)"/g)].map((m) => m[1]));
    const missing = Object.keys(RULES).filter((r) => !ids.has(r) && !/^(habit-default-font|habit-layout-animation|too-close|missing-scale|qc-major-unacknowledged|qc-no-report|section-no-job)$/.test(r));
    assert.deepEqual(missing, [], "registry entries no script prints");
  });
});

describe("qc.mjs", { skip: !findBrowser() && "no browser installed" }, () => {
  it("runs every step, merges one evidence file, and verify needs majors fixed or acknowledged", () => {
    const d = project();
    const r = sh("qc.mjs", [d]);
    assert.equal(r.code, 0, r.out);
    assert.match(r.out, /layer\s+blocker\s+major\s+minor/);
    const evPath = join(d, "qc", "qc-evidence.json");
    const ev = JSON.parse(readFileSync(evPath, "utf8"));
    for (const t of ["design-check", "audit", "media-check", "flow-check", "fact-check", "marketing-check", "brand-check", "visual-gate"]) assert.ok(ev.report.ran.includes(t), t);
    const early = sh("qc.mjs", [d, "--verify"]);
    assert.equal(early.code, 1, "critique and rubric still missing");
    assert.match(early.out, /QUALITY\s+FAIL/, "a clean-of-defects page still fails without the quality review");
    ev.critique.items = [1, 2, 3].map((n) => ({ weakness: `Weakness number ${n} noticed`, status: "justified", note: "left on purpose" }));
    const secs = ev.pages.flatMap((p) => p.sections);
    ev.rubric = secs.map((x) => ({ section: x.id, answers: 2, hierarchy: 2, fresh: 2, fit: 2, note: "ok" }));
    writeFileSync(evPath, JSON.stringify(ev));
    assert.match(sh("qc.mjs", [d, "--verify"]).out, /qc-score-uncited/, "a score needs its evidence");
    ev.rubric = ev.rubric.map((r) => ({ ...r, cite: "qc/a-375-sec1.png, h1 is 40px against 16px body" }));
    writeFileSync(evPath, JSON.stringify(ev));
    assert.match(sh("qc.mjs", [d, "--verify"]).out, /qc-second-pass-missing/, "the weakest sections are scored twice");
    ev.rubric2 = secs.map((x) => ({ section: x.id, answers: 0, hierarchy: 2, fresh: 2, fit: 2 }));
    writeFileSync(evPath, JSON.stringify(ev));
    assert.match(sh("qc.mjs", [d, "--verify"]).out, /qc-score-drift/, "two passes that differ by 2 are not accepted silently");
    ev.rubric2 = secs.map((x) => ({ section: x.id, answers: 0, hierarchy: 2, fresh: 2, fit: 2, reconciled: "Second pass is right: the opening line does not answer a question." }));
    writeFileSync(evPath, JSON.stringify(ev));
    const majors = ev.report.findings.filter((f) => f.severity === "major");
    const v = sh("qc.mjs", [d, "--verify"]);
    if (majors.length) {
      assert.equal(v.code, 1, v.out);
      assert.match(v.out, /qc-major-unacknowledged/);
      ev.acknowledged = majors.map((f) => ({ rule: f.rule, file: f.file, reason: "Reviewed by the person; kept on purpose for this mockup." }));
      writeFileSync(evPath, JSON.stringify(ev));
      const ok = sh("qc.mjs", [d, "--verify"]);
      assert.equal(ok.code, 0, ok.out);
      assert.match(ok.out, /ACKNOWLEDGED/);
    } else assert.equal(v.code, 0, v.out);
  });
  it("blocks without a DESIGN.md, and says which layer it belongs to", () => {
    const d = project(false);
    const r = sh("qc.mjs", [d]);
    assert.equal(r.code, 1);
    assert.match(r.out, /BLOCKER\s+defects\s+missing-design-md|BLOCKER .*missing-design-md/);
  });
});
