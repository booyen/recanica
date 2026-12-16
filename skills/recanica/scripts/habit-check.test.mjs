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

const raw = (files) => {
  const dir = mkdtempSync(join(root, "c-"));
  for (const [n, c] of Object.entries(files)) writeFileSync(join(dir, n), c);
  try { return { code: 0, ...JSON.parse(execFileSync(process.execPath, [SCRIPT, dir, "--json"], { encoding: "utf8" })) }; }
  catch (e) { return { code: e.status, ...JSON.parse(e.stdout) }; }
};
const run = (files) => raw(files).warns.map((w) => w.rule).filter((r) => r !== "habit-stack");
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
  it("warns on a coloured bar on a rounded card, but not on a full border, a square bar, or a blockquote", () => {
    assert.deepEqual(run({ "a.html": html(".card{border-top:4px solid #c8102e;border-radius:12px;background:#fff}") }), ["habit-accent-border"]);
    assert.deepEqual(run({ "a.html": html(".card{border-left:4px solid #c8102e;border-radius:12px}") }), ["habit-accent-border"]);
    assert.deepEqual(run({ "a.html": html(".card{box-shadow:inset 0 4px 0 #c8102e;border-radius:1rem}") }), ["habit-accent-border"]);
    assert.deepEqual(run({ "a.html": html(".card{border:1px solid #ccc;border-radius:12px}") }), []);
    assert.deepEqual(run({ "a.html": html(".rule{border-top:4px solid #c8102e}") }), []);
    assert.deepEqual(run({ "a.html": html("blockquote{border-left:4px solid #c8102e;border-radius:8px}") }), []);
    assert.deepEqual(run({ "a.html": html(".card{border-top:4px solid #c8102e;border-radius:12px}"), "DESIGN.md": "- Habits: accent border (client style guide)\n" }), []);
  });
  it("warns on the other common AI defaults, one rule each, and stays quiet on a plain page", () => {
    const one = (css, body = "") => run({ "a.html": `<!DOCTYPE html><html><head><style>${css}</style></head><body><h1>T</h1>${body}</body></html>` });
    assert.deepEqual(one("h1{background:linear-gradient(90deg,#f00,#00f);-webkit-background-clip:text;color:transparent}"), ["habit-gradient-text"]);
    assert.deepEqual(one(".hero{background:linear-gradient(135deg,#6366f1,#8b5cf6)}"), ["habit-ai-gradient"]);
    assert.deepEqual(one(".a{backdrop-filter:blur(8px)} .b{backdrop-filter:blur(8px)} .c{-webkit-backdrop-filter:blur(8px)}"), ["habit-glass"]);
    assert.deepEqual(one(".a{box-shadow:0 0 40px #22d3ee} .b{box-shadow:0 0 30px rgba(168,85,247,.6)}"), ["habit-glow"]);
    assert.deepEqual(one(".a{transition:transform .3s cubic-bezier(.34,1.56,.64,1)}"), ["habit-bounce"]);
    assert.deepEqual(one(".a{transition:width .3s}"), ["habit-layout-animation"]);
    assert.deepEqual(one(".a{text-transform:uppercase} .b{text-transform:uppercase} .c{text-transform:uppercase} .d{text-transform:uppercase}"), ["habit-caps-labels"]);
    assert.deepEqual(one("body{font-family:Inter,sans-serif}"), ["habit-default-font"]);
    assert.deepEqual(one("", "<p>🚀 Fast ⚡ Simple ✨ Free</p>"), ["habit-emoji-icons"]);
    assert.deepEqual(one("", '<img src="a.jpg" alt="team">'), ["habit-generic-alt"]);
    assert.deepEqual(one("", "<p>" + "We teach chess to children in Bangi — and parents love it. ".repeat(8) + "</p>"), ["habit-copy-tics"]);
    assert.deepEqual(one("body{font-family:Georgia,serif;background:#fff} .a{transition:transform .2s ease-out;box-shadow:0 1px 3px rgba(0,0,0,.2)}", '<img src="a.jpg" alt="A boy moving a knight"><p>Weekly classes in Bangi for ages 6 to 12.</p>').filter((r) => r !== "habit-serif-headline"), []);
    const css = "body{font-family:Inter,sans-serif}";
    assert.deepEqual(run({ "a.html": `<html><head><style>${css}</style></head><body></body></html>`, "DESIGN.md": "- Habits: default font (Inter is the client brand font)\n" }), []);
  });
  it("fails when three or more defaults stack up unexplained, and passes once each is named with a source", () => {
    const css = "body{background:#f4f1e4;font-family:Inter,sans-serif} h1{font-family:Fraunces,serif}";
    const r = raw({ "a.html": `<html><head><style>${css}</style></head><body><h1>T</h1></body></html>` });
    assert.equal(r.code, 1);
    assert.ok(r.warns.some((w) => w.rule === "habit-stack"));
    const two = raw({ "a.html": `<html><head><style>${css}</style></head><body><h1>T</h1></body></html>`, "DESIGN.md": "- Habits: serif headlines (client brand book)\n" });
    assert.equal(two.code, 0, "two left is a warning, not a failure");
    const none = raw({ "a.html": `<html><head><style>${css}</style></head><body><h1>T</h1></body></html>`, "DESIGN.md": "- Habits: warm ground (brand); serif headlines (brand); default font (brand)\n" });
    assert.equal(none.warns.length, 0);
  });
});
