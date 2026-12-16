#!/usr/bin/env node
/**
 * Recanica made-up-detail check (zero dependencies, Node 20+). Warnings only, exit 0.
 * Finds specifics on the page that no fact sheet or brief contains: prices, phone numbers, emails, dates, counts.
 * It cannot tell invention from a fact you were given elsewhere, so it asks; it never decides.
 *   WARN unsourced-detail   a price, phone, email, date or count not found in FACTS.md, DESIGN.md or --facts files
 *   WARN placeholder-contact obvious placeholder (0000 phones, example.com, 555 numbers)
 * Usage: node scripts/fact-check.mjs <dir|file.html> [--facts brief.md]... [--json]
 * Sources read automatically: FACTS.md, DESIGN.md in the target folder or its parent.
 * Skip with <!-- recanica-allow: facts (reason) -->.
 */
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, extname, join, relative, resolve } from "node:path";

const args = process.argv.slice(2);
const json = args.includes("--json");
const extra = args.flatMap((a, i) => (a === "--facts" ? [resolve(args[i + 1] ?? "")] : []));
const target = args.find((a, i) => !a.startsWith("-") && args[i - 1] !== "--facts");
if (!target) {
  console.log("Usage: node fact-check.mjs <dir|file.html> [--facts brief.md]... [--json]");
  process.exit(args.includes("--help") ? 0 : 1);
}
const root = resolve(target);
const base = statSync(root).isDirectory() ? root : dirname(root);
const files = (function walk(p) {
  if (statSync(p).isFile()) return extname(p) === ".html" ? [p] : [];
  return readdirSync(p, { withFileTypes: true }).flatMap((e) => (e.name === "node_modules" || e.name === ".git" ? [] : walk(join(p, e.name))));
})(root);
const sources = [...["FACTS.md", "DESIGN.md"].flatMap((n) => [join(base, n), join(base, "..", n)]), ...extra].filter(existsSync);
const norm = (s) => s.toLowerCase().replace(/[\s,.\-()–—]/g, "");
const known = norm(sources.map((f) => readFileSync(f, "utf8")).join("\n"));

const MONTH = "(?:jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*";
const PATTERNS = [
  ["price", /(?:\b(?:RM|MYR|USD|US\$|SGD|S\$|EUR|GBP)\s?|[$€£])\d[\d,]*(?:\.\d+)?(?:\s?(?:\/|per)\s?\w+)?/gi],
  ["phone", /\+?\d[\d\s-]{7,}\d/g],
  ["email", /[\w.+-]+@[\w-]+\.[\w.-]+/g],
  ["date", new RegExp(`\\b(?:\\d{1,2}\\s+${MONTH}(?:\\s+\\d{4})?|${MONTH}\\s+\\d{1,2}(?:,?\\s+\\d{4})?)\\b`, "gi")],
  ["count", /\b\d[\d,]*\+?\s+(?:students|members|parents|players|champions|schools|clients|users|customers|years|titles|trophies)\b/gi],
];

const warns = [];
for (const file of files) {
  const src = readFileSync(file, "utf8");
  if (/recanica-allow:\s*facts\s*\(/i.test(src)) continue;
  const rel = relative(process.cwd(), file) || file;
  const body = src.replace(/<script\b[\s\S]*?<\/script>|<style\b[\s\S]*?<\/style>|<!--[\s\S]*?-->/gi, " ").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ");
  const seen = new Set();
  for (const [kind, re] of PATTERNS) {
    for (const m of body.matchAll(re)) {
      const raw = m[0].trim();
      if (seen.has(raw)) continue;
      seen.add(raw);
      if (/(?:0000|\b555\b|example\.(?:com|org)|test@|lorem)/i.test(raw)) {
        warns.push({ file: rel, rule: "placeholder-contact", detail: raw, msg: `“${raw}” looks like a placeholder contact. Use the real one, or mark [NEED REAL: …].` });
      } else if (!known.includes(norm(raw))) {
        warns.push({ file: rel, rule: "unsourced-detail", detail: raw, msg: `${kind} “${raw}” is in no fact sheet or brief${sources.length ? "" : " (none found: write FACTS.md)"}. If it was given, record it in FACTS.md; if not, replace it with [NEED REAL: …].` });
      }
    }
  }
}
if (json) console.log(JSON.stringify({ sources, warnCount: warns.length, warns }, null, 2));
else {
  for (const w of warns) console.log(`WARN  ${w.file}  [${w.rule}] ${w.msg}`);
  console.log(`recanica fact-check · ${files.length} file(s) · ${sources.length} source(s) · ${warns.length} WARN (asks, never decides)`);
}
