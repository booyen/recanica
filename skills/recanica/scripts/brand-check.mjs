#!/usr/bin/env node
/**
 * Recanica brand check (zero dependencies, Node 20+). Warnings only, exit 0.
 * Reads BRAND.md (see references/brand.md) and compares the page with it.
 *   WARN brand-logo-missing  the supplied logo file is not shown
 *   WARN brand-colour-heavy  a brand colour is written far more often than its share on the source (25+ points over)
 *   WARN brand-font          a font in the page's CSS is not in the brand sheet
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
  const hex = (h) => (h.length === 4 ? "#" + [...h.slice(1)].map((c) => c + c).join("") : h).toLowerCase();
  const share = new Map();
  for (const m of lineOf("colou?rs?").matchAll(/(#[0-9a-f]{3,6})\b[^|#]*?~\s*(\d+)\s*%/gi)) share.set(hex(m[1]), +m[2] / 100);
  const logoFiles = [...lineOf("logo").matchAll(/([\w./-]+\.(?:svg|png|jpe?g|webp))/gi)].map((m) => basename(m[1]).toLowerCase());
  const fonts = [...lineOf("fonts?").matchAll(/([A-Z][\w ]+?)(?:\s*\(|\s*·|\s*\||,|$)/g)].map((m) => m[1].trim().toLowerCase()).filter(Boolean);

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
    if (share.size) {
      const counts = new Map([...share.keys()].map((h) => [h, 0]));
      for (const m of css.matchAll(/#[0-9a-f]{3,6}\b/gi)) if (counts.has(hex(m[0]))) counts.set(hex(m[0]), counts.get(hex(m[0])) + 1);
      const total = [...counts.values()].reduce((a, b) => a + b, 0);
      if (total >= 6) for (const [h, n] of counts) if (n >= 3 && n / total - share.get(h) > 0.25) {
        warns.push({ file: rel, rule: "brand-colour-heavy", msg: `${h} is ${Math.round((n / total) * 100)}% of the brand colour use here but ~${Math.round(share.get(h) * 100)}% on the client’s own work. Use it more sparingly, or say why.` });
      }
    }
    if (fonts.length) {
      const used = new Set([...css.matchAll(/font-family\s*:\s*([^;}]+)/gi)].flatMap((m) => m[1].split(",").map((f) => f.replace(/["']/g, "").trim().toLowerCase())).filter((f) => f && !/^(serif|sans-serif|monospace|system-ui|ui-[a-z-]+|inherit|-apple-system|blinkmacsystemfont|var\(.*)$/.test(f)));
      for (const f of used) if (!fonts.some((b) => f.includes(b) || b.includes(f))) warns.push({ file: rel, rule: "brand-font", msg: `Font “${f}” is not in the brand sheet (${fonts.join(", ")}).` });
    }
  }
}
if (json) console.log(JSON.stringify({ brand: brandPath ?? null, warnCount: warns.length, warns }, null, 2));
else {
  for (const w of warns) console.log(`WARN  ${w.file}  [${w.rule}] ${w.msg}`);
  console.log(`recanica brand-check · ${brandPath ? relative(process.cwd(), brandPath) : "no BRAND.md"} · ${warns.length} WARN (never a failure)`);
}
