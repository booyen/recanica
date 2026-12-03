#!/usr/bin/env node
/**
 * Recanica v3 Under-the-Rack Guard (zero dependencies, Node 20+).
 * Usage: node scripts/audit.mjs <target-file-or-dir>
 * Exit 0 = PASS, Exit 1 = FAIL (must fix before presenting to user).
 *
 * Stylistic rules may be explicitly waived for a documented reference motif:
 *   <!-- recanica-allow: ai-numbering (Polar.sh reference motif) -->
 * Accessibility, dead-link, and fake-proof rules can NEVER be waived.
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { extname, join, relative, resolve } from "node:path";

const EXTS = new Set([".html", ".astro", ".tsx", ".jsx", ".vue", ".svelte", ".css"]);
const IGNORE_DIRS = new Set(["node_modules", "dist", ".next", ".astro", ".git", ".turbo", "build", "coverage"]);
const WAIVABLE = new Set(["ai-numbering", "eyebrow-above-headline", "border-stripe-slop", "ai-hype-copy"]);

function collectFiles(target) {
  const stat = statSync(target);
  if (stat.isFile()) return EXTS.has(extname(target)) ? [target] : [];
  const out = [];
  for (const entry of readdirSync(target, { withFileTypes: true })) {
    if (IGNORE_DIRS.has(entry.name)) continue;
    const full = join(target, entry.name);
    if (entry.isDirectory()) out.push(...collectFiles(full));
    else if (EXTS.has(extname(entry.name))) out.push(full);
  }
  return out;
}

function getWaivedRules(src) {
  const waived = new Set();
  const re = /recanica-allow:\s*([a-z0-9-]+)\s*\(([^)]{3,})\)/gi;
  let m;
  while ((m = re.exec(src))) {
    if (WAIVABLE.has(m[1])) waived.add(m[1]);
  }
  return waived;
}

const FAIL_RULES = [
  {
    id: "ai-numbering",
    re: /(?:^|[\s>"'`])0[1-9]\s*(?:\/|\/\/)\s*[A-Z][A-Z\s&-]{2,}|>\s*0[1-9]\s*</gm,
    msg: "AI section/card numbering cliché ('01 / LABEL' or standalone '01', '02')",
    fix: "Remove '01'/'02' numbering, or add <!-- recanica-allow: ai-numbering (reason) --> if an intentional reference motif.",
  },
  {
    id: "ai-hype-copy",
    re: /\b(?:seamless(?:ly)?|unlock|elevate|leverage|empower|supercharge|streamline|next-gen|cutting-edge|game-changer|delve|on autopilot)\b/gi,
    msg: "AI hype word",
    fix: "Replace with concrete nouns and verbs describing what actually happens.",
  },
  {
    id: "ai-copy-formula",
    re: /\b(?:zero bloat|zero friction|zero re-explaining|in today'?s\b|not just [^,.]+,\s*it'?s|in minutes,\s*not months|(?:built|engineered|designed) for (?:the )?(?:real|exact|modern|way))\b/gi,
    msg: "Formulaic AI copywriting cliché",
    fix: "Rewrite plainly in a human engineer-to-peer voice.",
  },
  {
    id: "eyebrow-above-headline",
    re: /<(?:p|div|span)[^>]*class\s*=\s*["'][^"']*(?:eyebrow|kicker|badge|pill)[^"']*["'][^>]*>[^<]{1,80}<\/(?:p|div|span)>\s*<h[12]\b/gis,
    msg: "Small eyebrow/badge text stacked on top of a headline",
    fix: "Remove the eyebrow above <h1>/<h2> and let the headline stand on its own.",
  },
  {
    id: "fake-proof",
    re: /\b(?:lorem ipsum|10,000\+|99\.9% satisfaction|acme corp|techflow)\b/gi,
    msg: "Placeholder or fabricated social proof",
    fix: "Use real repo/product facts or omit the claim ([NEED REAL: ...]).",
  },
  {
    id: "spec-leakage",
    re: /\b(?:(?:REQ|FR|NFR|URS|SRS|PRD)[-_]\d+(?:\.\d+)*|as per (?:the )?(?:URS|SRS|PRD|spec|requirements?)|per (?:URS|SRS|PRD)\s+(?:section|§))\b/gi,
    msg: "Requirements/spec document leakage inside visible UI (URS/SRS/PRD ID or reference)",
    fix: "Remove internal requirement IDs and spec notes; keep only copy a real end-user sees in production.",
  },
  {
    id: "border-stripe-slop",
    re: /\b(?:border-l-4|border-left:\s*[3-9]px\s+solid)\b/g,
    msg: "Decorative thick left-border stripe on card",
    fix: "Use spacing proximity, subtle 1px full borders, or typography weight instead.",
  },
  {
    id: "dead-link",
    re: /href\s*=\s*["']\s*#?\s*["']/g,
    msg: "Dead link (href='#' or empty)",
    fix: "Point to a real destination or use a <button type='button'> for actions.",
  },
];

const WARN_RULES = [
  {
    id: "vague-cta",
    re: />\s*(?:Learn more|Click here|Read more|Get started)\s*</gi,
    msg: "Vague CTA label",
    fix: "Name the exact action (e.g. 'Copy install command', 'Inspect source').",
  },
  {
    id: "pure-black",
    re: /background(?:-color)?\s*:\s*#000(?:000)?\b/gi,
    msg: "Pure #000000 background glare",
    fix: "Use rich off-black/charcoal (#090a0d–#141418) unless strictly required.",
  },
];

function lineOf(text, idx) {
  return text.slice(0, idx).split("\n").length;
}

const targetArg = process.argv[2] ?? ".";
const root = resolve(process.cwd(), targetArg);
let files = [];
try {
  files = collectFiles(root);
} catch (err) {
  console.error(`recanica audit: cannot read "${targetArg}" (${err.message})`);
  process.exit(1);
}

if (!files.length) {
  console.log(`recanica audit: no UI files found under ${targetArg}`);
  process.exit(0);
}

const fails = [];
const warns = [];
const mockupSignatures = [];

for (const file of files) {
  const rel = relative(process.cwd(), file);
  const ext = extname(file);
  const src = readFileSync(file, "utf8");
  const isMarkup = ext !== ".css";
  const waived = getWaivedRules(src);

  for (const r of FAIL_RULES) {
    if (waived.has(r.id)) continue;
    r.re.lastIndex = 0;
    let m;
    while ((m = r.re.exec(src))) {
      fails.push({ file: rel, line: lineOf(src, m.index), rule: r.id, match: m[0].trim().slice(0, 48), msg: r.msg, fix: r.fix });
    }
  }

  for (const r of WARN_RULES) {
    r.re.lastIndex = 0;
    let m;
    while ((m = r.re.exec(src))) {
      warns.push({ file: rel, line: lineOf(src, m.index), rule: r.id, match: m[0].trim().slice(0, 48), msg: r.msg, fix: r.fix });
    }
  }

  // Under-the-rack: outline: none without focus-visible
  if (/outline\s*:\s*(?:none|0)\b|outline-none\b/.test(src) && !/focus-visible/.test(src)) {
    fails.push({
      file: rel,
      line: lineOf(src, src.search(/outline\s*:\s*(?:none|0)\b|outline-none\b/)),
      rule: "missing-focus-visible",
      match: "outline: none",
      msg: "Focus outline removed without a :focus-visible replacement",
      fix: "Add a high-contrast :focus-visible outline or ring.",
    });
  }

  // Check reduced-motion in standalone CSS OR inline <style> blocks
  const styleText = isMarkup
    ? (src.match(/<style\b[^>]*>[\s\S]*?<\/style>/gi) ?? []).join("\n")
    : src;
  if (styleText && /(?:@keyframes|transition\s*:)/.test(styleText) && !/prefers-reduced-motion/.test(styleText)) {
    warns.push({
      file: rel,
      line: 1,
      rule: "missing-reduced-motion",
      match: "transition/@keyframes",
      msg: "CSS animations/transitions without @media (prefers-reduced-motion: reduce)",
      fix: "Add @media (prefers-reduced-motion: reduce) to disable non-essential motion.",
    });
  }

  if (isMarkup) {
    // <img> missing alt
    const imgRe = /<img\b[^>]*>/gi;
    let m;
    while ((m = imgRe.exec(src))) {
      if (!/\balt\s*=/.test(m[0])) {
        fails.push({ file: rel, line: lineOf(src, m.index), rule: "img-missing-alt", match: m[0].slice(0, 48), msg: "<img> missing alt attribute", fix: "Add descriptive alt text or alt='' for decorative images." });
      }
    }

    // Duplicate IDs in same file
    const ids = new Map();
    const idRe = /\bid\s*=\s*["']([^"']+)["']/g;
    while ((m = idRe.exec(src))) {
      const id = m[1];
      if (ids.has(id)) {
        fails.push({ file: rel, line: lineOf(src, m.index), rule: "duplicate-id", match: `id="${id}"`, msg: `Duplicate id "${id}"`, fix: "Make every id unique within the document." });
      }
      ids.set(id, true);
    }

    // Visual substance check & smarter layout topology fingerprint
    const looksLikePage = /<main\b|<h1\b/i.test(src);
    if (looksLikePage) {
      const hasSvg = /<svg\b/i.test(src);
      const hasPre = /<pre\b/i.test(src);
      const hasImg = /<img\b|<canvas\b/i.test(src);
      if (hasPre && !hasSvg && !hasImg) {
        warns.push({
          file: rel,
          line: 1,
          rule: "text-box-only",
          match: "<pre> without <svg>/visual artifact",
          msg: "Page relies on <pre> text boxes with no SVG diagram, iconography, or visual artifact",
          fix: "Add an interactive diagram, backdrop plate, layered product UI, or real visual focal point.",
        });
      }
      const h2Count = (src.match(/<h2\b/gi) ?? []).length;
      const sectionCount = (src.match(/<section\b/gi) ?? []).length;
      const layoutCues = [
        /bento/i.test(src) ? "bento" : "",
        /split|aside|sidebar/i.test(src) ? "split" : "",
        /role\s*=\s*["']tablist["']|tab-btn/i.test(src) ? "tabs" : "",
        /accordion|<details\b/i.test(src) ? "acc" : "",
        /<table\b/i.test(src) ? "tbl" : "",
      ].filter(Boolean).join(",");
      mockupSignatures.push({ file: rel, sig: `sec:${sectionCount}|h2:${h2Count}|pre:${hasPre}|svg:${hasSvg}|img:${hasImg}|cues:${layoutCues}` });
    }
  }
}

// Cross-mockup sameness check
if (mockupSignatures.length >= 2) {
  const bySig = new Map();
  for (const item of mockupSignatures) {
    const list = bySig.get(item.sig) ?? [];
    list.push(item.file);
    bySig.set(item.sig, list);
  }
  for (const [sig, group] of bySig) {
    if (group.length >= 2) {
      warns.push({
        file: group.join(", "),
        line: 1,
        rule: "mockup-sameness",
        match: sig,
        msg: `${group.length} pages/mockups share the exact same structural skeleton`,
        fix: "Give each mockup a genuinely different Layout Topology (see references/craft.md).",
      });
    }
  }
}

console.log(`recanica audit · ${files.length} file(s) · ${fails.length} FAIL · ${warns.length} WARN`);
for (const f of fails) {
  console.log(`  FAIL  ${f.file}:${f.line}  [${f.rule}] ${f.msg} ("${f.match}")\n        -> ${f.fix}`);
}
for (const w of warns) {
  console.log(`  WARN  ${w.file}:${w.line}  [${w.rule}] ${w.msg} ("${w.match}")\n        -> ${w.fix}`);
}

process.exit(fails.length ? 1 : 0);
