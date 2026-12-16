#!/usr/bin/env node
/**
 * Recanica brand check (zero dependencies, Node 20+). Warnings only, exit 0.
 * Reads BRAND.md (see references/brand.md) and compares the page with it.
 *   WARN brand-logo-missing  the supplied logo file is not shown
 *   WARN brand-font          a font marked (fixed by the user) is not used. Colours, cards, shadows, tone are never checked.
 * Skip with <!-- recanica-allow: brand (reason) -->. No BRAND.md: nothing to check.
 * Usage: node scripts/brand-check.mjs <dir|file.html> [--brand BRAND.md] [--json]
 */
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { basename, dirname, extname, join, relative, resolve } from "node:path";

const args = process.argv.slice(2);
const json = args.includes("--json");
const bi = args.indexOf("--brand");
const target = args.find((a, i) => !a.startsWith("-") && (bi < 0 || i !== bi + 1));
if (!target) {
  console.log("Usage: node brand-check.mjs <dir|file.html> [--brand BRAND.md] [--json]");
  process.exit(args.includes("--help") ? 0 : 1);
}
const root = resolve(target);
const base = statSync(root).isDirectory() ? root : dirname(root);
const brandPath = bi >= 0 ? resolve(args[bi + 1]) : [join(base, "BRAND.md"), join(base, "..", "BRAND.md")].find(existsSync);
const files = (function walk(p) {
  if (statSync(p).isFile()) return [".html", ".css"].includes(extname(p)) ? [p] : [];
  return readdirSync(p, { withFileTypes: true }).flatMap((e) => (e.name === "node_modules" || e.name === ".git" ? [] : walk(join(p, e.name))));
})(root);

const warns = [];
if (brandPath && existsSync(brandPath)) {
  const sheet = readFileSync(brandPath, "utf8");
  const lineOf = (name) => sheet.match(new RegExp(`^\\s*[-*]?\\s*${name}\\s*:(.*)$`, "im"))?.[1] ?? "";
  const logoFiles = [...lineOf("logo").matchAll(/([\w./-]+\.(?:svg|png|jpe?g|webp))/gi)].map((m) => basename(m[1]).toLowerCase());
  const fonts = [...sheet.matchAll(/^\s*[-*]?\s*fonts?\s*:(.*)$/gim)].flatMap((m) => [...m[1].matchAll(/([A-Z][\w ]*?)\s*\((?:required|fixed by the user)\)/g)].map((x) => x[1].trim().toLowerCase()));

  const pages = files.filter((f) => extname(f) === ".html");
  const cssOf = (f) => (extname(f) === ".css" ? readFileSync(f, "utf8") : [...readFileSync(f, "utf8").matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)].map((m) => m[1]).join("\n"));
  for (const file of pages) {
    const src = readFileSync(file, "utf8");
    if (/recanica-allow:\s*brand\s*\(/i.test(src)) continue;
    const rel = relative(process.cwd(), file) || file;
    if (logoFiles.length && !logoFiles.some((l) => src.toLowerCase().includes(l)) && !/data-brand-logo/i.test(src)) {
      warns.push({ file: rel, rule: "brand-logo-missing", msg: `The supplied logo (${logoFiles.join(", ")}) is not on the page. Place the real file, or mark the element data-brand-logo if it is inlined.` });
    }
    const css = cssOf(file);
    if (fonts.length) {
      const used = css.toLowerCase();
      for (const f of fonts) if (!used.includes(f)) warns.push({ file: rel, rule: "brand-font", msg: `Fixed font “${f}” (marked in the brand sheet) is not used in this page.` });
    }
  }
}
if (json) console.log(JSON.stringify({ brand: brandPath ?? null, warnCount: warns.length, warns }, null, 2));
else {
  for (const w of warns) console.log(`WARN  ${w.file}  [${w.rule}] ${w.msg}`);
  console.log(`recanica brand-check · ${brandPath ? relative(process.cwd(), brandPath) : "no BRAND.md"} · ${warns.length} WARN (never a failure)`);
}
