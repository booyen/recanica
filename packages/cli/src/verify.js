/**
 * The finish gate. One command runs every check the method claims and only
 * reports DONE when the source, the copy, the decision log and the rendered
 * page all pass. `start` reads the record this writes.
 *
 *   npx recanica verify [--url <url>] [--widths 375,900,1280] [--no-crawl]
 *                       [--no-record] [json]
 *
 * Exit 0 only for DONE. A missing rendered check is NOT DONE: the method's
 * whole point is that looking at the result is part of the work.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

import { auditPages } from "./audit.js";
import { RULE_LEVELS } from "./audit-browser.js";
import { check, RULES as CHECK_RULES } from "./check.js";
import { loadConfig } from "./config.js";
import { lintDecisions, loadDecisions } from "./decisions.js";
import { SLOP } from "./slop-list.js";

const SLOP_IDS = new Set(["copy", "design-slop", "gradient", ...SLOP.map((s) => s.id)]);

/** Where the last verification is recorded, next to the decision log. */
export function verifyPath(cfg) {
  return join(cfg.dir, dirname(cfg.decisions), "VERIFY.md");
}

/** Read the last record. Returns null when nothing has been verified yet. */
export function readVerify(cfg) {
  const p = verifyPath(cfg);
  if (!existsSync(p)) return null;
  try {
    const text = readFileSync(p, "utf8");
    const field = (name) => text.match(new RegExp(`^- ${name}: (.*)$`, "m"))?.[1]?.trim();
    const verdict = field("verdict");
    return verdict ? { verdict, at: field("at"), url: field("url"), path: p, text } : null;
  } catch {
    return null;
  }
}

const LEVEL = { PASS: "\x1b[32mPASS\x1b[0m", FAIL: "\x1b[31mFAIL\x1b[0m", SKIP: "\x1b[33mSKIP\x1b[0m" };
const mark = (k) => (process.env.NO_COLOR ? k : LEVEL[k]);

function row(log, name, state, detail) {
  log(`  ${name.padEnd(10)} ${mark(state)}  ${detail}`);
}

export async function runVerify(root, flags, log) {
  const cfg = loadConfig(root);
  const widths = String(flags.widths ?? "375,900,1280").split(",").map(Number).filter(Boolean);
  const url = typeof flags.url === "string" ? flags.url : cfg.devUrl;
  const verbose = !!flags.json;

  if (!cfg.exists) {
    if (verbose) process.stdout.write(JSON.stringify({ verdict: "NOT DONE", setup: false, reason: "not set up" }, null, 2) + "\n");
    else log("recanica verify: NOT DONE — Recanica is not set up in this project. Run `npx recanica init` first.");
    return 1;
  }

  const stages = [];

  // 1. Source predicates, including the copy rules.
  const source = check(root, flags._, { all: true });
  const sourceErrors = source.hits.filter((h) => h.level === "error");
  const copyErrors = source.hits.filter((h) => h.level === "error" && SLOP_IDS.has(h.rule));
  stages.push({ name: "source", state: sourceErrors.length ? "FAIL" : "PASS",
    detail: `${sourceErrors.length} must-fix · ${source.hits.length - sourceErrors.length} advisory · ${source.files} files`, fix: "npx recanica check" });
  stages.push({ name: "copy", state: copyErrors.length ? "FAIL" : "PASS",
    detail: `${copyErrors.length} must-fix`, fix: "npx recanica slop" });
  if (verbose) for (const h of [...sourceErrors, ...source.hits.filter((h) => h.level !== "error")])
    log(`${h.level === "error" ? "✗" : "!"} ${h.file}:${h.line}:${h.col}  ${h.message}: “${h.match}”\n    → ${h.fix}  [${h.rule}]`);

  // 2. The decision log: a broken entry or guard is a must-fix.
  const known = new Set([...CHECK_RULES.map((r) => r[0]), "repeated-classes", "kickoff", ...RULE_LEVELS.must, ...RULE_LEVELS.should]);
  const problems = lintDecisions(cfg, known);
  const decisionErrors = problems.filter((p) => p.level === "error");
  stages.push({ name: "decisions", state: decisionErrors.length ? "FAIL" : "PASS",
    detail: `${loadDecisions(cfg).entries.length} entries · ${decisionErrors.length} must-fix`, fix: "npx recanica decisions lint" });

  // 3. The rendered result. No url, no browser or a broken page means not done.
  let rendered = null;
  if (!url) {
    stages.push({ name: "rendered", state: "FAIL", detail: "no url: set devUrl in recanica.config.json or pass --url", fix: "npx recanica audit <url>" });
  } else {
    rendered = await auditPages([url], { widths, crawl: flags["no-crawl"] ? false : true });
    if (!rendered) {
      stages.push({ name: "rendered", state: "FAIL", detail: "Playwright is not installed", fix: "npm i -D playwright && npx playwright install chromium" });
    } else {
      stages.push({ name: "rendered", state: rendered.must || rendered.should ? "FAIL" : "PASS",
        detail: `${rendered.pages} pages at ${widths.join("/")}px · ${rendered.must} must-fix · ${rendered.should} should`,
        fix: rendered.must ? "npx recanica audit <url>" : "fix the should finding, or record it in recanica.config.json \"allow\" with a reason" });
      if (verbose) for (const r of rendered.results) {
        if (!r.must.length && !r.should.length) continue;
        log(`\n${r.url} @ ${r.width}px`);
        for (const i of r.must) log(`  ✗ must    ${i.rule}  ${i.detail}`);
        for (const i of r.should) log(`  ! should  ${i.rule}  ${i.detail}`);
      }
    }
  }

  const failing = stages.filter((s) => s.state === "FAIL");
  const verdict = failing.length ? "NOT DONE" : "DONE";
  const at = new Date().toISOString();

  if (verbose) {
    process.stdout.write(JSON.stringify({
      verdict, at, url, widths, stages,
      source: { files: source.files, must: sourceErrors.length, advisory: source.hits.length - sourceErrors.length },
      copy: { must: copyErrors.length },
      decisions: { entries: loadDecisions(cfg).entries.length, must: decisionErrors.length },
      rendered: rendered ? { pages: rendered.pages, must: rendered.must, should: rendered.should } : null,
    }, null, 2) + "\n");
    return failing.length ? 1 : 0;
  }

  log(`recanica verify · ${cfg.project?.name ?? cfg.dir}`);
  for (const s of stages) row(log, s.name, s.state, s.detail);
  if (failing.length) {
    log(`\nNOT DONE · ${failing.length} stage${failing.length === 1 ? "" : "s"} failed. Fix each, then run npx recanica verify again:`);
    for (const s of failing) log(`  ${s.name}: ${s.fix}`);
    if (!url) log("  A rendered check needs a running site: npx recanica verify --url http://localhost:3000");
  } else {
    log(`\nDONE · source, copy, decisions and ${rendered.pages} rendered page${rendered.pages === 1 ? "" : "s"} pass at ${widths.join("/")}px.`);
  }

  if (!flags["no-record"]) {
    const p = verifyPath(cfg);
    mkdirSync(dirname(p), { recursive: true });
    writeFileSync(p, [
      "# Verification",
      "",
      `- verdict: ${verdict}`,
      `- at: ${at}`,
      `- command: npx recanica verify`,
      `- url: ${url ?? "none"}`,
      `- widths: ${widths.join("/")}`,
      `- pages: ${rendered?.pages ?? 0}`,
      `- source must-fix: ${sourceErrors.length}`,
      `- copy must-fix: ${copyErrors.length}`,
      `- decision must-fix: ${decisionErrors.length}`,
      `- rendered must-fix: ${rendered?.must ?? 0}`,
      `- rendered should: ${rendered?.should ?? 0}`,
      "",
      "Generated by npx recanica verify. Re-run it after any UI change; do not edit by hand.",
      "",
    ].join("\n"));
    log(`Record: ${p}`);
  }

  return failing.length ? 1 : 0;
}
