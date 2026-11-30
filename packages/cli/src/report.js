/**
 * recanica report — how closely a project follows Recanica, in one page.
 *
 *   npx recanica report                         code: must-fix, slop, shared parts, kickoff, decisions, version
 *   npx recanica report --url http://localhost:3000   also the rendered pages (crawls up to 30 pages at 375 / 1280px)
 *   npx recanica report --out recanica-report.md       write it to a file (CI artifact, weekly check)
 *   npx recanica report --json
 *
 * Status: on track (nothing must-fix, kickoff done, current version) · needs attention · off track (must-fix found).
 * Always exits 0 so it can run on a schedule; add --strict to fail when the status is off track.
 */
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { check } from "./check.js";
import { loadConfig } from "./config.js";
import { lintDecisions, loadDecisions } from "./decisions.js";
import { SLOP } from "./slop-list.js";

const SLOP_IDS = new Set(["copy", "design-slop", "gradient", ...SLOP.map((s) => s.id)]);
const SHARED_IDS = new Set(["hand-built", "structure", "repeated-classes"]);

export async function runReport(root, flags, log, { version, latest, knownRules }) {
  const cfg = loadConfig(root);
  const { files, hits } = check(root, flags._ ?? [], { all: true });
  const must = hits.filter((h) => h.level === "error");
  const should = hits.filter((h) => h.level !== "error" && h.rule !== "kickoff");
  const slop = hits.filter((h) => SLOP_IDS.has(h.rule));
  const shared = hits.filter((h) => SHARED_IDS.has(h.rule));
  const byRule = new Map();
  for (const h of hits) if (h.rule !== "kickoff") byRule.set(h.rule, (byRule.get(h.rule) ?? 0) + 1);
  const top = [...byRule].sort((a, b) => b[1] - a[1]).slice(0, 8);
  const decisions = loadDecisions(cfg);
  const decisionErrors = lintDecisions(cfg, knownRules).filter((p) => p.level === "error").length;

  let rendered = null;
  const url = typeof flags.url === "string" ? flags.url : cfg.devUrl;
  if (url) {
    const { auditPages } = await import("./audit.js");
    const r = await auditPages([new URL("/", url).href], { widths: [375, 1280], crawl: true, maxPages: Number(flags.pages) || 30 }).catch(() => null);
    rendered = r ? { pages: r.pages, must: r.must, should: r.should, failingPages: new Set(r.results.filter((x) => x.must.length).map((x) => new URL(x.url).pathname)).size,
      top: [...r.results.flatMap((x) => x.must.map((i) => i.rule)).reduce((m, k) => m.set(k, (m.get(k) ?? 0) + 1), new Map())].sort((a, b) => b[1] - a[1]).slice(0, 6) } : { error: "Playwright isn't installed, or the site didn't respond" };
  }

  const outdated = latest && version && latest !== version;
  const offTrack = must.length > 0 || (rendered?.must ?? 0) > 0 || decisionErrors > 0;
  const attention = !cfg.project || outdated || should.length > 20 || shared.length > 0;
  const status = offTrack ? "off track" : attention ? "needs attention" : "on track";

  const data = {
    status, version, latest, kickoff: !!cfg.project, files, must: must.length, should: should.length,
    slop: { must: slop.filter((h) => h.level === "error").length, should: slop.filter((h) => h.level !== "error").length },
    sharedParts: { findings: shared.length, handBuilt: shared.filter((h) => h.rule === "hand-built").length, repeated: shared.filter((h) => h.rule === "repeated-classes").length },
    decisions: { entries: decisions.entries.length, errors: decisionErrors }, top, rendered,
  };
  if (flags.json) { process.stdout.write(JSON.stringify(data, null, 2) + "\n"); return flags.strict && offTrack ? 1 : 0; }

  const next = [];
  if (!cfg.project) next.push("Run the kickoff: `npx recanica kickoff`.");
  if (outdated) next.push(`Upgrade Recanica (${version} → ${latest}): \`npx recanica upgrade\`.`);
  if (must.length) next.push(`Fix the ${must.length} must-fix findings in the code: \`npx recanica check\`.`);
  if (rendered?.must) next.push(`Fix the ${rendered.failingPages} page${rendered.failingPages === 1 ? "" : "s"} that fail on screen: \`npx recanica audit ${url} --crawl\`.`);
  if (shared.length) next.push(`Replace ${shared.length} hand-built or copied pieces with shared parts.`);
  if (slop.length) next.push(`Clear the slop: \`npx recanica slop\` (list: \`npx recanica slop --list\`).`);
  if (decisionErrors) next.push("Fix the decision log: `npx recanica decisions lint`.");

  const md = `# Recanica report · ${cfg.project?.name || root.split("/").pop()}

**Status: ${status}.** ${new Date().toISOString().slice(0, 10)}

| | |
|---|---|
| Recanica version | ${version}${outdated ? ` (latest ${latest})` : latest ? " (latest)" : ""} |
| Kickoff | ${cfg.project ? "done" : "not done"} |
| Must-fix in code | ${must.length} (${files} files) |
| Should-fix in code | ${should.length} |
| AI slop | ${data.slop.must} must-fix · ${data.slop.should} should |
| Shared parts | ${shared.length ? `${data.sharedParts.handBuilt} hand-built · ${data.sharedParts.repeated} copied class strings` : "all pages use shared parts"} |
| Decision log | ${decisions.entries.length} entries${decisionErrors ? ` · ${decisionErrors} problems` : ""} |
${rendered ? (rendered.error ? `| Rendered pages | not checked: ${rendered.error} |\n` : `| Rendered pages | ${rendered.pages} checked at 375 / 1280px · ${rendered.failingPages} failing · ${rendered.must} must-fix |\n`) : "| Rendered pages | not checked (add --url, or set devUrl in recanica.config.json) |\n"}
${top.length ? `## Most frequent findings\n\n${top.map(([r, n]) => `- ${r}: ${n}`).join("\n")}\n` : ""}${rendered?.top?.length ? `\n## On screen\n\n${rendered.top.map(([r, n]) => `- ${r}: ${n}`).join("\n")}\n` : ""}
## Next
${next.length ? next.map((n) => `- ${n}`).join("\n") : "- Nothing. Keep the guards on."}
`;
  if (typeof flags.out === "string") { writeFileSync(join(root, flags.out), md); log(`Wrote ${flags.out} · status: ${status}`); }
  else log(md);
  return flags.strict && offTrack ? 1 : 0;
}
