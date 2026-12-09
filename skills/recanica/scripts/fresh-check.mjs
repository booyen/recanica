#!/usr/bin/env node
/**
 * Recanica fresh-check: is the new design really different? (zero dependencies, Node 20+)
 * Usage:
 *   node scripts/fresh-check.mjs <path> --save old-look.json    remember how a project looks today
 *   node scripts/fresh-check.mjs old-look.json <path>           compare the new work with it
 *   node scripts/fresh-check.mjs a.html b.html c.html           compare several directions
 *   --fixed fonts,palette   leave out what the user fixed for every direction (fonts, palette, headline-type, layout, effects)
 * Add --json for data. It reads source code, so it measures ingredients, never taste.
 * Colour counts by kind (ground lightness, none / one / several colours), never by hue,
 * so a recolour is not a new look and a monochrome page is not a copy of another.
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

// Colour is judged by kind, never by hue: a black page and a white page differ, five pages in five gradients do not.
const rgbOf = (v) => {
  const hex = v.match(/#([0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})\b/i);
  if (hex) {
    const h = hex[1].length < 6 ? [...hex[1].slice(0, 3)].map((c) => c + c).join("") : hex[1].slice(0, 6);
    return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
  }
  const rgb = v.match(/rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)/i);
  if (rgb) return rgb.slice(1, 4).map((n) => Number(n) / 255);
  const word = v.match(/\b(white|black)\b/i);
  return word ? (word[1].toLowerCase() === "white" ? [1, 1, 1] : [0, 0, 0]) : null;
};
// Nearby shades share a group, so #0b6b45 and #0c7048 count as one colour. Near-greys are not colours.
const hue = ([r, g, b]) => {
  const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
  if (d < 0.12) return null;
  const deg = 60 * (max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4);
  return (Math.round(deg / 30) * 30) % 360;
};
const ground = ([r, g, b]) => {
  const l = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return l < 0.25 ? "dark ground" : l > 0.75 ? "light ground" : "mid ground";
};
const kind = (hues) => {
  const counts = Object.values(hues), top = Math.max(0, ...counts);
  const n = counts.filter((c) => c >= Math.max(1, top * 0.3)).length;
  return n === 0 ? "no colour" : n === 1 ? "one colour" : "several colours";
};

const shape = (part) => {
  if (/<table\b/i.test(part)) return "table";
  if (/<(form|textarea)\b/i.test(part) || (part.match(/<input\b/gi) ?? []).length > 1) return "form";
  const drawn = (part.match(/<(path|rect|circle|polygon|ellipse|use)\b/gi) ?? []).length >= 12 || /<canvas\b/i.test(part);
  const photo = /<(img|Image|picture|video)\b/.test(part);
  return drawn ? "drawing" : photo ? "photo" : /<(ul|ol|dl)\b/i.test(part) ? "list" : "text";
};

const TW = { red: 0, orange: 30, amber: 30, yellow: 60, lime: 90, green: 150, emerald: 150, teal: 180, cyan: 180, sky: 210, blue: 210, indigo: 240, violet: 270, purple: 270, fuchsia: 300, pink: 330, rose: 0 };

export const look = (path) => {
  if (path.endsWith(".json")) return JSON.parse(readFileSync(path, "utf8"));
  const fonts = new Set(), hues = {}, words = new Set(), sections = [], effects = new Set();
  let base = null, type = null, split = null;
  const font = (f) => { const n = f.trim().replace(/["']/g, "").replace(/[+_]/g, " ").trim(); if (n && !GENERIC.test(n)) fonts.add(n.toLowerCase()); };
  for (const file of walk(path)) {
    const s = readFileSync(file, "utf8").replace(/url\(\s*["']?data:[^)]*\)|["']data:[^"']*["']/g, "");
    for (const m of s.matchAll(/font-family\s*:\s*([^;}{]+)/gi)) font(m[1].split(",")[0]);
    for (const m of s.matchAll(/[;{\s]font\s*:\s*[^;}{]*?["']([A-Z][\w\s-]+)["']/g)) font(m[1]);
    for (const m of s.matchAll(/[?&]family=([^:&"'@]+)/g)) font(m[1]);
    for (const m of s.matchAll(/import\s*\{([^}]+)\}\s*from\s*["']next\/font\/google["']/g)) m[1].split(",").forEach(font);
    for (const m of s.matchAll(/#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3})\b|rgba?\([^)]*\)/gi)) { const c = rgbOf(m[0]); const h = c && hue(c); if (h !== null && h !== undefined) hues[h] = (hues[h] ?? 0) + 1; }
    for (const m of s.matchAll(/\b(?:bg|text|border|from|to|via)-(red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-\d{2,3}\b/g)) hues[TW[m[1]]] = (hues[TW[m[1]]] ?? 0) + 1;
    // The page's ground: the background of html, body or :root, or a --bg token.
    if (!base) {
      const token = (v) => { const t = v?.match(/var\(\s*(--[\w-]+)/); return t ? s.match(new RegExp(`${t[1]}\\s*:\\s*([^;}]+)`))?.[1] : v; };
      const m = s.match(/(?<![\w.#-])(?:html|body|:root)\b[^{}]*\{[^}]*?background(?:-color)?\s*:\s*([^;}]+)/i);
      const c = (m && rgbOf(token(m[1]) ?? "")) ?? rgbOf(s.match(/--(?:bg|background|canvas|bg-canvas)\s*:\s*([^;}]+)/i)?.[1] ?? "");
      if (c) base = ground(c);
    }
    // Headline type: the size and tracking of h1, from CSS or Tailwind classes.
    if (!type) {
      const css = [...s.matchAll(/([^{}]*\bh1\b[^{}]*)\{([^}]*)\}/gi)].map((m) => m[2]).find((b) => /font-size/i.test(b));
      if (css) type = [css.match(/font-size\s*:\s*([^;]+)/i)?.[1], css.match(/letter-spacing\s*:\s*([^;]+)/i)?.[1]].filter(Boolean).join(" / ").replace(/\s+/g, "");
      const tw = s.match(/<h1\b[^>]*class(?:Name)?=["']([^"']*)["']/i);
      if (!type && tw) type = (tw[1].match(/\b(?:\w+:)?(?:text-(?:\d?xl|\[[^\]]+\])|tracking-\S+)/g) ?? []).join(" ") || null;
    }
    // First screen layout: two flexible columns side by side, or not.
    for (const m of s.matchAll(/grid-template-columns\s*:\s*([^;}]+)/gi)) {
      const tracks = m[1].trim().split(/\s+(?![^(]*\))/);
      if (tracks.length === 2 && tracks.every((t) => /fr/.test(t))) split = "two columns";
      else split ??= "no split";
    }
    if (/\b(?:\w+:)?grid-cols-2\b/.test(s)) split = "two columns";
    if (/background-clip\s*:\s*text|\bbg-clip-text\b/i.test(s)) effects.add("gradient text");
    if (/gradient\(|\bbg-gradient-to-/i.test(s.replace(/mask-image\s*:[^;]+/gi, ""))) effects.add("gradient");
    if (/blur\(\s*(?:[2-9]\d|\d{3})px|box-shadow\s*:[^;]*\b0\s+0\s+(?:[2-9]\d|\d{3})px/i.test(s)) effects.add("glow");
    if ([".css", ".scss"].includes(extname(file))) continue;
    const markup = s.replace(/<style[\s\S]*?<\/style>/gi, "");
    for (const m of markup.matchAll(/<h[12]\b[^>]*>([\s\S]*?)<\/h[12]>/gi)) {
      for (const w of m[1].replace(/<[^>]+>|\{[^}]*\}|&\w+;/g, " ").toLowerCase().match(/[\p{L}\d]{3,}/gu) ?? []) if (!COMMON.has(w)) words.add(w);
    }
    sections.push(...markup.split(/<section\b/i).slice(1).map(shape));
  }
  return {
    name: basename(path), fonts: [...fonts], palette: [base ?? "unknown ground", kind(hues)], type, layout: split,
    effects: effects.size ? [...effects].sort() : ["none"], words: [...words], lead: sections[0] ?? "unknown", sections,
  };
};

const share = (a, b) => (a.length && b.length ? a.filter((x) => b.includes(x)).length / Math.min(a.length, b.length) : null);
const order = (a, b) => {
  if (a.length < 2 || b.length < 2) return null;
  const t = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) t[i][j] = a[i - 1] === b[j - 1] ? t[i - 1][j - 1] + 1 : Math.max(t[i - 1][j], t[i][j - 1]);
  return t[a.length][b.length] / Math.max(a.length, b.length);
};

const equal = (a, b) => (a == null || b == null ? "unknown" : a === b ? "same" : "new");
const palette = (a, b) => {
  if (!a || !b) return "unknown";
  if (a[1] !== b[1]) return "new";
  return a[0].startsWith("unknown") || b[0].startsWith("unknown") || a[0] === b[0] ? "same" : "new";
};

export const compare = (a, b, fixed = []) => {
  const at = (n, limit) => (n === null ? "unknown" : n >= limit ? "same" : "new");
  const result = {
    fonts: at(share(a.fonts ?? [], b.fonts ?? []), 0.5),
    palette: palette(a.palette, b.palette),
    "headline type": equal(a.type, b.type),
    // Sharing an absence (no split, no effects) is not evidence of a shared look.
    layout: a.layout === "no split" && b.layout === "no split" ? "unknown" : equal(a.layout, b.layout),
    effects: a.effects?.join() === "none" && b.effects?.join() === "none" ? "unknown" : equal(a.effects?.join(", "), b.effects?.join(", ")),
    content: at(share(a.words ?? [], b.words ?? []), 0.35),
    // Two text-only openings, or two all-text pages, share an absence, not a look.
    "opening picture": [a.lead, b.lead].includes("unknown") || !a.lead || !b.lead || (a.lead === "text" && b.lead === "text") ? "unknown" : a.lead === b.lead ? "same" : "new",
    "section order": (a.sections ?? []).every((x) => x === "text") && (b.sections ?? []).every((x) => x === "text") ? "unknown" : at(order(a.sections ?? [], b.sections ?? []), 0.6),
  };
  for (const k of fixed) if (k in result) result[k] = "fixed by user";
  const same = Object.keys(result).filter((k) => result[k] === "same");
  return { a: a.name, b: b.name, result, same, tooClose: same.length >= 4 || (result["opening picture"] === "same" && same.length >= 3) };
};

const args = process.argv.slice(2);
if (process.argv[1]?.endsWith("fresh-check.mjs")) {
  const json = args.includes("--json"), save = args.includes("--save") ? args[args.indexOf("--save") + 1] : null;
  const fixed = args.includes("--fixed") ? (args[args.indexOf("--fixed") + 1] ?? "").split(",").map((x) => x.trim().replace(/-/g, " ")) : [];
  const paths = args.filter((x, i) => !x.startsWith("--") && !["--save", "--fixed"].includes(args[i - 1]));
  if (!paths.length || (paths.length === 1 && !save)) {
    console.error("fresh-check: give one path with --save <file>, or two or more paths to compare.");
    process.exit(2);
  }
  let looks;
  try { looks = paths.map(look); } catch (e) { console.error(`fresh-check: ${e.message}`); process.exit(2); }
  if (save) {
    writeFileSync(save, JSON.stringify({ ...looks[0], name: `${looks[0].name} (before)` }, null, 2));
    const l = looks[0];
    console.log(`fresh-check · saved today's look to ${save}\n  fonts: ${l.fonts.join(", ") || "none found"}\n  palette: ${l.palette.join(", ")}\n  headline type: ${l.type ?? "none found"}\n  layout: ${l.layout ?? "none found"}\n  effects: ${l.effects.join(", ")}\n  opens with: ${l.lead}\n  sections: ${l.sections.join(" → ") || "none found"}`);
  } else {
    const pairs = looks.flatMap((x, i) => looks.slice(i + 1).map((y) => compare(x, y, fixed)));
    if (json) console.log(JSON.stringify(pairs, null, 2));
    else {
      for (const p of pairs) {
        console.log(`${p.tooClose ? "WARN  too-close " : "OK    different "} ${p.a} ↔ ${p.b}\n      ${Object.entries(p.result).map(([k, v]) => `${k}: ${v}`).join(" · ")}`);
      }
      console.log(`fresh-check · ${pairs.length} comparison(s) · ${pairs.filter((p) => p.tooClose).length} WARN`);
    }
  }
}
