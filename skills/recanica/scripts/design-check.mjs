#!/usr/bin/env node
/**
 * Recanica v3.1 DESIGN.md Validator & Scaffold (zero dependencies, Node 20+).
 * Usage:
 *   node scripts/design-check.mjs [path/to/DESIGN.md] [--json]
 *   node scripts/design-check.mjs --init [path/to/DESIGN.md] [--force]
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, relative, resolve } from "node:path";

const DIALS = ["DESIGN_VARIANCE", "VISUAL_DENSITY", "MOTION_INTENSITY", "WARMTH"];
const FIDELITIES = ["wireframe", "midfi", "hifi"];
const MAX_LINES = 30;
const MAX_LEARNED = 3;
const PLACEHOLDER_RE = /\b(?:lorem ipsum|TBD|TODO|TK)\b/i;

const TEMPLATE = `# DESIGN.md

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
