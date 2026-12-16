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
const BRAND = "- logo: assets/logo.svg\n- palette: #f5f0e1 #c8102e (fixed by the user)\n";
const page = (css, body = '<img src="assets/logo.svg" alt="DK">') => `<html><head><style>${css}</style></head><body>${body}</body></html>`;

describe("brand-check.mjs", () => {
  it("does nothing without a brand sheet", () => {
    assert.deepEqual(run({ "a.html": page("body{background:#c8102e}", "") }), []);
  });
  it("passes a page with the logo, and never checks colours, tone or fonts that were not fixed", () => {
    const css = "body{background:#c8102e;font-family:Roboto,sans-serif} .a{background:#c8102e} .b{color:#c8102e} .c{border-color:#c8102e} .d{background:#c8102e}";
    assert.deepEqual(run({ "BRAND.md": BRAND, "a.html": page(css) }), []);
  });
  it("warns on a missing logo, and on a fixed font that is not used", () => {
    assert.deepEqual(run({ "BRAND.md": BRAND, "a.html": page("body{}", "<p>No logo</p>") }), ["brand-logo-missing"]);
    assert.deepEqual(run({ "BRAND.md": BRAND + "- font: Fraunces (fixed by the user)\n", "a.html": page("body{font-family:Inter}") }), ["brand-font"]);
    assert.deepEqual(run({ "BRAND.md": BRAND + "- font: Fraunces (fixed by the user)\n", "a.html": page("h1{font-family:'Fraunces',serif}") }), []);
  });
});
