#!/usr/bin/env node
/**
 * Copy lint: flags AI-style jargon, filler and placeholder copy in user-facing text.
 *   node scripts/copy-lint.mjs          report + exit 1 on errors
 *   node scripts/copy-lint.mjs --all    also show warnings
 * Rules live in RULES below; the reasoning is in docs/COPY_AUDIT.md.
 * Ignore a line with: // copy-lint-ignore
 */
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { COPY_RULES } from "../packages/cli/src/copy-rules.js";

const root = join(import.meta.dirname, "..");
const SCAN = ["apps/docs/app", "apps/docs/components", "apps/docs/lib", "docs", "README.md"];
const SKIP = new Set(["node_modules", ".next", "__registry__", "tests", "generated"]);
const EXT = /\.(tsx|ts|md|html|dart)$/;

// [pattern, message, level]
const RULES = COPY_RULES;

const files = [];
const walk = (p) => {
  const abs = join(root, p);
  let st; try { st = statSync(abs); } catch { return; }
  if (st.isDirectory()) {
    for (const f of readdirSync(abs)) if (!SKIP.has(f)) walk(join(p, f));
  } else if (EXT.test(p)) files.push(p);
};
for (const p of SCAN) walk(p);

let errors = 0, warnings = 0;
for (const f of files) {
  const lines = readFileSync(join(root, f), "utf8").split("\n");
  lines.forEach((line, i) => {
    if (line.includes("copy-lint-ignore")) return;
    for (const [re, msg, level] of RULES) {
      if (!re.test(line)) continue;
      if (level === "error") errors++; else warnings++;
      console.log(`${level === "error" ? "✗" : "!"} ${relative(root, f)}:${i + 1} ${msg}`);
    }
  });
}
const showAll = process.argv.includes("--all");
console.log(`\ncopy lint: ${files.length} files · ${errors} errors · ${warnings} warnings${showAll ? "" : " (use --all for warnings)"}`);
if (errors) process.exit(1);
