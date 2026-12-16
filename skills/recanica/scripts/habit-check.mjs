#!/usr/bin/env node
/**
 * Recanica habit check (zero dependencies, Node 20+). Each default is a warning; a STACK of three
 * or more unexplained defaults on one page is a FAIL (`habit-stack`, exit 1): it means nobody chose the look.
 * Any single default is fine when the brief, the brand or the studied references call for it. Say why, and it stops counting.
 *   WARN habit-warm-ground     page or section background is a pale warm tone (cream, beige, paper)
 *   WARN habit-serif-headline  h1/h2 set in a serif
 *   WARN habit-gradient-text / habit-ai-gradient / habit-glass / habit-glow / habit-bounce / habit-layout-animation
 *   WARN habit-caps-labels / habit-default-font / habit-emoji-icons / habit-generic-alt / habit-copy-tics
 *   (each names a common AI-made default, references/slop.md; silenced by a Habits: line naming it with its source)
 *   WARN habit-accent-border   a coloured top/side bar on a rounded card (the border-top/left/right 3px+ or inset-shadow stripe)
 * Supported (no warning) when DESIGN.md has a `Habits:` line naming it with its source, e.g.
 *   - Habits: warm ground (client palette); serif headlines (3 of 8 references)
 * or the file carries <!-- recanica-allow: habit (reason) -->.
 * Usage: node scripts/habit-check.mjs <dir|file.html> [--design DESIGN.md] [--json]
 */
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, extname, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const SERIFS = /^(georgia|times|times new roman|playfair|fraunces|cormorant|lora|merriweather|source serif|eb garamond|garamond|libre baskerville|baskerville|dm serif|newsreader|instrument serif|crimson|spectral|pt serif|noto serif|cambria|palatino|bodoni|tiempos|canela|gt sectra)/i;
const HABIT_RULES_NOTE = "habit-stack counts how many of these defaults a page uses without a stated reason";

export const listFiles = (root) => (function walk(p) {
  if (statSync(p).isFile()) return [".html", ".css"].includes(extname(p)) ? [p] : [];
  return readdirSync(p, { withFileTypes: true }).flatMap((e) => (e.name === "node_modules" || e.name === ".git" ? [] : walk(join(p, e.name))));
})(root);

/** The Habits: line of the DESIGN.md beside (or above) the target, or "". */
export function habitsFor(base, designArg = null) {
  const designPath = designArg ? resolve(designArg) : [join(base, "DESIGN.md"), join(base, "..", "DESIGN.md")].find(existsSync);
  return designPath && existsSync(designPath) ? (readFileSync(designPath, "utf8").match(/^\s*[-*]?\s*Habits\s*:(.*)$/im)?.[1] ?? "") : "";
}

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

/** Warnings for each default a page uses without a stated reason. */
export function scanHabits(files, habitsLine) {
const warns = [];
for (const file of files) {
  const src = readFileSync(file, "utf8");
  if (/recanica-allow:\s*habit\s*\(/i.test(src)) continue;
  const css = extname(file) === ".css" ? src : [...src.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)].map((m) => m[1]).join("\n");
  const vars = Object.fromEntries([...css.matchAll(/(--[\w-]+)\s*:\s*([^;}]+)/g)].map((m) => [m[1], m[2].trim()]));
  const resolveVar = (v) => v.replace(/var\((--[\w-]+)[^)]*\)/g, (_, n) => vars[n] ?? "");
  let warmSeen = false, serifSeen = false, accentSeen = false;
  for (const [, sel, body] of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const selector = sel.trim();
    const line = src.slice(0, src.indexOf(selector)).split("\n").length;
    const bg = resolveVar(body.match(/(?:^|;)\s*background(?:-color)?\s*:\s*([^;]+)/i)?.[1] ?? "").trim().match(/#[0-9a-f]{3,6}\b|rgba?\([^)]*\)/i)?.[0];
    if (!warmSeen && bg && /(^|[\s,])(html|body|main|section|header|footer|\.(?:hero|band|section|page|bg|surface)[\w-]*|:root)(?=[\s,:.\[]|$)/i.test(selector) && warm(bg)) {
      warmSeen = true;
      if (!/warm|cream|beige|paper|ivory|sand/i.test(habitsLine)) warns.push({ file, line, rule: "habit-warm-ground", msg: `Pale warm ground (${bg}) on “${selector.slice(0, 40)}”. Is it from the brand, the brief or the references? If so, name it in DESIGN.md: Habits: warm ground (source).` });
    }
    const radius = parseFloat(body.match(/(?:^|;)\s*border-radius\s*:\s*([\d.]+)(?:px|rem|em)?/i)?.[1] ?? "0") * (/rem|em/i.test(body.match(/border-radius\s*:\s*[\d.]+(\w*)/i)?.[1] ?? "") ? 16 : 1);
    const bar = body.match(/(?:^|;)\s*border-(?:top|left|right)\s*:\s*([3-9]|\d{2,})px\s+solid\s+[^;]+/i) || body.match(/box-shadow\s*:\s*inset\s+(?:[3-9]|\d{2,})px\s+0\s+0[^;]*|box-shadow\s*:\s*inset\s+0\s+(?:[3-9]|\d{2,})px\s+0[^;]*/i);
    if (!accentSeen && bar && radius >= 6 && !/\b(?:blockquote|hr|table|td|th|li)\b/i.test(selector)) {
      accentSeen = true;
      if (!/accent.?border|card bar/i.test(habitsLine)) warns.push({ file, line, rule: "habit-accent-border", msg: `A coloured bar on the edge of a rounded card (“${selector.slice(0, 40)}”). It is a common AI-made card style. Separate cards by spacing, weight or a full 1px border instead, or name it in DESIGN.md: Habits: accent border (source).` });
    }
    if (!serifSeen && /(^|[\s,])h[12]\b/i.test(selector)) {
      const fam = resolveVar(body.match(/font-family\s*:\s*([^;]+)/i)?.[1] ?? "").split(",").map((f) => f.replace(/["']/g, "").trim());
      if (fam[0] && (SERIFS.test(fam[0]) || (fam.at(-1) === "serif" && !fam.includes("sans-serif")))) {
        serifSeen = true;
        if (!/serif/i.test(habitsLine)) warns.push({ file, line, rule: "habit-serif-headline", msg: `Serif headline (${fam[0]}). Do the brief or the studied references use one? If so, name it in DESIGN.md: Habits: serif headlines (source).` });
      }
    }
  }
  // More common AI defaults (references/slop.md). One warning per rule per file.
  const said = (re) => re.test(habitsLine);
  const flag = (rule, ok, msg) => { if (!said(ok)) warns.push({ file, line: 1, rule, msg }); };
  const rules = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((m) => ({ sel: m[1].trim(), body: m[2] }));
  const count = (re) => rules.filter((r) => re.test(r.body)).length;
  if (/background-clip\s*:\s*text/i.test(css) && /(?:linear|radial|conic)-gradient/i.test(css)) flag("habit-gradient-text", /gradient text/i, "Gradient fill on text. It adds decoration, not meaning. Use one solid colour, and let size and weight carry emphasis.");
  const purple = [...css.matchAll(/(?:linear|radial|conic)-gradient\([^;]*?\)(?=\s*[;,}]|\s*!)/gi)].some((g) => [...g[0].matchAll(/#[0-9a-f]{3,6}\b|rgba?\([^)]*\)/gi)].map((c) => hsl(c[0])).filter((x) => x && x.s > 0.35 && x.h >= 235 && x.h <= 300).length >= 2);
  if (purple) flag("habit-ai-gradient", /purple|indigo|violet|ai gradient/i, "A violet-to-blue gradient, the stock “AI product” colour story. Take the palette from this brand or subject instead.");
  if (count(/backdrop-filter\s*:\s*blur|-webkit-backdrop-filter\s*:\s*blur/i) >= 3) flag("habit-glass", /glass/i, "Frosted glass on three or more elements. It hurts legibility and looks generic. Use solid surfaces, glass only where a layer really sits over content.");
  if (count(/box-shadow\s*:[^;]*0\s+0\s+(?:[2-9]\d|1\d\d)px[^;]*(?:#[0-9a-f]{3,6}|rgba?\([^)]*\))/i) >= 2) flag("habit-glow", /glow|neon/i, "Glowing coloured halos on several elements, the stock “AI dashboard” look. Use restrained elevation, or no glow.");
  if ([...css.matchAll(/cubic-bezier\(\s*[-\d.]+\s*,\s*([-\d.]+)\s*,\s*[-\d.]+\s*,\s*([-\d.]+)\s*\)/gi)].some((m) => +m[1] > 1 || +m[2] > 1 || +m[1] < -0.5) || /\b(?:bounce|elastic)\b\s*[;)]/i.test(css)) flag("habit-bounce", /bounce|elastic/i, "Bounce or elastic easing feels dated. Use a short, smooth ease-out for state changes.");
  if (/transition\s*:[^;]*\b(?:width|height|padding|margin|top|left)\b/i.test(css) || /transition-property\s*:[^;]*\b(?:width|height|padding|margin)\b/i.test(css)) flag("habit-layout-animation", /layout animation/i, "Animating width, height, padding or margin makes the page jump and costs speed. Animate transform and opacity.");
  if (count(/text-transform\s*:\s*uppercase/i) >= 4) flag("habit-caps-labels", /caps|uppercase/i, "Uppercase on four or more kinds of text (labels, nav, small headings). Reserve it for one purpose, or use weight and size.");
  const fam = resolveVar(rules.find((r) => /^(?:html|body|:root|\*)$/i.test(r.sel.split(",")[0].trim()) && /font-family/i.test(r.body))?.body.match(/font-family\s*:\s*([^;]+)/i)?.[1] ?? "").split(",")[0].replace(/["']/g, "").trim();
  if (/^(inter|roboto|arial|open sans|system-ui|-apple-system|segoe ui|poppins|space grotesk|geist)$/i.test(fam)) flag("habit-default-font", /default font|inter|roboto|poppins|geist|space grotesk|font/i, `Body text in ${fam}, the font AI tools reach for. Is it a choice for these readers? If it is the brand's or user's font, name it: Habits: default font (source).`);
  const html = extname(file) === ".css" ? "" : src.replace(/<script\b[\s\S]*?<\/script>|<style\b[\s\S]*?<\/style>|<!--[\s\S]*?-->/gi, " ");
  const text = html.replace(/<[^>]+>/g, " ").replace(/&[a-z#0-9]+;/gi, " ").replace(/\s+/g, " ");
  const words = text.split(" ").filter(Boolean).length;
  if ((text.match(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu) ?? []).length >= 3) flag("habit-emoji-icons", /emoji/i, "Emoji used as icons or bullets. Use real icons from one set, or none.");
  if ([...html.matchAll(/<img\b[^>]*\balt\s*=\s*["']([^"']*)["']/gi)].some((m) => /^(?:image|photo|picture|icon|logo|img|team|diverse team|happy customer|hero|banner)$/i.test(m[1].trim()))) flag("habit-generic-alt", /alt/i, "Generic alt text (“image”, “team”, “happy customer”). Describe what this picture shows, or alt=\"\" if it is decoration.");
  const dashes = (text.match(/—/g) ?? []).length;
  const tics = (text.match(/\b(?:no \w+\.\s+no \w+\.\s+just|not (?:just|only) [^.,;]{2,40}[,;—-]\s*(?:it['’]s|but)|in today['’]s|fast-paced world|the question no one asked|welcome to)\b/gi) ?? []).length;
  if (words > 60 && (dashes / words > 0.02 || tics >= 1)) flag("habit-copy-tics", /copy tic|em.?dash/i, `Copy reads as machine-written (${dashes} em dashes in ${words} words${tics ? ", stock phrasing" : ""}). Use full stops and plain sentences, and cut stock openers and “not X, it’s Y” framing.`);
}
return warns;
}

/** How many distinct defaults a single file stacks up. Three or more is a page nobody designed. */
export function stacked(warns) {
  const byFile = new Map();
  for (const w of warns) byFile.set(w.file, new Set([...(byFile.get(w.file) ?? []), w.rule]));
  return [...byFile].filter(([, rules]) => rules.size >= 3).map(([file, rules]) => ({ file, rules: [...rules] }));
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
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
const files = listFiles(root);
const base = statSync(root).isDirectory() ? root : dirname(root);
const warns = scanHabits(files, habitsFor(base, designArg));
const stack = stacked(warns);
for (const st of stack) warns.push({ file: st.file, line: 1, rule: "habit-stack", msg: `${st.rules.length} defaults stacked without a reason (${st.rules.join(", ")}). A page nobody designed: take the look from the brief, the brand or the studied references, or name each with its source in DESIGN.md: Habits: ...` });

const SERIFS = /^(georgia|times|times new roman|playfair|fraunces|cormorant|lora|merriweather|source serif|eb garamond|garamond|libre baskerville|baskerville|dm serif|newsreader|instrument serif|crimson|spectral|pt serif|noto serif|cambria|palatino|bodoni|tiempos|canela|gt sectra)/i;

if (json) console.log(JSON.stringify({ warnCount: warns.length, stacked: stack, warns }, null, 2));
else {
  for (const w of warns) console.log(`${w.rule === "habit-stack" ? "FAIL" : "WARN"}  ${w.file}:${w.line}  [${w.rule}] ${w.msg}`);
  console.log(`recanica habit-check · ${files.length} file(s) · ${warns.length - stack.length} WARN · ${stack.length} FAIL (only a stack of three or more defaults fails)`);
}
process.exitCode = stack.length ? 1 : 0;
}
