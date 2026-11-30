import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

/** Assert the generated proof keeps two PASS fixtures with no findings. */
const here = dirname(fileURLToPath(import.meta.url));
const report = JSON.parse(readFileSync(join(here, "../lib/proof.json"), "utf8"));
const problems = [];

if (report.projects.length !== 2) problems.push(`expected 2 fixtures, found ${report.projects.length}`);

for (const p of report.projects) {
  if (p.status !== "PASS") problems.push(`${p.id}: status is ${p.status}, expected PASS`);
  if (p.errors !== 0) problems.push(`${p.id}: ${p.errors} errors, expected 0`);
  if (p.warnings !== 0) problems.push(`${p.id}: ${p.warnings} warnings, expected 0`);
}

if (problems.length) {
  for (const problem of problems) console.error(`check-proof: ${problem}`);
  process.exit(1);
}

console.log("check-proof: 2 PASS fixtures, 0 errors, 0 warnings");
