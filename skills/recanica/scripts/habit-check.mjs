#!/usr/bin/env node
/**
 * Recanica habit check (zero dependencies, Node 20+). Warnings only, exit 0.
 * Flags two defaults an agent drifts into without a reason: a warm cream/beige page ground and a serif headline.
 * Either is fine when the brief, the brand or the studied references call for it. It is a prompt to say why, not a ban.
 *   WARN habit-warm-ground     page or section background is a pale warm tone (cream, beige, paper)
 *   WARN habit-serif-headline  h1/h2 set in a serif
 * Supported (no warning) when DESIGN.md has a `Habits:` line naming it with its source, e.g.
 *   - Habits: warm ground (client palette); serif headlines (3 of 8 references)
 * or the file carries <!-- recanica-allow: habit (reason) -->.
 * Usage: node scripts/habit-check.mjs <dir|file.html> [--design DESIGN.md] [--json]
 */
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, extname, join, resolve } from "node:path";

const args = process.argv.slice(2);
const json = args.includes("--json");
const di = args.indexOf("--design");
const designArg = di >= 0 ? args[di + 1] : null;
const target = args.find((a, i) => !a.startsWith("-") && (di < 0 || i !== di + 1));
if (!target) {
  console.log("Usage: node habit-check.mjs <dir|file.html> [--design DESIGN.md] [--json]");
  process.exit(args.includes("--help") ? 0 : 1);
}
const root = resolve(target);
const files = (function walk(p) {
  if (statSync(p).isFile()) return [".html", ".css"].includes(extname(p)) ? [p] : [];
  return readdirSync(p, { withFileTypes: true }).flatMap((e) => (e.name === "node_modules" || e.name === ".git" ? [] : walk(join(p, e.name))));
})(root);
const base = statSync(root).isDirectory() ? root : dirname(root);
const designPath = designArg ? resolve(designArg) : [join(base, "DESIGN.md"), join(base, "..", "DESIGN.md")].find(existsSync);
const habitsLine = designPath && existsSync(designPath) ? (readFileSync(designPath, "utf8").match(/^\s*[-*]?\s*Habits\s*:(.*)$/im)?.[1] ?? "") : "";

const SERIFS = /^(georgia|times|times new roman|playfair|fraunces|cormorant|lora|merriweather|source serif|eb garamond|garamond|libre baskerville|baskerville|dm serif|newsreader|instrument serif|crimson|spectral|pt serif|noto serif|cambria|palatino|bodoni|tiempos|canela|gt sectra)/i;

function hsl(color) {
  let r, g, b;
  const hex = color.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
  const rgb = color.match(/^rgba?\(\s*(\d+)[ ,]+(\d+)[ ,]+(\d+)/i);
  if (hex) {
    const h = hex[1].length === 3 ? [...hex[1]].map((c) => c + c).join("") : hex[1];
    [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
  } else if (rgb) [r, g, b] = [+rgb[1], +rgb[2], +rgb[3]];
  else return null;
  [r, g, b] = [r, g, b].map((v) => v / 255);
  const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2, d = max - min;
  if (!d) return { h: 0, s: 0, l };
  const s = d / (1 - Math.abs(2 * l - 1));
  const h = (max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4) * 60;
  return { h: (h + 360) % 360, s, l };
}
const warm = (c) => { const x = hsl(c.trim()); return !!x && x.l >= 0.88 && x.l < 0.99 && x.h >= 20 && x.h <= 65 && x.s >= 0.15; };

const warns = [];
for (const file of files) {
  const src = readFileSync(file, "utf8");
  if (/recanica-allow:\s*habit\s*\(/i.test(src)) continue;
  const css = extname(file) === ".css" ? src : [...src.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)].map((m) => m[1]).join("\n");
  const vars = Object.fromEntries([...css.matchAll(/(--[\w-]+)\s*:\s*([^;}]+)/g)].map((m) => [m[1], m[2].trim()]));
  const resolveVar = (v) => v.replace(/var\((--[\w-]+)[^)]*\)/g, (_, n) => vars[n] ?? "");
  let warmSeen = false, serifSeen = false;
  for (const [, sel, body] of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const selector = sel.trim();
    const line = src.slice(0, src.indexOf(selector)).split("\n").length;
    const bg = resolveVar(body.match(/(?:^|;)\s*background(?:-color)?\s*:\s*([^;]+)/i)?.[1] ?? "").trim().match(/#[0-9a-f]{3,6}\b|rgba?\([^)]*\)/i)?.[0];
    if (!warmSeen && bg && /(^|[\s,])(html|body|main|section|header|footer|\.(?:hero|band|section|page|bg|surface)[\w-]*|:root)(?=[\s,:.\[]|$)/i.test(selector) && warm(bg)) {
      warmSeen = true;
      if (!/warm|cream|beige|paper|ivory|sand/i.test(habitsLine)) warns.push({ file, line, rule: "habit-warm-ground", msg: `Pale warm ground (${bg}) on “${selector.slice(0, 40)}”. Is it from the brand, the brief or the references? If so, name it in DESIGN.md: Habits: warm ground (source).` });
    }
    if (!serifSeen && /(^|[\s,])h[12]\b/i.test(selector)) {
      const fam = resolveVar(body.match(/font-family\s*:\s*([^;]+)/i)?.[1] ?? "").split(",").map((f) => f.replace(/["']/g, "").trim());
      if (fam[0] && (SERIFS.test(fam[0]) || (fam.at(-1) === "serif" && !fam.includes("sans-serif")))) {
        serifSeen = true;
        if (!/serif/i.test(habitsLine)) warns.push({ file, line, rule: "habit-serif-headline", msg: `Serif headline (${fam[0]}). Do the brief or the studied references use one? If so, name it in DESIGN.md: Habits: serif headlines (source).` });
      }
    }
  }
}
if (json) console.log(JSON.stringify({ warnCount: warns.length, warns }, null, 2));
else {
  for (const w of warns) console.log(`WARN  ${w.file}:${w.line}  [${w.rule}] ${w.msg}`);
  console.log(`recanica habit-check · ${files.length} file(s) · ${warns.length} WARN (taste prompts, never a failure)`);
}
