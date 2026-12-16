import { after, describe, it } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const AUDIT_SCRIPT = join(HERE, "audit.mjs");
const scratchRoot = mkdtempSync(join(tmpdir(), "recanica-audit-test-"));

after(() => {
  rmSync(scratchRoot, { recursive: true, force: true });
});

function runAudit(fixtureFiles, extraArgs = []) {
  const dir = mkdtempSync(join(scratchRoot, "case-"));
  for (const [relPath, content] of Object.entries(fixtureFiles)) {
    const full = join(dir, relPath);
    mkdirSync(dirname(full), { recursive: true });
    writeFileSync(full, content, "utf8");
  }
  let exitCode = 0;
  let stdout = "";
  try {
    stdout = execFileSync(process.execPath, [AUDIT_SCRIPT, dir, "--json", ...extraArgs], {
      encoding: "utf8",
    });
  } catch (err) {
    exitCode = err.status ?? 1;
    stdout = err.stdout ?? "";
  }
  return { exitCode, data: JSON.parse(stdout) };
}

describe("audit.mjs v3.1", () => {
  it("passes clean HTML and React SPA files without shell false positives", () => {
    const { exitCode, data } = runAudit({
      "App.tsx": `
        export default function App() {
          return <main><h1>Shell</h1><button type="button">Nav</button></main>;
        }
      `,
      "SettingsView.tsx": `
        export function SettingsView() {
          return (
            <section>
              <h1>Settings</h1>
              <h2>Inverter cap</h2>
              <label htmlFor="cap">Grid cap</label>
              <input id="cap" type="number" onChange={(e) => console.log(e.target.value)} />
            </section>
          );
        }
      `,
      "index.css": `
        .btn { transition: color 150ms ease; }
        .btn:focus-visible { outline: 2px solid #1d4d43; }
        @media (prefers-reduced-motion: reduce) { * { transition: none; } }
      `,
    });
    assert.equal(exitCode, 0);
    assert.equal(data.summary.failCount, 0);
    assert.equal(data.summary.warnCount, 0);
  });

  it("catches all FAIL rules including dev-state-switcher and unlabeled-input", () => {
    const { exitCode, data } = runAudit({
      "bad.tsx": `
        export function Bad() {
          return (
            <main>
              <span className="eyebrow">Alpha</span>
              <h1>01 / OVERVIEW</h1>
              <p>Seamless next-gen workflows engineered for the real way teams work.</p>
              <p>Lorem ipsum REQ-1.2 dolor sit amet</p>
              <button type="button">Preview Empty State</button>
              <div className="border-l-4">card</div>
              <a href="#">Broken</a>
              <img src="/a.png" />
              <div id="dup">1</div><div id="dup">2</div>
              <input type="text" placeholder="Email" onChange={(e) => console.log(e)} />
            </main>
          );
        }
      `,
      "bad.css": `.x:focus { outline: none; }`,
    });
    assert.equal(exitCode, 1);
    const rules = new Set(data.fails.map((f) => f.rule));
    for (const expected of [
      "ai-numbering",
      "ai-hype-copy",
      "ai-copy-formula",
      "eyebrow-above-headline",
      "fake-proof",
      "spec-leakage",
      "dev-state-switcher",
      "dead-link",
      "img-missing-alt",
      "duplicate-id",
      "unlabeled-input",
      "missing-focus-visible",
    ]) {
      assert.ok(rules.has(expected), `Expected FAIL rule: ${expected}`);
    }
  });

  it("accepts properly labeled inputs via wrapping <label> or aria-label", () => {
    const { exitCode, data } = runAudit({
      "form.html": `
        <form>
          <label>Name <input type="text" /></label>
          <input type="search" aria-label="Filter items" />
          <input type="hidden" name="token" value="abc" />
        </form>
      `,
    });
    assert.equal(exitCode, 0);
    assert.equal(data.summary.failCount, 0);
  });

  it("emits typography-punctuation, reduced-motion, vague-cta, and mockup-sameness WARNs", () => {
    const { exitCode, data } = runAudit({
      "a.html": `
        <style>.box { background: #000000; transition: all 0.2s; }</style>
        <main>
          <h1>Title</h1>
          <section><h2>Step</h2><p>Fast thermal -- even at -25°C indoors.</p><pre>echo hi</pre><a href="/x">Learn more</a></section>
        </main>
      `,
      "b.html": `
        <main>
          <h1>Other</h1>
          <section><h2>Diff</h2><pre>echo yo</pre></section>
        </main>
      `,
    });
    assert.equal(exitCode, 0);
    const warnRules = new Set(data.warns.map((w) => w.rule));
    for (const expected of [
      "typography-punctuation",
      "missing-reduced-motion",
      "vague-cta",
      "mockup-sameness",
    ]) {
      assert.ok(warnRules.has(expected), `Expected WARN rule: ${expected}`);
    }
  });

  it("allows waivable rules with recanica-allow but never waives dev-state-switcher or dead-link", () => {
    const { exitCode, data } = runAudit({
      "waived.html": `
        <!-- recanica-allow: ai-numbering (Intentional editorial index) -->
        <!-- recanica-allow: dead-link (Should never waive) -->
        <!-- recanica-allow: dev-state-switcher (Should never waive) -->
        <main>
          <h1>01 / Editorial</h1>
          <button type="button">Simulate Error State</button>
          <a href="#">Dead</a>
        </main>
      `,
    });
    assert.equal(exitCode, 1);
    const failRules = new Set(data.fails.map((f) => f.rule));
    assert.equal(failRules.has("ai-numbering"), false);
    assert.equal(failRules.has("dead-link"), true);
    assert.equal(failRules.has("dev-state-switcher"), true);
  });

  it("compares mockup skeletons only within the same fidelity level", () => {
    const page = (fid) =>
      `<html lang="en"><head>${fid ? `<meta name="recanica-fidelity" content="${fid}">` : ""}</head><body><main><section><h1>A</h1><h2>B</h2></section></main></body></html>`;
    const sameness = (a, b) =>
      runAudit({ "a.html": page(a), "b.html": page(b) }).data.warns.some((w) => w.rule === "mockup-sameness");
    assert.equal(sameness("midfi", "hifi"), false);
    assert.equal(sameness("hifi", "hifi"), true);
    assert.equal(sameness("hifi", ""), true);
  });

  it("fails a reveal that hides content without a .js scope, and passes the scoped one", () => {
    const base = (css) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>T</title><style>${css}@media (prefers-reduced-motion: reduce){.reveal{transition:none}}</style></head><body><main><h1>Title</h1><p class="reveal">Text</p></main></body></html>`;
    const bad = runAudit({ "bad.html": base(".reveal{opacity:0;transition:opacity .4s}.reveal.in{opacity:1}") });
    assert.ok(bad.data.fails.some((f) => f.rule === "reveal-hidden-without-js"));
    const ok = runAudit({ "ok.html": base(".js .reveal{opacity:0;transition:opacity .4s}.js .reveal.in{opacity:1}") });
    assert.ok(!ok.data.fails.some((f) => f.rule === "reveal-hidden-without-js"));
  });

  it("fails a drawn stand-in in a photo slot, passes a photo, and lets a stated illustration lead waive it", () => {
    const svg = '<svg viewBox="0 0 10 10"><circle cx="5" cy="3" r="2"/><path d="M1 9h8"/><rect x="2" y="5" width="6" height="3"/></svg>';
    const page = (inner, extra = "") => `<!DOCTYPE html><html lang="en"><head><title>T</title></head><body>${extra}<main><h1>Coaches</h1>${inner}</main></body></html>`;
    const bad = runAudit({ "a.html": page(`<div class="coach-photo">${svg}</div>`) });
    assert.ok(bad.data.fails.some((f) => f.rule === "drawn-photo-slot"));
    const ok = runAudit({ "a.html": page('<div class="coach-photo"><img src="c.jpg" alt="Coach at a board"></div>') });
    assert.ok(!ok.data.fails.some((f) => f.rule === "drawn-photo-slot"));
    const waived = runAudit({ "a.html": page(`<div class="coach-photo">${svg}</div>`, "<!-- recanica-allow: drawn-photo-slot (illustration is the chosen lead) -->") });
    assert.ok(!waived.data.fails.some((f) => f.rule === "drawn-photo-slot"));
  });

  it("warns, never fails, on invented urgency wording", () => {
    const { exitCode, data } = runAudit({ "u.html": '<!DOCTYPE html><html lang="en"><head><title>T</title></head><body><main><h1>Classes</h1><p>Only 3 spots left. Offer ends today.</p></main></body></html>' });
    assert.ok(data.warns.some((w) => w.rule === "fake-urgency"));
    assert.ok(!data.fails.some((f) => f.rule === "fake-urgency"));
    void exitCode;
  });
});
