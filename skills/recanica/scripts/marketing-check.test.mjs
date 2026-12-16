import { after, describe, it } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const root = mkdtempSync(join(tmpdir(), "recanica-marketing-test-"));
after(() => rmSync(root, { recursive: true, force: true }));
const run = (script, files, extra = []) => {
  const dir = mkdtempSync(join(root, "c-"));
  for (const [n, c] of Object.entries(files)) writeFileSync(join(dir, n), c);
  return JSON.parse(execFileSync(process.execPath, [join(HERE, script), dir, "--json", ...extra], { encoding: "utf8" })).warns;
};
const good = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Chess classes for children in Bangi</title><meta name="description" content="Weekly chess classes for children aged 6 to 12 in Bangi, with a free trial class."><meta property="og:title" content="Chess in Bangi"><meta property="og:image" content="/share.jpg"></head><body><h1>Chess for ages 6–12</h1><a class="btn primary" data-track="trial_click" href="/trial">Book a trial</a></body></html>`;

describe("marketing-check.mjs", () => {
  it("passes a page with the basics and warns on each missing one", () => {
    assert.deepEqual(run("marketing-check.mjs", { "a.html": good }), []);
    const rules = run("marketing-check.mjs", { "a.html": '<!DOCTYPE html><html><head></head><body><h1>A</h1><h1>B</h1><address>Jalan Setia 1</address><a class="btn primary" href="/x">Go</a></body></html>' }).map((w) => w.rule).sort();
    assert.deepEqual(rules, ["cta-untracked", "seo-description", "seo-h1", "seo-lang", "seo-local-data", "seo-share", "seo-title", "seo-viewport"]);
  });
  it("can be skipped with a stated reason and ignores fragments", () => {
    assert.deepEqual(run("marketing-check.mjs", { "a.html": "<!-- recanica-allow: seo (mockup) --><!-- recanica-allow: tracking (mockup) --><html><body><h1>A</h1><a class=\"cta\" href=\"/x\">Go</a></body></html>" }), []);
    assert.deepEqual(run("marketing-check.mjs", { "a.html": "<section><h1>A</h1></section>" }), []);
  });
});

describe("fact-check.mjs", () => {
  const page = "<html><body><p>RM180 per month. Call +60 11 0000 9001. 120 students. Starts 3 March.</p></body></html>";
  it("flags details no fact sheet contains, and placeholder contacts", () => {
    const w = run("fact-check.mjs", { "a.html": page });
    assert.deepEqual(w.map((x) => `${x.rule}:${x.detail}`).sort(), ["placeholder-contact:+60 11 0000 9001", "unsourced-detail:120 students", "unsourced-detail:3 March", "unsourced-detail:RM180 per month"]);
  });
  it("accepts details recorded in FACTS.md", () => {
    const w = run("fact-check.mjs", { "a.html": page, "FACTS.md": "- price: RM180 per month | given\n- intake: Starts 3 March | given\n- size: 120 students | site\n" });
    assert.deepEqual(w.map((x) => x.rule), ["placeholder-contact"]);
  });
});
