import { after, describe, it } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const SCRIPT = join(dirname(fileURLToPath(import.meta.url)), "habit-check.mjs");
const root = mkdtempSync(join(tmpdir(), "recanica-habit-test-"));
after(() => rmSync(root, { recursive: true, force: true }));

const run = (files) => {
  const dir = mkdtempSync(join(root, "c-"));
  for (const [n, c] of Object.entries(files)) writeFileSync(join(dir, n), c);
  return JSON.parse(execFileSync(process.execPath, [SCRIPT, dir, "--json"], { encoding: "utf8" })).warns.map((w) => w.rule);
};
const html = (css) => `<!DOCTYPE html><html><head><style>${css}</style></head><body><h1>T</h1></body></html>`;

describe("habit-check.mjs", () => {
  it("warns on a pale warm ground and a serif headline, never fails", () => {
    assert.deepEqual(run({ "a.html": html("body{background:#f4f1e4} h1{font-family:'Fraunces',serif}") }).sort(), ["habit-serif-headline", "habit-warm-ground"]);
  });
  it("leaves neutral grounds and sans headlines alone", () => {
    assert.deepEqual(run({ "a.html": html("body{background:#ffffff} section{background:#eef1f7} h1{font-family:Inter,sans-serif}") }), []);
  });
  it("accepts a habit that DESIGN.md names, and follows a CSS variable", () => {
    const css = ":root{--display:Georgia,serif;--paper:#f4f1e4} body{background:var(--paper)} h1{font-family:var(--display)}";
    assert.equal(run({ "a.html": html(css) }).length, 2);
    assert.deepEqual(run({ "a.html": html(css), "DESIGN.md": "- Habits: warm ground (client palette); serif headlines (3 of 8 references)\n" }), []);
    assert.deepEqual(run({ "a.html": "<!-- recanica-allow: habit (brand book) -->" + html(css) }), []);
  });
});
