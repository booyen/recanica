#!/usr/bin/env node
/**
 * recanica qc: the one quality run. Same steps for every project, one evidence file.
 *
 *   node scripts/qc.mjs <dir>                    run every check, write <dir>/qc/qc-evidence.json, print a layer × severity table
 *   node scripts/qc.mjs <dir> --verify           PASS only if the evidence is fresh, has no blockers, every major is fixed or acknowledged
 *   node scripts/qc.mjs <dir> --before old.json  also compare with a saved earlier look (fresh-check --save)
 *   flags passed on to the gate: --out <dir> --waive "<reason>" --drawer-selector <css> --theme-selector <css> --localize
 *
 * Steps, always in this order:
 *   1. Intake      DESIGN.md: audience, goal, facts, voice, scale (design-check)
 *   2. Source      audit, media-check, flow-check, fact-check, marketing-check, brand-check
 *   3. Rendered    visual-gate: 375 and 1280 screenshots, measurements, stacked defaults, section crops (needs a browser)
 *   4. Merge       every finding gets a layer and a severity from qc-rules.mjs and goes into the one evidence file
 *
 * Acknowledging a major: add {rule, file?, reason} (reason 15+ characters) to "acknowledged" in the evidence file,
 * or put <!-- recanica-allow: rule (reason) --> in the page. Blockers cannot be acknowledged, only fixed or waived in the page.
 * Both must pass: DEFECTS (defects, access, evidence) and QUALITY (hierarchy, content, originality, brand, section scores, critique).
 * Exit: 0 pass · 1 blockers or bad evidence · 2 usage
 */
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { ANCHORS, CRITERIA, LAYERS, anchorText, classify, total } from "./qc-rules.mjs";
import { verify as gateVerify } from "./visual-gate.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const node = (script, args, extra = {}) => spawnSync(process.execPath, [join(HERE, script), ...args], { encoding: "utf8", maxBuffer: 64e6, env: process.env, ...extra });
const json = (r) => { try { return JSON.parse(r.stdout); } catch { return null; } };

/** One adapter per script: how to call it and how to read its findings. Each returns [{rule, level, file, where, msg}]. */
const norm = (rows, level) => (rows ?? []).map((f) => ({ rule: f.rule, level: f.level ?? level, file: f.file ?? f.page ?? "", where: f.where ?? (f.line ? `line ${f.line}` : ""), msg: [f.msg, f.fix && `Fix: ${f.fix}`].filter(Boolean).join(" ") }));
export const STEPS = [
  { tool: "design-check", step: "intake", args: (t, o) => [o.design ?? "DESIGN.md"], read: (j) => [...norm(j.fails, "FAIL"), ...norm(j.warns, "WARN")] },
  { tool: "audit", step: "source", args: (t) => [t], read: (j) => [...norm(j.fails, "FAIL"), ...norm(j.warns, "WARN")] },
  { tool: "media-check", step: "source", args: (t) => [t], read: (j) => norm(j.findings) },
  { tool: "flow-check", step: "source", args: (t) => [t], read: (j) => norm(j.findings) },
  { tool: "fact-check", step: "source", args: (t) => [t], read: (j) => norm(j.warns, "WARN") },
  { tool: "marketing-check", step: "source", args: (t) => [t], read: (j) => norm(j.warns, "WARN") },
  { tool: "brand-check", step: "source", args: (t) => [t], read: (j) => norm(j.warns, "WARN") },
];

const flagOf = (args, name, d = null) => (args.includes(name) ? args[args.indexOf(name) + 1] : d);
const pageOf = (f) => (f.page === "(all)" ? "" : f.page);

export function readAcks(ev) {
  return (ev.acknowledged ?? []).filter((a) => a && a.rule && String(a.reason ?? "").trim().length >= 15);
}
const isAcked = (f, acks) => acks.some((a) => a.rule === f.rule && (!a.file || a.file === f.file));

/** Turns the evidence into problems: blockers, unacknowledged majors, plus whatever the gate's own verify says. */
export function verifyAll(base, evidencePath) {
  const gate = gateVerify(evidencePath, base);
  const problems = [...gate.problems.map((p) => ({ ...p, layer: classify(p.rule, "FAIL", "visual-gate").layer, severity: "blocker" }))];
  const ev = gate.ev ?? (existsSync(evidencePath) ? JSON.parse(readFileSync(evidencePath, "utf8")) : null);
  if (ev && !ev.report) problems.push({ rule: "qc-no-report", layer: "process", severity: "blocker", msg: "The evidence has no merged report. Run qc.mjs (not only visual-gate.mjs) on the target." });
  const acks = ev ? readAcks(ev) : [];
  for (const f of ev?.report?.findings ?? []) {
    if (f.severity === "blocker" && !problems.some((p) => p.rule === f.rule)) problems.push({ ...f, severity: "blocker" });
    if (f.severity === "major" && !f.waived && !isAcked(f, acks)) problems.push({ rule: "qc-major-unacknowledged", layer: "process", severity: "blocker", msg: `Major finding [${f.rule}] ${f.file} is neither fixed nor acknowledged. Fix it, or add {rule: "${f.rule}", file: "${f.file}", reason: "…15+ characters…"} to "acknowledged" in the evidence.` });
  }
  if (ev?.rubric?.length) {
      const uncited = ev.rubric.filter((r) => String(r.cite ?? "").trim().length < 10).map((r) => r.section);
    if (uncited.length) problems.push({ rule: "qc-score-uncited", layer: "process", severity: "blocker", msg: `Every score cites what it rests on: a screenshot file or a measurement, in "cite" (10+ characters). Missing for: ${uncited.slice(0, 4).join(", ")}${uncited.length > 4 ? ", …" : ""}.` });
    // Blind second pass on the worst three: scored again without looking at the first scores; a gap of 2+ on any criterion needs a written reconciliation.
    const worst = [...ev.rubric].sort((a, b) => total(a) - total(b)).slice(0, 3);
    const second = new Map((ev.rubric2 ?? []).map((r) => [r.section, r]));
    for (const w of worst) {
      const r2 = second.get(w.section);
      if (!r2 || !CRITERIA.every((c) => [0, 1, 2].includes(r2[c]))) { problems.push({ rule: "qc-second-pass-missing", layer: "process", severity: "blocker", msg: `Score ${w.section} again, blind (do not look at the first scores): add {section, ${CRITERIA.join(", ")}} to "rubric2".` }); continue; }
      const gap = CRITERIA.filter((c) => Math.abs(r2[c] - w[c]) >= 2);
      if (gap.length && String(r2.reconciled ?? "").trim().length < 20) problems.push({ rule: "qc-score-drift", layer: "process", severity: "blocker", msg: `${w.section}: the two passes differ by 2 on ${gap.join(", ")} (${gap.map((c) => `${w[c]} vs ${r2[c]}`).join("; ")}). Look again and write in "reconciled" (20+ characters) which is right and why.` });
    }
  }
  const seen = new Set();
  return { ok: !problems.length, problems: problems.filter((p) => { const k = p.rule + p.file + p.msg; return seen.has(k) ? false : seen.add(k); }), gate, ev };
}

function table(findings) {
  const sev = ["blocker", "major", "minor"], w = 13;
  const rows = [["layer", ...sev].map((c) => c.padEnd(w)).join("")];
  for (const l of LAYERS) rows.push([l, ...sev.map((s) => String(findings.filter((f) => f.layer === l && f.severity === s).length))].map((c) => c.padEnd(w)).join(""));
  return rows.join("\n");
}

async function main() {
  const args = process.argv.slice(2);
  const target = args.find((a, i) => !a.startsWith("-") && !["--out", "--waive", "--before", "--design", "--drawer-selector", "--theme-selector"].includes(args[i - 1]));
  if (!target) { console.log("Usage: node qc.mjs <dir> [--verify] [--before old-look.json] [--out <dir>] [--waive \"<reason>\"]"); process.exit(args.includes("--help") ? 0 : 2); }
  const root = resolve(target), base = statSync(root).isDirectory() ? root : dirname(root);
  const outDir = resolve(flagOf(args, "--out", join(base, "qc")));
  const evidencePath = join(outDir, "qc-evidence.json");

  if (args.includes("--verify")) {
    const v = verifyAll(base, evidencePath);
    for (const n of v.gate.notes ?? []) console.log(`NOTE  ${n}`);
    const group = (p) => (/^qc-(rubric-missing|weak-section|critique-missing|score-uncited|second-pass-missing|score-drift)$/.test(p.rule) || ["hierarchy", "content", "originality", "brand"].includes(p.layer) ? "quality" : "defects");
    for (const g of ["defects", "quality"]) console.log(`${g.toUpperCase().padEnd(8)} ${v.problems.some((p) => group(p) === g) ? "FAIL" : "PASS"}  (${g === "defects" ? "defects, access, evidence" : "hierarchy, content, originality, brand, section scores, critique"})`);
    for (const p of v.problems) console.log(`FAIL  [${p.layer ?? "process"}] ${p.rule}  ${p.msg}`);
    const ev = v.ev;
    for (const a of ev ? readAcks(ev) : []) console.log(`ACKNOWLEDGED  ${a.rule}${a.file ? " " + a.file : ""}: ${a.reason}`);
    if (v.ok) console.log(`qc verify · PASS · attach these screenshots to your reply:\n  ${(v.gate.shots ?? []).map((x) => resolve(x)).join("\n  ")}\nShow the person the worst three sections:\n  ${(v.gate.worst ?? []).map((x) => resolve(x)).join("\n  ")}\nand every OVERRIDDEN and ACKNOWLEDGED line above (each carries a written reason).`);
    else console.log("qc verify · FAIL · do not present the work yet.");
    process.exit(v.ok ? 0 : 1);
  }

  if (args.includes("--localize")) { const r = node("visual-gate.mjs", [target, "--localize"], { stdio: "inherit" }); process.exit(r.status ?? 1); }

  const findings = [], ran = [];
  const add = (tool, rows) => { for (const f of rows) if (f.rule) findings.push({ tool, ...f, ...classify(f.rule, f.level, tool) }); };
  const designArg = flagOf(args, "--design");
  const designPath = designArg ? resolve(designArg) : [join(base, "DESIGN.md"), join(dirname(base), "DESIGN.md")].find(existsSync);
  for (const s of STEPS) {
    if (s.tool === "design-check" && !designPath) { add(s.tool, [{ rule: "missing-design-md", level: "FAIL", file: "DESIGN.md", msg: "No DESIGN.md. Write the audience, goal, facts, voice and scale first (references/audience.md), then run again." }]); ran.push(s.tool); continue; }
    const r = node(`${s.tool}.mjs`, [...s.args(target, { design: designPath }), "--json"]);
    const j = json(r);
    if (!j) { add(s.tool, [{ rule: "qc-not-run", level: "FAIL", file: s.tool, msg: `${s.tool} did not return a result (${(r.stderr || r.stdout || "no output").trim().split("\n")[0].slice(0, 120)}).` }]); continue; }
    ran.push(s.tool);
    add(s.tool, s.read(j));
  }
  if (flagOf(args, "--before")) {
    const r = node("fresh-check.mjs", [flagOf(args, "--before"), target, "--json"]), j = json(r);
    if (j) { ran.push("fresh-check"); add("fresh-check", j.filter((p) => p.tooClose).map((p) => ({ rule: "too-close", level: "WARN", file: p.b, msg: `${p.a} and ${p.b} are the same on ${p.same.join(", ")}. Make the new one differ in art direction.` }))); }
  }

  // Originality between mockups of one project: pages that share fonts, palette, effects and order are one design twice.
  const pages = statSync(root).isDirectory() ? readdirSync(root).filter((n) => /\.html$/i.test(n) && n !== "index.html").sort().map((n) => join(root, n)) : [];
  if (pages.length >= 2) {
    const j = json(node("fresh-check.mjs", [...pages, "--json"]));
    if (j) { ran.push("fresh-check"); add("fresh-check", j.filter((p) => p.tooClose).map((p) => ({ rule: "too-close", level: "WARN", file: p.b, msg: `${p.a} and ${p.b} share ${p.same.join(", ")}. If they are meant as different directions, change the art direction, not only the colours.` }))); }
  }

  // Rendered step: the gate writes the evidence file with screenshots, measurements and section crops.
  const gateArgs = [target, "--json", ...["--out", "--waive", "--drawer-selector", "--theme-selector"].flatMap((f) => (flagOf(args, f) !== null ? [f, flagOf(args, f)] : []))];
  const g = node("visual-gate.mjs", gateArgs);
  ran.push("visual-gate");
  let ev = json(g);
  if (!ev) { console.error(`qc: visual-gate failed: ${(g.stderr || g.stdout).trim().slice(0, 300)}`); process.exit(2); }
  for (const p of ev.pages ?? []) add("visual-gate", (p.findings ?? []).map((f) => ({ ...f, file: pageOf(p), where: f.where + (f.widths?.length ? ` at ${f.widths.join(", ")}px` : "") })));
  const waived = (ev.pages ?? []).flatMap((p) => (p.waived ?? []).map((w) => ({ ...w, file: pageOf(p) })));

  // Same rule, same page, same place seen by two scripts is one finding.
  const seen = new Set();
  const merged = findings.filter((f) => { const k = [f.rule, f.file, f.where, f.msg].join("|"); return seen.has(k) ? false : seen.add(k); });
  ev.rubricGuide = `Score each section 0-2 on four criteria against these anchors, and add a "cite" (the screenshot file or measurement the score rests on):\n${anchorText()}\nThen, WITHOUT looking at those scores, score the three weakest sections again into "rubric2" (same fields); a gap of 2 on any criterion needs "reconciled".`;
  ev.anchors = ANCHORS;
  ev.rubric2 = [];
  ev.report = { version: 1, ran, findings: merged, waived, counts: Object.fromEntries(LAYERS.map((l) => [l, Object.fromEntries(["blocker", "major", "minor"].map((s) => [s, merged.filter((f) => f.layer === l && f.severity === s).length]))])) };
  ev.acknowledged = existsSync(evidencePath) && JSON.parse(readFileSync(evidencePath, "utf8")).runId === ev.runId ? (JSON.parse(readFileSync(evidencePath, "utf8")).acknowledged ?? []) : [];
  writeFileSync(evidencePath, JSON.stringify(ev, null, 2));

  if (args.includes("--json")) console.log(JSON.stringify(ev.report, null, 2));
  else {
    const order = { blocker: 0, major: 1, minor: 2 };
    for (const f of [...merged].sort((a, b) => order[a.severity] - order[b.severity] || LAYERS.indexOf(a.layer) - LAYERS.indexOf(b.layer))) console.log(`${f.severity.toUpperCase().padEnd(7)} ${f.layer.padEnd(11)} ${f.rule}  ${f.file}${f.where ? "  " + f.where : ""}\n        ${f.msg}`);
    for (const w of waived) console.log(`OVERRIDDEN  ${w.rule}  ${w.file}: ${w.reason}`);
    console.log(`\n${table(merged)}\nrecanica qc · ran ${ran.join(", ")} · ${merged.filter((f) => f.severity === "blocker").length} blocker · ${merged.filter((f) => f.severity === "major").length} major · ${merged.filter((f) => f.severity === "minor").length} minor\nevidence: ${evidencePath}\nNext: fix blockers; fix or acknowledge majors; open every screenshot; score each section and write 3+ critique items in the evidence; then run qc.mjs ${target} --verify.`);
  }
  process.exitCode = merged.some((f) => f.severity === "blocker") ? 1 : 0;
}

if (process.argv[1] && import.meta.url === new URL(`file://${resolve(process.argv[1])}`).href) main().catch((e) => { console.error(`qc: ${e.message}`); process.exit(2); });
