#!/usr/bin/env node
/**
 * Recanica v3.1 DESIGN.md Validator & Scaffold (zero dependencies, Node 20+).
 * Usage:
 *   node scripts/design-check.mjs [path/to/DESIGN.md] [--json]
 *   node scripts/design-check.mjs --init [path/to/DESIGN.md] [--force]
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";

const DIALS = ["DESIGN_VARIANCE", "VISUAL_DENSITY", "MOTION_INTENSITY", "WARMTH"];
const FIDELITIES = ["wireframe", "midfi", "hifi"];
const MAX_LINES = 30;
const MAX_LEARNED = 3;
const PLACEHOLDER_RE = /\b(?:lorem ipsum|TBD|TODO|TK)\b/i;

const TEMPLATE = `# DESIGN.md

## Audience (inferred first, references/audience.md) and copy (references/marketing.md; "none (reason)" skips)
- Audience: [primary reader, who decides and pays; secondary at most two]
- Decision: [what they decide here, what it costs them, what makes them hesitate]
- Questions: [top 3–5 ranked questions in their words, separated by ;]
- Evidence: [fact behind each claim, separated by ;  e.g. prices in RM; class list by age; address]
- Goal: [the one conversion this page serves, e.g. WhatsApp enquiry, trial booking, form]
- Facts: [FACTS.md · N given · N site · N missing]
- Voice: [reader's words, language, reading level]

## Brief
- Domain & Reader: [Product / user urgency]
- 80% Action: [Primary task users complete in 5 seconds]
- Cut List: [What this project deliberately leaves out]

## Craft Dials (1–10)
- DESIGN_VARIANCE: 5
- VISUAL_DENSITY: 5
- MOTION_INTENSITY: 5
- WARMTH: 5

## Visual & Spatial Direction
- Scale: [3–6 type sizes in px and 2–3 weights, e.g. 15 · 20 · 28 · 44; 400 / 700]
- Structure ID: [KEY → MOVE → END: what the page turns on, what the visitor does with it, where they leave]
- Placement & IA: [How the content is arranged, and the fact that decided it]
- Art Direction: [Feel for this reader; axes departed from the field and why. Field: sites studied, or “unstudied”]
- Surface & Accent: [Colours, and where they come from: the brand or the subject]
- Typography: [Font and why it suits these words and readers]
- Page Kind & Visual Lead: [focused / portal / story / tool] · [photo / illustration / mixed / interface / type], and the fact that decided each
`;

const args = process.argv.slice(2);
const initMode = args.includes("--init");
const forceMode = args.includes("--force");
const jsonMode = args.includes("--json");
const pathArg = args.find((a) => !a.startsWith("-")) ?? "DESIGN.md";
const targetPath = resolve(process.cwd(), pathArg);
const relPath = relative(process.cwd(), targetPath) || pathArg;

if (initMode) {
  if (existsSync(targetPath) && !forceMode) {
    console.error(`design-check: ${relPath} already exists (pass --force to overwrite).`);
    process.exit(1);
  }
  mkdirSync(dirname(targetPath), { recursive: true });
  writeFileSync(targetPath, TEMPLATE, "utf8");
  const lines = TEMPLATE.trimEnd().split("\n").length;
  console.log(`design-check: wrote ${relPath} (${lines}/${MAX_LINES} lines)`);
  process.exit(0);
}

const fails = [];
const warns = [];

if (!existsSync(targetPath)) {
  fails.push({
    rule: "missing-design-md",
    line: 1,
    msg: `DESIGN.md not found at "${relPath}"`,
    fix: `Run "node scripts/design-check.mjs --init ${relPath}" or omit DESIGN.md if using default dials.`,
  });
} else {
  const raw = readFileSync(targetPath, "utf8");
  const lines = raw.replace(/\n$/, "").split("\n");
  const lineCount = raw.trim() === "" ? 0 : lines.length;

  if (lineCount > MAX_LINES) {
    fails.push({
      rule: "exceeds-line-cap",
      line: MAX_LINES + 1,
      msg: `DESIGN.md is ${lineCount} lines (hard cap is <= ${MAX_LINES} lines)`,
      fix: "Distill brief, dials, and tokens to <= 30 lines so agents read every constraint.",
    });
  }

  for (let i = 0; i < lines.length; i++) {
    if (PLACEHOLDER_RE.test(lines[i])) {
      fails.push({
        rule: "placeholder-text",
        line: i + 1,
        msg: "Unfilled placeholder token (TBD / TODO / Lorem ipsum)",
        fix: "Replace placeholders with actual domain facts and surface decisions.",
      });
    }
  }

  const foundDials = new Map();
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    for (const dial of DIALS) {
      const m = line.match(new RegExp(`\\b${dial}\\b[^\\d\\w-]*([A-Za-z0-9.-]+)`, "i"));
      if (m) {
        const rawVal = m[1];
        const num = Number(rawVal);
        foundDials.set(dial, rawVal);
        if (!Number.isInteger(num) || num < 1 || num > 10) {
          fails.push({
            rule: "invalid-dial",
            line: i + 1,
            msg: `${dial}="${rawVal}" must be an integer between 1 and 10`,
            fix: `Set ${dial} to an integer 1–10.`,
          });
        }
      }
    }
  }

  for (let i = 0; i < lines.length; i++) {
    const m = lines[i].match(/\bFIDELITY\b[`*\s]*:[`*\s]*([A-Za-z0-9-]*)/);
    if (m && !FIDELITIES.includes(m[1].toLowerCase())) {
      fails.push({
        rule: "invalid-fidelity",
        line: i + 1,
        msg: `FIDELITY="${m[1]}" must be one of ${FIDELITIES.join(", ")}`,
        fix: "Set FIDELITY to wireframe, midfi, or hifi, or omit it to use hifi.",
      });
    }
  }

  const structure = raw.match(/Structure ID\W*:\**\s*(.*)/i)?.[1] ?? "";
  if (structure.split(/→|->/).filter((x) => x.trim()).length < 3) {
    warns.push({
      rule: "missing-structure-id",
      line: 1,
      msg: "No Structure ID (KEY → MOVE → END), so the page may fall back to a stock stack of sections",
      fix: "Follow references/content.md section 4, From questions to structure.",
    });
  }

  const field = (name) => raw.match(new RegExp(`^\\s*[-*]?\\s*[\`*]*${name}[\`*]*\\s*:[\`*]*\\s*(.*)`, "im"))?.[1]?.trim() ?? "";
  const isBlank = (v) => !v || /^\[.*\]$/.test(v);
  const audienceMissing = ["Audience", "Decision", "Questions", "Evidence"].filter((n) => isBlank(field(n)));
  if (audienceMissing.length) {
    fails.push({
      rule: "missing-audience",
      line: 1,
      msg: `No inferred audience: ${audienceMissing.join(", ")} missing or unfilled`,
      fix: "Infer the reader from the brief and site facts, show it in chat, and write Audience / Decision / Questions / Evidence (references/audience.md). Do not skip it or ask the user to supply it.",
    });
  } else {
    const nQuestions = field("Questions").split(/;|·|\|/).filter((x) => x.trim()).length;
    const evidence = field("Evidence").split(/;|·|\|/).filter((x) => x.trim());
    if (nQuestions < 3) {
      fails.push({
        rule: "audience-few-questions",
        line: 1,
        msg: `Only ${nQuestions} reader question(s); sections cannot be driven by fewer than 3`,
        fix: "List the reader's top 3–5 questions, separated by ;",
      });
    }
    if (evidence.length < 2 || evidence.every((e) => /^(unchecked|guess|assumed|unknown)\b/i.test(e.trim()))) {
      fails.push({
        rule: "audience-no-evidence",
        line: 1,
        msg: "Audience has no evidence behind it (needs 2+ facts from the brief, copy, prices, location or offer)",
        fix: "Read the site and brief again and cite the facts, or mark single claims as guess and tell the user.",
      });
    }
  }

  for (const [name, rule, msg] of [
    ["Goal", "missing-goal", "No conversion goal for the page"],
    ["Facts", "missing-facts", "No fact sheet line, so details may be invented"],
    ["Voice", "missing-voice", "No voice line (reader's words, language, reading level)"],
    ["Scale", "missing-scale", "No type scale line, so sizes and weights may drift (references/hierarchy.md)"],
  ]) {
    if (isBlank(field(name))) warns.push({ rule, line: 1, msg, fix: `Add "- ${name}: …" (references/marketing.md), or "- ${name}: none (reason)" to skip.` });
  }

  if (existsSync(join(dirname(targetPath), "BRAND.md")) && !/^\s*[-*]?\s*Brand\s*:/im.test(raw)) {
    warns.push({ rule: "missing-brand-id", line: 1, msg: "BRAND.md exists but DESIGN.md has no Brand line", fix: 'Add "- Brand: <id> (BRAND.md)" so the brand sheet is part of the brief (references/brand.md).' });
  }

  let learned = 0;
  for (let i = 0; i < lines.length; i++) {
    const m = lines[i].match(/^\s*[-*]\s*[`*]*Learned[`*]*:[`*]*\s*(.*)/i);
    if (!m) continue;
    learned++;
    if (!/\S.*\|\s*said:\s*["“][^"”]+["”]\s*\|\s*next:\s*\S/i.test(m[1])) {
      warns.push({
        rule: "learned-no-evidence",
        line: i + 1,
        msg: "Learned line lacks the user's own words or the later decision it changes",
        fix: 'Write it as: - Learned: <problem> | said: "<their words>" | next: <decision>. If you cannot, delete it.',
      });
    }
    if (learned === MAX_LEARNED + 1) {
      warns.push({
        rule: "too-many-learned",
        line: i + 1,
        msg: `More than ${MAX_LEARNED} Learned lines`,
        fix: "Merge similar lines and drop any that newer feedback replaced.",
      });
    }
  }

  for (const dial of DIALS) {
    if (!foundDials.has(dial)) {
      warns.push({
        rule: "missing-dial",
        line: 1,
        msg: `${dial} omitted (agent will use Recanica default)`,
        fix: `Lock an explicit integer 1–10 for ${dial} if this project needs custom weighting.`,
      });
    }
  }
}

if (jsonMode) {
  console.log(
    JSON.stringify(
      {
        file: relPath,
        fails,
        warns,
        summary: { failCount: fails.length, warnCount: warns.length },
      },
      null,
      2
    )
  );
} else {
  console.log(`design-check · ${relPath} · ${fails.length} FAIL · ${warns.length} WARN`);
  for (const f of fails) {
    console.log(`  FAIL  ${relPath}:${f.line}  [${f.rule}] ${f.msg}\n        -> ${f.fix}`);
  }
  for (const w of warns) {
    console.log(`  WARN  ${relPath}:${w.line}  [${w.rule}] ${w.msg}\n        -> ${w.fix}`);
  }
}

process.exit(fails.length ? 1 : 0);
