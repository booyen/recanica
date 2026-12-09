#!/usr/bin/env node
/**
 * Recanica fresh-check: is the new design really different? (zero dependencies, Node 20+)
 * Usage:
 *   node scripts/fresh-check.mjs <path> --save old-look.json    remember how a project looks today
 *   node scripts/fresh-check.mjs old-look.json <path>           compare the new work with it
 *   node scripts/fresh-check.mjs a.html b.html c.html           compare several directions
 * Add --json for data. It reads source code, so it measures ingredients, never taste.
 */
import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { basename, extname, join } from "node:path";

const CODE = new Set([".html", ".css", ".scss", ".js", ".jsx", ".ts", ".tsx", ".vue", ".svelte", ".astro"]);
const SKIP = new Set(["node_modules", "dist", "build", "coverage", "public", "vendor"]);
const GENERIC = /^(inherit|initial|unset|revert|serif|sans-serif|monospace|cursive|system-ui|ui-.*|-apple-system|blinkmacsystemfont|arial.*|helvetica.*|segoe ui|georgia|times.*|roboto mono|var\(.*)$/i;
const COMMON = new Set("the and for with from your you our are that this what who how why have has into can all one its not they them their get more about".split(" "));

const walk = (p, out = []) => {
  if (statSync(p).isFile()) return [p];
  for (const e of readdirSync(p, { withFileTypes: true })) {
    if (e.name.startsWith(".") || SKIP.has(e.name) || /\.(test|spec|config)\./.test(e.name)) continue;
    const full = join(p, e.name);
    if (e.isDirectory()) walk(full, out);
    else if (CODE.has(extname(e.name))) out.push(full);
  }
  return out.sort();
};

// Nearby shades share a name, so #0b6b45 and #0c7048 count as one colour. Near-greys are ignored.
const hue = (hex) => {
  const h = hex.length < 6 ? [...hex.slice(0, 3)].map((c) => c + c).join("") : hex.slice(0, 6);
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
  const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
  if (d < 0.12) return null;
  const deg = 60 * (max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4);
  return `hue ${(Math.round(deg / 30) * 30) % 360}`;
};

const shape = (part) => {
  if (/<table\b/i.test(part)) return "table";
  if (/<(form|textarea)\b/i.test(part) || (part.match(/<input\b/gi) ?? []).length > 1) return "form";
  const drawn = (part.match(/<(path|rect|circle|polygon|ellipse|use)\b/gi) ?? []).length >= 12 || /<canvas\b/i.test(part);
  const photo = /<(img|Image|picture|video)\b/.test(part);
  return drawn ? "drawing" : photo ? "photo" : /<(ul|ol|dl)\b/i.test(part) ? "list" : "text";
};

export const look = (path) => {
  if (path.endsWith(".json")) return JSON.parse(readFileSync(path, "utf8"));
  const fonts = new Set(), colours = {}, words = new Set(), sections = [];
  const font = (f) => { const n = f.trim().replace(/["']/g, "").replace(/[+_]/g, " ").trim(); if (n && !GENERIC.test(n)) fonts.add(n.toLowerCase()); };
  for (const file of walk(path)) {
    const s = readFileSync(file, "utf8").replace(/url\(\s*["']?data:[^)]*\)|["']data:[^"']*["']/g, "");
    for (const m of s.matchAll(/font-family\s*:\s*([^;}{]+)/gi)) font(m[1].split(",")[0]);
    for (const m of s.matchAll(/[;{\s]font\s*:\s*[^;}{]*?["']([A-Z][\w\s-]+)["']/g)) font(m[1]);
    for (const m of s.matchAll(/[?&]family=([^:&"'@]+)/g)) font(m[1]);
    for (const m of s.matchAll(/import\s*\{([^}]+)\}\s*from\s*["']next\/font\/google["']/g)) m[1].split(",").forEach(font);
    for (const m of s.matchAll(/#([0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3})\b/gi)) { const c = hue(m[1]); if (c) colours[c] = (colours[c] ?? 0) + 1; }
    for (const m of s.matchAll(/\b(?:bg|text|border|from|to|via)-(red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-\d{2,3}\b/g)) {
      const c = "hue " + { red: 0, orange: 30, amber: 30, yellow: 60, lime: 90, green: 150, emerald: 150, teal: 180, cyan: 180, sky: 210, blue: 210, indigo: 240, violet: 270, purple: 270, fuchsia: 300, pink: 330, rose: 0 }[m[1]];
      colours[c] = (colours[c] ?? 0) + 1;
    }
    if ([".css", ".scss"].includes(extname(file))) continue;
    const markup = s.replace(/<style[\s\S]*?<\/style>/gi, "");
    for (const m of markup.matchAll(/<h[12]\b[^>]*>([\s\S]*?)<\/h[12]>/gi)) {
      for (const w of m[1].replace(/<[^>]+>|\{[^}]*\}|&\w+;/g, " ").toLowerCase().match(/[\p{L}\d]{3,}/gu) ?? []) if (!COMMON.has(w)) words.add(w);
    }
    sections.push(...markup.split(/<section\b/i).slice(1).map(shape));
  }
  const top = Object.entries(colours).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([c]) => c);
  return { name: basename(path), fonts: [...fonts], colours: top.length ? top : ["neutral"], words: [...words], lead: sections[0] ?? "unknown", sections };
};

const share = (a, b) => (a.length && b.length ? a.filter((x) => b.includes(x)).length / Math.min(a.length, b.length) : null);
const order = (a, b) => {
  if (a.length < 2 || b.length < 2) return null;
  const t = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) t[i][j] = a[i - 1] === b[j - 1] ? t[i - 1][j - 1] + 1 : Math.max(t[i - 1][j], t[i][j - 1]);
  return t[a.length][b.length] / Math.max(a.length, b.length);
};

export const compare = (a, b) => {
  const at = (n, limit) => (n === null ? "unknown" : n >= limit ? "same" : "new");
  const result = {
    fonts: at(share(a.fonts, b.fonts), 0.5),
    colours: at(share(a.colours, b.colours), 0.6),
    content: at(share(a.words, b.words), 0.35),
    "opening picture": [a.lead, b.lead].includes("unknown") ? "unknown" : a.lead === b.lead ? "same" : "new",
    "section order": at(order(a.sections, b.sections), 0.6),
  };
  const same = Object.keys(result).filter((k) => result[k] === "same");
  return { a: a.name, b: b.name, result, same, tooClose: same.length >= 3 || (result["opening picture"] === "same" && same.length >= 2) };
};

const args = process.argv.slice(2);
if (process.argv[1]?.endsWith("fresh-check.mjs")) {
  const json = args.includes("--json"), save = args.includes("--save") ? args[args.indexOf("--save") + 1] : null;
  const paths = args.filter((x, i) => !x.startsWith("--") && args[i - 1] !== "--save");
  if (!paths.length || (paths.length === 1 && !save)) {
    console.error("fresh-check: give one path with --save <file>, or two or more paths to compare.");
    process.exit(2);
  }
  let looks;
  try { looks = paths.map(look); } catch (e) { console.error(`fresh-check: ${e.message}`); process.exit(2); }
  if (save) {
    writeFileSync(save, JSON.stringify({ ...looks[0], name: `${looks[0].name} (before)` }, null, 2));
    console.log(`fresh-check · saved today's look to ${save}\n  fonts: ${looks[0].fonts.join(", ") || "none found"}\n  colours: ${looks[0].colours.join(", ") || "none found"}\n  opens with: ${looks[0].lead}\n  sections: ${looks[0].sections.join(" → ") || "none found"}`);
  } else {
    const pairs = looks.flatMap((x, i) => looks.slice(i + 1).map((y) => compare(x, y)));
    if (json) console.log(JSON.stringify(pairs, null, 2));
    else {
      for (const p of pairs) {
        console.log(`${p.tooClose ? "WARN  too-close " : "OK    different "} ${p.a} ↔ ${p.b}\n      ${Object.entries(p.result).map(([k, v]) => `${k}: ${v}`).join(" · ")}`);
      }
      console.log(`fresh-check · ${pairs.length} comparison(s) · ${pairs.filter((p) => p.tooClose).length} WARN`);
    }
  }
}
