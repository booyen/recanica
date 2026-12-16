import { after, describe, it } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { copyFileSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { findBrowser } from "./mockup-export.mjs";

// Every real bug we have met has a small page here. Each page says which rules must fire (`expect`) and which must not (`expect-not`),
// so a bug fixed once cannot quietly come back. Add a fixture whenever a new bug is found.
const HERE = dirname(fileURLToPath(import.meta.url));
const FIX = join(HERE, "fixtures");
const root = mkdtempSync(join(tmpdir(), "recanica-fixtures-"));
after(() => rmSync(root, { recursive: true, force: true }));
const DESIGN = `# DESIGN
## Audience
- Audience: parents of children 6–12 choosing a class
- Decision: enrol or not, RM180 a month
- Questions: right level?; cost?; who teaches?
- Evidence: prices in RM; class list by age
- Structure ID: level → pick → book
- DESIGN_VARIANCE: 6
- VISUAL_DENSITY: 5
- MOTION_INTENSITY: 4
- WARMTH: 5
`;
const list = (src, key) => (src.match(new RegExp(`<!-- ${key}:([^>]*)-->`))?.[1] ?? "").split(",").map((x) => x.trim()).filter(Boolean);

describe("regression fixtures", { skip: !findBrowser() && "no browser installed" }, () => {
  const names = readdirSync(FIX).filter((f) => f.endsWith(".html")).sort();
  it("has fixtures", () => assert.ok(names.length >= 15));
  // One folder per fixture, run through the real qc runner.
  for (const name of names) {
    it(name, () => {
      const src = readFileSync(join(FIX, name), "utf8");
      const d = mkdtempSync(join(root, "f-"));
      copyFileSync(join(FIX, name), join(d, "page.html"));
      writeFileSync(join(d, "DESIGN.md"), DESIGN);
      let out = "";
      try { out = execFileSync(process.execPath, [join(HERE, "qc.mjs"), d, "--json"], { encoding: "utf8" }); } catch (e) { out = e.stdout ?? ""; }
      const found = new Set(JSON.parse(out.slice(out.indexOf("{"))).findings.map((f) => f.rule));
      for (const r of list(src, "expect")) assert.ok(found.has(r), `${name}: ${r} should fire; got ${[...found].join(", ")}`);
      for (const r of list(src, "expect-not")) assert.ok(!found.has(r), `${name}: ${r} should not fire`);
    });
  }
});
