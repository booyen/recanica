import { after, describe, it } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const SCRIPT = join(dirname(fileURLToPath(import.meta.url)), "brand-check.mjs");
const root = mkdtempSync(join(tmpdir(), "recanica-brand-test-"));
after(() => rmSync(root, { recursive: true, force: true }));
const run = (files) => {
  const dir = mkdtempSync(join(root, "c-"));
  for (const [n, c] of Object.entries(files)) writeFileSync(join(dir, n), c);
  return JSON.parse(execFileSync(process.execPath, [SCRIPT, dir, "--json"], { encoding: "utf8" })).warns.map((w) => w.rule).sort();
};
const BRAND = "- logo: assets/logo.svg (mark)\n- colour: cream #f5f0e1 ~55% | red #c8102e ~5% accent | ink #1d1d1b ~40%\n- tone: warm and plain\n";
const page = (css, body = '<img src="assets/logo.svg" alt="DK">') => `<html><head><style>${css}</style></head><body>${body}</body></html>`;

describe("brand-check.mjs", () => {
  it("does nothing without a brand sheet", () => {
    assert.deepEqual(run({ "a.html": page("body{background:#c8102e}", "") }), []);
  });
  it("passes a page that follows the sheet", () => {
    const css = "body{background:#f5f0e1;color:#1d1d1b;font-family:Inter,sans-serif} h1{font-family:Fraunces,serif;color:#1d1d1b} .a{background:#f5f0e1} .b{background:#f5f0e1} .btn{background:#c8102e}";
    assert.deepEqual(run({ "BRAND.md": BRAND, "a.html": page(css) }), []);
  });
  it("leaves fonts free unless the sheet marks one required", () => {
    const css = "body{font-family:Roboto,sans-serif;background:#f5f0e1} .a{background:#f5f0e1}";
    assert.deepEqual(run({ "BRAND.md": BRAND, "a.html": page(css) }), []);
    assert.deepEqual(run({ "BRAND.md": BRAND + "- font: Fraunces (required)\n", "a.html": page(css) }), ["brand-font"]);
  });
  it("warns on a missing logo, and an over-used accent", () => {
    const css = "body{font-family:Roboto,sans-serif;background:#c8102e} .a{background:#c8102e} .b{color:#c8102e} .c{border-color:#c8102e} .d{color:#1d1d1b} .e{background:#f5f0e1}";
    assert.deepEqual(run({ "BRAND.md": BRAND, "a.html": page(css, "<p>No logo</p>") }), ["brand-colour-heavy", "brand-logo-missing"]);
  });
});
