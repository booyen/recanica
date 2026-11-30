import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

/** Generate the release-proof report by running the same check in two opposite projects. */
const here = dirname(fileURLToPath(import.meta.url));
const cli = join(here, "../../../packages/cli/src/index.js");
const fixtures = join(here, "../public/proof");
const output = join(here, "../lib/proof.json");
const relCli = "../../../../../packages/cli/src/index.js";

const projects = [
  { id: "ledger-console", name: "Ledger Console", aesthetic: "Dense, dark, compact, monospace", preview: "/proof/ledger-console/" },
  { id: "field-notes", name: "Field Notes", aesthetic: "Light, airy, serif, long reading measure", preview: "/proof/field-notes/" },
];

const report = {
  generatedBy: "apps/docs/scripts/gen-proof.mjs",
  projects: projects.map((p) => {
    const dir = join(fixtures, p.id);
    const args = [cli, "check", ".", "--json"];
    const stdout = execFileSync(process.execPath, args, { cwd: dir, encoding: "utf8" });
    const result = JSON.parse(stdout);
    return {
      ...p,
      command: `cd apps/docs/public/proof/${p.id} && node ${relCli} check . --json`,
      status: result.errors ? "FAIL" : result.warnings ? "WARN" : "PASS",
      files: result.files,
      errors: result.errors,
      warnings: result.warnings,
      hits: result.hits,
    };
  }),
};

writeFileSync(output, JSON.stringify(report, null, 2) + "\n");
console.log(`gen-proof: ${report.projects.map((p) => `${p.id} ${p.status}`).join(" · ")}`);
