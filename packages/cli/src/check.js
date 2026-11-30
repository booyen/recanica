/**
 * recanica check — source-level predicates for the project's own system.
 *
 *   npx recanica check [paths…] [--json] [--warn] [--all]
 *
 * Blocking findings are objective defects (for example, a CSS variable defined from itself).
 * Everything else is advisory: evidence plus a concrete fix, never a house-style gate.
 * Exit code 1 on blockers only, so CI and pre-commit can gate without enforcing taste.
 *
 * Opt-outs, in order of preference:
 *   1. Fix the defect; for advice, follow the project's brief, tokens and decision log.
 *   2. Add `recanica-ignore` with a reason on the same line.
 *   3. recanica.config.json: { "rules": { "bold-weight": "off" }, "ignore": ["emails/**"] }
 */
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { COPY_RULES } from "./copy-rules.js";
import { globToRe, inScope, levelFor, loadConfig } from "./config.js";
import { guardRules } from "./decisions.js";
import { fileSlop, SLOP_LINE_RULES } from "./slop-list.js";

const SKIP_DIRS = new Set(["node_modules", ".next", ".nuxt", ".svelte-kit", ".turbo", ".git", "dist", "build", "out", "coverage", "generated", "__registry__", "vendor", "Pods", ".dart_tool"]);
const EXT = /\.(tsx|jsx|ts|js|mjs|vue|svelte|astro|html|php|erb|css|scss|dart|swift|kt)$/;
// Token sources are allowed to hold raw values.
// The component library itself is where raw elements belong; the hand-built rule applies to apps, pages and sections.
const COMPONENT_SOURCE = /packages\/ui\/src\/components\//;
// The files that define the rules quote the slop they catch.
const RULE_SOURCE = /(?:^|\/)(?:copy-rules|slop-list|check|slop)\.js$|(?:^|\/)docs\/SLOP\.md$/;
const TOKEN_FILE = /(recanica[_-]?tokens|RecanicaTokens|recanica\.css|variables\.css|tailwind-theme\.css|theme\.css|tokens\.(json|ts|js))$/i;

const HUES = "red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose|slate|gray|zinc|neutral|stone";
const UTIL = "bg|text|border|ring|fill|stroke|from|via|to|outline|divide|shadow|decoration|accent|caret|placeholder";

/** [id, level, pattern, message, fix] */
export const RULES = [
  // A custom property defined from itself (--ring: var(--ring)) is invalid; nothing that reads it can work.
  ["self-reference", "error", /(--[\w-]+)\s*:\s*var\(\s*\1\s*[,)]/,
    "CSS variable defined from itself", "point it at the value it should mirror, or delete it if it already is the project token"],
  ["hard-coded-color", "warn", /(?<![\w&-])#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})\b(?![\w-])/i,
    "Literal colour", "if the project uses tokens, map this value to a semantic token; a deliberate literal needs a reason"],
  ["hard-coded-color", "warn", /\b(?:rgba?|hsla?|oklch|oklab|lab|lch)\(\s*[\d.]/i,
    "Literal colour function", "if the project uses tokens, map this to a semantic token, or record why the literal stays"],
  ["arbitrary-color", "warn", new RegExp(`\\b(?:${UTIL})-\\[(?:#|rgb|hsl|oklch(?!\\(from))`, "i"),
    "Arbitrary colour utility", "use a project token when one exists; otherwise define the token instead of scattering literals"],
  ["palette-hue", "warn", new RegExp(`\\b(?:${UTIL})-(?:${HUES})-(?:50|[1-9]00|950)\\b`),
    "Framework palette colour", "use the project's semantic token; a palette class is fine when the project chose that palette"],
  ["bold-weight", "warn", /\bfont-(?:semibold|bold|extrabold|black)\b|font-weight\s*:\s*(?:[6-9]00|bold|bolder)\b|FontWeight\.(?:w[6-9]00|bold)\b|\.(?:semibold|bold|heavy|black)\b(?=\s*[),])|fontWeight\s*[:=]\s*["']?(?:[6-9]00|bold)/,
    "Heavy font weight", "use the project's type scale; bold is valid when the brief calls for it"],
  ["gradient", "warn", /\bbg-(?:gradient-to|linear|radial|conic)-|\b(?:linear|radial|conic)-gradient\(|LinearGradient\(|Brush\.(?:linear|radial)Gradient/,
    "Gradient", "check the brand direction: if gradients are not part of it, use a project surface token"],
  ["arbitrary-radius", "warn", /\brounded(?:-[trblse]{1,2})?-\[[^\]]+\]/,
    "Arbitrary radius", "use the project's radius token, or keep the value deliberately with a reason"],
  ["arbitrary-spacing", "warn", /\b(?:p|px|py|pt|pb|pl|pr|m|mx|my|mt|mb|ml|mr|gap|gap-x|gap-y|space-x|space-y)-\[\d+px\]/,
    "Arbitrary pixel spacing", "use the project's spacing scale or container rhythm; a literal is fine with a reason"],
  ["structure", "warn", /<h[123]\b[^>]*className="[^"]*\btext-(?:display-(?:sm|md|lg)|title|heading)\b/,
    "Hand-made page structure", "if the project has heading/section parts, use them so rhythm stays in one place"],
  // An element carrying an rc-* class IS the part in stacks without React (HTML, Vue, Svelte, Astro, Angular).
  ["hand-built", "warn", /<(?:button|input|select|textarea|table)\b(?![^>]*recanica-ignore)(?![^>]*\bclass(?:Name)?=["'{`][^"'}`]*\brc-[a-z])/,
    "Hand-built element", "reuse the project's part if one exists; otherwise add one part in the project's system"],
  ["hand-built", "warn", /className="[^"]*\brounded-(?:xl|2xl) border\b[^"]*\bp-(?:\d|panel|inset)/,
    "Hand-made card", "reuse the project's surface/card part before styling another bordered div"],
  ["uppercase-label", "warn", /\buppercase\b(?=[^"'`]*tracking-(?:wide|wider|widest))/,
    "Shouty uppercase label", "use the project's voice; sentence case is the default when the brief is silent"],
  // Generated-UI defaults. Advisory always: the project may choose any of them deliberately.
  ["design-slop", "warn", /\bbackdrop-blur\S*[^"'`]*\bbg-[\w-]+\/(?:5|[1-4]0)\b|\bbg-[\w-]+\/(?:5|[1-4]0)\b[^"'`]*\bbackdrop-blur/,
    "Glass card", "check whether glass is in the project's language; if not, use a project surface token"],
  ["design-slop", "warn", /\bshadow-\[0_0_\d{2,}px|box-shadow\s*:\s*0(?:px)? 0(?:px)? \d{2,}px|drop-shadow-\[0_0_/,
    "Glow", "check whether glow is in the project's language; shadows usually belong on floating layers"],
  ["design-slop", "warn", /\babsolute\b[^"'`]*\bblur-(?:2xl|3xl|\[\d{2,}px\])|\bblur-(?:2xl|3xl|\[\d{2,}px\])[^"'`]*\babsolute\b/,
    "Decorative blur blob", "remove it if it hides information; keep it when the brief asks for it"],
  ["design-slop", "warn", /\bbg-clip-text\b|background-clip\s*:\s*text/,
    "Gradient or clipped text", "check contrast against every gradient stop before shipping"],
  ["design-slop", "warn", /(?![©®™])\p{Extended_Pictographic}/u,
    "Emoji as decoration or icon", "use the project's icon set, or no icon; emoji is fine when the brief calls for it"],
  ["design-slop", "warn", /\bSparkles(?:Icon)?\b/,
    "The AI sparkle", "name what the feature does, or use an icon the project chose"],
  ["design-slop", "warn", /\banimate-(?:bounce|ping|pulse|spin)\b(?![^"'`]*(?:skeleton|loader|spinner))/,
    "Decorative motion", "motion should explain a change and respect reduced-motion preferences"],
  ["design-slop", "warn", /\bshadow-(?:xl|2xl)\b/,
    "Heavy shadow on a surface", "check the project's depth model; floating layers may need it"],
  // Copy rules come from copy-rules.js. Placeholders block; generic phrasing is advice.
  ...COPY_RULES.map(([re, msg, level]) => ["copy", level, re, msg, "say what actually happens, with a number or a real noun"]),
  // The AI-slop list (slop-list.js): generated defaults that are reported, never enforced.
  ...SLOP_LINE_RULES,
];
// Slop rules the component library is exempt from: parts own their own borders, motion and icon sizes.
const PART_EXEMPT = new Set(["accent-border", "transition-all", "hover-zoom", "icon-tile", "title-case", "numbered-label"]);

/** Lines that are code structure, not UI: imports, and comment-only lines are skipped for copy rules. */
const isComment = (line) => /^\s*(\/\/|\*|\/\*|#(?!\w)|<!--)/.test(line);

export function check(root, paths, { all = false } = {}) {
  const cfg = loadConfig(root);
  const ignores = cfg.ignore.map(globToRe);
  const files = [];
  const walk = (abs) => {
    let st;
    try { st = statSync(abs); } catch { return; }
    const rel = relative(root, abs) || ".";
    if (ignores.some((re) => re.test(rel))) return;
    if (st.isDirectory()) {
      for (const f of readdirSync(abs)) if (!SKIP_DIRS.has(f) && !f.startsWith(".")) walk(join(abs, f));
    } else if (EXT.test(abs) && !TOKEN_FILE.test(abs) && !RULE_SOURCE.test(abs) && st.size < 512_000) files.push(abs);
  };
  (paths.length ? paths : ["."]).forEach((p) => walk(join(root, p)));

  const hits = [];
  // Decision-log globs are relative to the config's folder; so are file paths here when run from the project root.
  const guards = guardRules(cfg);
  for (const abs of files) {
    const rel = relative(root, abs);
    const lines = readFileSync(abs, "utf8").split("\n");
    lines.forEach((line, i) => {
      if (line.includes("recanica-ignore") || /^\s*import\b/.test(line)) return;
      for (const [id, defLevel, re, msg, fix] of RULES) {
        const set = levelFor(cfg, id, rel);
        const level = set === "must" ? "error" : set === "should" ? "warn" : set ?? defLevel;
        if (level === "off") continue;
        if ((id === "copy" || id === "design-slop") && isComment(line)) continue;
        if (id === "design-slop" && /\.(css|scss)$/.test(abs) && /Pictographic|Sparkles/.test(re.source)) continue;
        // The component library is where floating layers and loading states live; the rules are for pages that use it.
        if (id === "design-slop" && /shadow-\(\?:xl|animate-/.test(re.source) && (COMPONENT_SOURCE.test(abs) || /tooltip|popover|dropdown|menu|dialog|toast|sheet|z-50/i.test(line))) continue;
        if (PART_EXEMPT.has(id) && COMPONENT_SOURCE.test(abs)) continue;
        if (id === "accent-border" && /<blockquote\b|\bblockquote\b/.test(line)) continue; // a quote's rule is typography, not a card
        if ((id === "title-case" || id === "numbered-label") && (/\.(css|scss)$/.test(abs) || isComment(line))) continue;
        if (id === "hand-built" && (COMPONENT_SOURCE.test(abs) || abs.endsWith(".html"))) continue; // plain HTML uses the rc-* CSS package
        if (id === "hard-coded-color" && (isComment(line) || /\bmeta\b.*theme-color|<svg|xmlns/.test(line))) continue;
        const m = line.match(re);
        // "#1042" style ticket/issue numbers are not colours.
        if (m && id === "hard-coded-color" && /^#\d{1,4}$/.test(m[0])) continue;
        if (m) hits.push({ file: rel, line: i + 1, col: (m.index ?? 0) + 1, rule: id, level, message: msg, match: m[0].trim(), fix });
      }
      // Project rules from the decision log: each active entry with a pattern guard (traps fail, decisions report).
      for (const g of guards) {
        if (!g.files.test(rel)) continue;
        const set = cfg.explicitRules[g.id];
        const level = set === "off" ? "off" : set === "must" ? "error" : set === "should" ? "warn" : g.level;
        if (level === "off") continue;
        const m = line.match(g.re);
        if (m) hits.push({ file: rel, line: i + 1, col: (m.index ?? 0) + 1, rule: g.id, level, message: g.message, match: m[0].trim(), fix: g.fix });
      }
    });
    // Slop one line can't show: eyebrows above headings, pills everywhere, everything centred, one crowded page.
    if (!COMPONENT_SOURCE.test(abs) && !/\.(css|scss)$/.test(abs)) {
      for (const f of fileSlop(rel, lines)) {
        const set = levelFor(cfg, f.rule, rel);
        const level = set === "must" ? "error" : set === "should" ? "warn" : set === "off" ? "off" : "warn";
        if (level !== "off") hits.push({ file: rel, line: f.line, col: 1, rule: f.rule, level, message: f.message, match: f.match, fix: f.fix });
      }
    }
  }
  // Repetition: the same long utility string in 3+ places means a part is missing, whatever it looks like.
  // Shape-specific rules only catch shapes we've already seen; this catches the next one too.
  const repeatLevel = cfg.rules["repeated-classes"] === "must" ? "error" : cfg.rules["repeated-classes"] === "off" ? "off" : "warn";
  if (repeatLevel !== "off") {
    const seen = new Map();
    for (const abs of files) {
      if (COMPONENT_SOURCE.test(abs) || !/\.(tsx|jsx|vue|svelte|astro|html|php|erb)$/.test(abs)) continue;
      readFileSync(abs, "utf8").split("\n").forEach((line, i) => {
        if (line.includes("recanica-ignore")) return;
        for (const m of line.matchAll(/class(?:Name)?="([^"{}$]+)"/g)) {
          const tokens = m[1].trim().split(/\s+/);
          if (tokens.length < 5) continue;
          const key = [...tokens].sort().join(" ");
          if (!seen.has(key)) seen.set(key, []);
          seen.get(key).push({ file: relative(root, abs), line: i + 1, col: (m.index ?? 0) + 1, match: m[1].slice(0, 70) });
        }
      });
    }
    for (const [, uses] of seen) {
      // A section and its starter-template copy (same file name) are one source distributed twice, not two decisions.
      const sources = new Set(uses.map((u) => u.file.split("/").pop() + ":" + u.match));
      if (uses.length < 3 || new Set(uses.map((u) => u.file.split("/").pop())).size < 2 && sources.size < 3) continue;
      if (new Set(uses.map((u) => u.file.split("/").pop())).size < 3 && uses.every((u, _, a) => a.filter((x) => x.file.split("/").pop() === u.file.split("/").pop()).length >= 1) && new Set(uses.map((u) => u.file.split("/").pop() + "@" + u.line)).size < 3) continue;
      for (const u of uses) hits.push({ ...u, rule: "repeated-classes", level: repeatLevel,
        message: `Repeated class string (${uses.length}× in the codebase)`, fix: "a shared part may be missing: add one part in the project's system, then use it everywhere it applies" });
    }
  }
  // Accepted deviations for files: recanica.config.json "allow" entries with a "file" glob (should-rules only;
  // must-rules can't be allowed away). E.g. gradient art: { "rule": "gradient", "file": "src/art/**", "reason": "…" }.
  const fileAllows = cfg.allow.filter((a) => a.file).map((a) => ({ ...a, re: globToRe(a.file) }));
  const accepted = [];
  const kept = hits.filter((h) => {
    if (h.level === "error") return true;
    const a = fileAllows.find((x) => x.rule === h.rule && x.re.test(h.file));
    if (a) { accepted.push({ ...h, reason: a.reason }); return false; }
    return true;
  });
  // Guest projects: outside the UI scope, findings are advice for the humans who own that code. They never fail the build.
  const advisory = [];
  const owned = kept.filter((h) => {
    if (h.file === "recanica.config.json" || inScope(cfg, h.file)) return true;
    advisory.push({ ...h, level: "advisory" });
    return false;
  });
  // A short brief is useful, not mandatory. Report it once so a resumed agent knows where the project decisions live.
  if (cfg.exists && !cfg.project && !(cfg.explicitRules.brief === "off"))
    owned.push({ file: "recanica.config.json", line: 1, col: 1, rule: "brief", level: cfg.explicitRules.brief === "must" ? "error" : "warn",
      message: "No project brief recorded", match: "project", fix: "capture purpose, readers, main action, brand direction, stack, scope and done condition in a project-owned file; `npx recanica kickoff` can help, but is not required" });
  return { files: files.length, hits: owned, accepted, advisory };
}

export function runCheck(root, args, flags, log) {
  const { files, hits, accepted = [], advisory = [] } = check(root, args, { all: !!flags.all || !!flags.warn });
  const errors = hits.filter((h) => h.level === "error");
  if (flags.json) {
    process.stdout.write(JSON.stringify({ files, errors: errors.length, warnings: hits.length - errors.length, accepted: accepted.length, advisory: advisory.length, hits, acceptedHits: accepted, advisoryHits: advisory }, null, 2) + "\n");
  } else {
    for (const h of hits) log(`${h.level === "error" ? "✗" : "!"} ${h.file}:${h.line}:${h.col}  ${h.message}: “${h.match}”\n    → ${h.fix}  [${h.rule}]`);
    if (advisory.length) {
      const byFile = new Map();
      for (const h of advisory) byFile.set(h.file, (byFile.get(h.file) ?? 0) + 1);
      log(`\nOutside the UI scope (advice, not yours to change; raise the useful ones in docs/ui/PROPOSALS.md):`);
      for (const [f, n] of [...byFile].sort((a, b) => b[1] - a[1]).slice(0, flags.all ? 999 : 10)) log(`  · ${f}  ${n} finding${n > 1 ? "s" : ""}`);
    }
    log(`\nrecanica check: ${files} files · ${errors.length} must-fix · ${hits.length - errors.length} advisory (record a reason to override)${accepted.length ? ` · ${accepted.length} accepted (recanica.config.json "allow")` : ""}${advisory.length ? ` · ${advisory.length} advisory (outside scope)` : ""}`);
    if (errors.length) log("Fix the defect, or record a suppression with `recanica-ignore: <reason>` on the line. Rules: npx recanica rules");
  }
  return errors.length && !flags.warn ? 1 : 0;
}
