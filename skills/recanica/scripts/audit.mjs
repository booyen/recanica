#!/usr/bin/env node
/**
 * Recanica v3.1 Under-the-Rack Guard (zero dependencies, Node 20+).
 * Usage: node scripts/audit.mjs <target-file-or-dir> [--json]
 * Exit 0 = PASS, Exit 1 = FAIL (must fix before presenting to user).
 *
 * Stylistic rules may be explicitly waived for an intentional editorial motif:
 *   <!-- recanica-allow: ai-numbering (Intentional editorial motif) -->
 * Accessibility, dead-link, spec-leakage, and fake-proof rules can NEVER be waived.
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { basename, extname, join, relative, resolve } from "node:path";

const EXTS = new Set([".html", ".astro", ".tsx", ".jsx", ".vue", ".svelte", ".css"]);
const IGNORE_DIRS = new Set(["node_modules", "dist", ".next", ".astro", ".git", ".turbo", "build", "coverage"]);
const WAIVABLE = new Set(["ai-numbering", "eyebrow-above-headline", "border-stripe-slop", "ai-hype-copy", "drawn-photo-slot"]);
const SHELL_FILE_RE = /^(?:App|_app|layout|Root)\.(?:tsx|jsx|ts|js)$/i;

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

function lineOf(text, idx) {
  return text.slice(0, idx).split("\n").length;
}

/**
 * Find closing '>' of an HTML/JSX opening tag starting at '<input',
 * skipping quotes and {...} JSX expressions so arrow functions ('=>') don't terminate early.
 */
function findTagEnd(src, startIdx) {
  let braceDepth = 0;
  let quote = null;
  for (let i = startIdx; i < src.length; i++) {
    const ch = src[i];
    if (quote) {
      if (ch === "\\" && quote !== "`") {
        i++;
        continue;
      }
      if (ch === quote) quote = null;
      continue;
    }
    if (ch === '"' || ch === "'" || ch === "`") {
      quote = ch;
    } else if (ch === "{") {
      braceDepth++;
    } else if (ch === "}") {
      if (braceDepth > 0) braceDepth--;
    } else if (ch === ">" && braceDepth === 0) {
      return i;
    }
  }
  return -1;
}

function stripNonVisibleBlocks(src) {
  return src
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, (m) => " ".repeat(m.length))
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, (m) => " ".repeat(m.length))
    .replace(/<!--[\s\S]*?-->/g, (m) => " ".repeat(m.length));
}

const FAIL_RULES = [
  {
    id: "ai-numbering",
    re: /(?:^|[\s>"'`])0[1-9]\s*(?:\/|\/\/)\s*[A-Z][A-Z\s&-]{2,}|>\s*0[1-9]\s*</gm,
    msg: "AI section/card numbering cliché ('01 / LABEL' or standalone '01', '02')",
    fix: "Remove '01'/'02' numbering, or add <!-- recanica-allow: ai-numbering (reason) --> if intentional.",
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
    re: /<(?:p|div|span)[^>]*\b(?:class|className)\s*=\s*["'][^"']*(?:eyebrow|kicker|badge|pill)[^"']*["'][^>]*>[^<]{1,80}<\/(?:p|div|span)>\s*<h[12]\b/gis,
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
    id: "dev-state-switcher",
    re: />\s*(?:Preview|Simulate|Toggle|Mock)\s+(?:Empty|Error|Loading)\s*(?:State)?\s*<|\bdata-state-preview\b/gi,
    msg: "Dev state-switcher chrome leaked into product UI",
    fix: "Remove dev state-preview buttons; trigger loading/empty/error states through real user interactions.",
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
    id: "fake-urgency",
    re: /\b(?:only \d+ (?:spots?|seats?|places?|left)|(?:offer|sale|deal) ends (?:today|tonight|soon|in \d+)|hurry|last chance|limited time (?:only|offer)|selling fast|countdown)\b/gi,
    msg: "Urgency or scarcity wording: is it real, dated and confirmed by the owner?",
    fix: "Keep only true, dated urgency (\"Term 2 starts 3 March\"). Remove invented scarcity or countdowns (references/marketing.md §7).",
  },
  {
    id: "border-stripe-slop",
    re: /\b(?:border-l-4|border-left:\s*[3-9]px\s+solid)\b/g,
    msg: "Decorative thick left-border stripe on card",
    fix: "Use spacing proximity, subtle 1px full borders, or typography weight instead.",
  },
];

// CLI parsing
const cliArgs = process.argv.slice(2);
const jsonOutput = cliArgs.includes("--json");
const targetArg = cliArgs.find((a) => !a.startsWith("-")) ?? ".";
const root = resolve(process.cwd(), targetArg);

let files = [];
try {
  files = collectFiles(root);
} catch (err) {
  if (jsonOutput) {
    console.log(JSON.stringify({ target: targetArg, error: err.message, files: 0, fails: [], warns: [] }, null, 2));
  } else {
    console.error(`recanica audit: cannot read "${targetArg}" (${err.message})`);
  }
  process.exit(1);
}

if (!files.length) {
  if (jsonOutput) {
    console.log(JSON.stringify({ target: targetArg, files: 0, fails: [], warns: [], summary: { failCount: 0, warnCount: 0 } }, null, 2));
  } else {
    console.log(`recanica audit: no UI files found under ${targetArg}`);
  }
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

  // A reveal that starts hidden must be scoped to a ".js" class, or the content is gone when scripts fail.
  for (const m of styleText.matchAll(/([^{}@]+)\{([^{}]*)\}/g)) {
    const sel = m[1].trim();
    if (/reveal|fade-?in|animate-in/i.test(sel) && !/\.(?:js|has-js|motion-ok)\b|:not\(\.no-js\)/.test(sel) && /(?:^|;)\s*opacity\s*:\s*0\s*(?:;|!|$)/.test(m[2])) {
      fails.push({
        file: rel,
        line: lineOf(src, src.indexOf(m[0])),
        rule: "reveal-hidden-without-js",
        match: sel.slice(0, 48),
        msg: "A reveal starts at opacity 0 without a .js scope: the content stays invisible if scripts fail or are blocked",
        fix: "Scope the hidden state: `.js .reveal{opacity:0}`, add the `js` class to <html> from a script, and show everything under prefers-reduced-motion (references/systems.md §5).",
      });
    }
  }

  if (isMarkup) {
    const visibleSrc = stripNonVisibleBlocks(src);

    // <img> missing alt
    const imgRe = /<img\b[^>]*>/gi;
    let m;
    while ((m = imgRe.exec(visibleSrc))) {
      if (!/\balt\s*=/.test(m[0])) {
        fails.push({ file: rel, line: lineOf(src, m.index), rule: "img-missing-alt", match: m[0].slice(0, 48), msg: "<img> missing alt attribute", fix: "Add descriptive alt text or alt='' for decorative images." });
      }
    }

    // A photo slot filled with a drawing: the stand-in for a missing picture must be a credited photo or a marked [NEED REAL] slot.
    if (!waived.has("drawn-photo-slot")) {
      const slotRe = /<(?:div|figure|span|picture|a)\b[^>]*\b(?:class|id|data-slot)\s*=\s*["'][^"']*(?:photo|portrait|headshot|placeholder|thumb|avatar)[^"']*["'][^>]*>\s*(<svg\b[\s\S]*?<\/svg>)/gi;
      let sm;
      while ((sm = slotRe.exec(visibleSrc))) {
        const shapes = (sm[1].match(/<(?:path|circle|ellipse|rect|polygon|polyline|line)\b/gi) ?? []).length;
        if (shapes >= 3 && !/<text\b|<image\b/i.test(sm[1])) {
          fails.push({ file: rel, line: lineOf(src, sm.index), rule: "drawn-photo-slot", match: sm[0].slice(0, 48), msg: "A photo slot is filled with a drawn shape (clip-art stand-in)", fix: "Use a credited open-licence photo (Unsplash, Pexels), marked for replacement in DESIGN.md, or leave a [NEED REAL: …] slot. If the visual lead is illustration on purpose: <!-- recanica-allow: drawn-photo-slot (reason) -->." });
        }
      }
    }

    // Duplicate IDs in same file
    const ids = new Map();
    const idRe = /\bid\s*=\s*["']([^"']+)["']/g;
    while ((m = idRe.exec(visibleSrc))) {
      const id = m[1];
      if (ids.has(id)) {
        fails.push({ file: rel, line: lineOf(src, m.index), rule: "duplicate-id", match: `id="${id}"`, msg: `Duplicate id "${id}"`, fix: "Make every id unique within the document." });
      }
      ids.set(id, true);
    }

    // Unlabeled form inputs (<input> without label/for/htmlFor/aria-label/aria-labelledby/title)
    const explicitLabelFors = new Set();
    const labelForRe = /<label\b[^>]*\b(?:for|htmlFor)\s*=\s*["']([^"']+)["']/gi;
    while ((m = labelForRe.exec(visibleSrc))) {
      explicitLabelFors.add(m[1]);
    }
    const wrappedLabelRanges = [];
    const labelBlockRe = /<label\b[^>]*>[\s\S]*?<\/label>/gi;
    while ((m = labelBlockRe.exec(visibleSrc))) {
      wrappedLabelRanges.push([m.index, m.index + m[0].length]);
    }

    const inputStartRe = /<input\b/gi;
    while ((m = inputStartRe.exec(visibleSrc))) {
      const tagEnd = findTagEnd(visibleSrc, m.index);
      if (tagEnd === -1) continue;
      const tag = visibleSrc.slice(m.index, tagEnd + 1);
      const typeMatch = tag.match(/\btype\s*=\s*["']([^"']+)["']/i);
      const inputType = typeMatch ? typeMatch[1].toLowerCase() : "text";
      if (["hidden", "submit", "button", "reset", "image"].includes(inputType)) continue;

      const hasAriaOrTitle = /\b(?:aria-label|aria-labelledby|title)\s*=/.test(tag);
      const idMatch = tag.match(/\bid\s*=\s*["']([^"']+)["']/);
      const hasExplicitFor = Boolean(idMatch && explicitLabelFors.has(idMatch[1]));
      const isWrapped = wrappedLabelRanges.some(([s, e]) => m.index > s && tagEnd < e);

      if (!hasAriaOrTitle && !hasExplicitFor && !isWrapped) {
        fails.push({
          file: rel,
          line: lineOf(src, m.index),
          rule: "unlabeled-input",
          match: tag.replace(/\s+/g, " ").slice(0, 48),
          msg: "<input> lacks an accessible label (explicit <label for/htmlFor>, wrapping <label>, aria-label, or aria-labelledby)",
          fix: "Bind a visible <label for='...'> / <label htmlFor='...'> or aria-label to every input.",
        });
      }
    }

    // Optical typography punctuation warnings (-- prose em dash & ASCII hyphen temperature minus)
    const doubleDashRe = />[^<>{}]*\s--\s[^<>{}]*</g;
    while ((m = doubleDashRe.exec(visibleSrc))) {
      warns.push({
        file: rel,
        line: lineOf(src, m.index),
        rule: "typography-punctuation",
        match: m[0].trim().slice(0, 48),
        msg: "Double hyphen ('--') in visible copy instead of true em dash ('—')",
        fix: "Replace ' -- ' with an em dash ('—').",
      });
    }
    const asciiTempRe = />[^<>{}]*-[0-9]{1,2}(?:\.[0-9]+)?°[CF]/g;
    while ((m = asciiTempRe.exec(visibleSrc))) {
      warns.push({
        file: rel,
        line: lineOf(src, m.index),
        rule: "typography-punctuation",
        match: m[0].trim().slice(-16),
        msg: "ASCII hyphen used for negative temperature instead of true minus sign ('−')",
        fix: "Use the true minus character '−' (U+2212) before negative temperatures.",
      });
    }

    // Visual substance check & smarter layout topology fingerprint (skip thin SPA root shells)
    const isShellFile = SHELL_FILE_RE.test(basename(file));
    const h2Count = (visibleSrc.match(/<h2\b/gi) ?? []).length;
    const sectionCount = (visibleSrc.match(/<section\b/gi) ?? []).length;
    const looksLikePage = !isShellFile && /<main\b|<h1\b/i.test(visibleSrc) && (sectionCount > 0 || h2Count > 0);
    if (looksLikePage) {
      const hasSvg = /<svg\b/i.test(visibleSrc);
      const hasPre = /<pre\b/i.test(visibleSrc);
      const hasImg = /<img\b|<canvas\b/i.test(visibleSrc);
      const layoutCues = [
        /bento/i.test(visibleSrc) ? "bento" : "",
        /split|aside|sidebar/i.test(visibleSrc) ? "split" : "",
        /role\s*=\s*["']tablist["']|tab-btn/i.test(visibleSrc) ? "tabs" : "",
        /accordion|<details\b/i.test(visibleSrc) ? "acc" : "",
        /<table\b/i.test(visibleSrc) ? "tbl" : "",
      ].filter(Boolean).join(",");
      // A hi-fi page should match its own wireframe, so only same-fidelity pages are compared.
      const fidelity = (src.match(/<meta\b[^>]*recanica-fidelity[^>]*>/i)?.[0].match(/\b(wireframe|midfi|hifi)\b/i)?.[1] ?? "hifi").toLowerCase();
      mockupSignatures.push({ file: rel, sig: `fid:${fidelity}|sec:${sectionCount}|h2:${h2Count}|pre:${hasPre}|svg:${hasSvg}|img:${hasImg}|cues:${layoutCues}` });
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

if (jsonOutput) {
  console.log(
    JSON.stringify(
      {
        target: targetArg,
        files: files.length,
        fails,
        warns,
        summary: { failCount: fails.length, warnCount: warns.length },
      },
      null,
      2
    )
  );
} else {
  console.log(`recanica audit · ${files.length} file(s) · ${fails.length} FAIL · ${warns.length} WARN`);
  for (const f of fails) {
    console.log(`  FAIL  ${f.file}:${f.line}  [${f.rule}] ${f.msg} ("${f.match}")\n        -> ${f.fix}`);
  }
  for (const w of warns) {
    console.log(`  WARN  ${w.file}:${w.line}  [${w.rule}] ${w.msg} ("${w.match}")\n        -> ${w.fix}`);
  }
}

process.exit(fails.length ? 1 : 0);
