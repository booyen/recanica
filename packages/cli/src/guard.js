/**
 * recanica guard — the check that runs on its own, so the rules don't depend on being remembered.
 *
 *   npx recanica guard                  files changed since the last commit (plus new files)
 *   npx recanica guard --staged         staged files (git pre-commit hook)
 *   npx recanica guard --hook claude    Claude Code Stop hook: blocks the agent from finishing until the
 *                                       files it changed pass (exit 2, findings on stderr)
 *   npx recanica guard --render         also audit the changed pages in a browser (on by default for the hook)
 *
 * Rendered check: when the dev server is running (recanica.config.json "devUrl", or the stack's usual port) and
 * Playwright is installed, the pages behind the changed files are opened at 375 and 1280px and must-level layout
 * findings block too (sideways scroll, cut-off labels, overflow, overlap, dead links). Up to 3 pages, so it stays quick.
 * No dev server or no Playwright: the code check still runs, and the agent is told the pages weren't looked at.
 *
 * What fails:
 *   - pre-commit, plain runs and the Claude hook: objective must-level findings only.
 *   - advisory findings are reported with evidence and a fix; explicit intent can override them with a reason.
 * The hook blocks at most 3 times per session, so an unfixable finding can't trap the agent in a loop.
 */
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { check } from "./check.js";
import { loadConfig } from "./config.js";

const git = (root, args) => {
  const r = spawnSync("git", args, { cwd: root, encoding: "utf8" });
  return r.status === 0 ? r.stdout.split("\n").map((s) => s.trim()).filter(Boolean) : null;
};

export function changedFiles(root, { staged = false } = {}) {
  if (!git(root, ["rev-parse", "--is-inside-work-tree"])) return null; // not a git repo: check everything
  if (staged) return git(root, ["diff", "--cached", "--name-only", "--diff-filter=ACMR", "--relative"]) ?? [];
  const hasHead = git(root, ["rev-parse", "--verify", "HEAD"]);
  const tracked = hasHead ? git(root, ["diff", "--name-only", "--diff-filter=ACMR", "--relative", "HEAD"]) ?? [] : git(root, ["ls-files"]) ?? [];
  const untracked = git(root, ["ls-files", "--others", "--exclude-standard"]) ?? [];
  return [...new Set([...tracked, ...untracked])].filter((f) => existsSync(join(root, f)));
}

/** The routes behind changed files (Next app/pages router, SvelteKit, Astro, plain HTML). Dynamic routes are skipped. */
export function routesFor(files) {
  const routes = new Set();
  let ui = false;
  for (const f of files) {
    if (/\.(tsx|jsx|vue|svelte|astro|html|css|scss|mdx)$/.test(f)) ui = true;
    let m, r = null;
    if ((m = f.match(/(?:^|\/)app\/(.*?)\/?page\.(?:tsx|jsx|ts|js|mdx)$/))) r = m[1];
    else if ((m = f.match(/(?:^|\/)pages\/(?!api\/|_)(.*?)\.(?:tsx|jsx|astro|vue)$/))) r = m[1].replace(/(?:^|\/)index$/, "");
    else if ((m = f.match(/(?:^|\/)routes\/(.*?)\/?\+page\.svelte$/))) r = m[1];
    else if ((m = f.match(/^(?:public\/)?(.*?)\.html$/))) r = m[1] === "index" ? "" : m[1].replace(/\/index$/, "") + (m[1].endsWith("index") ? "" : ".html");
    if (r === null) continue;
    r = r.split("/").filter((seg) => !/^\(.*\)$/.test(seg)).join("/"); // route groups (marketing) don't appear in the URL
    if (/\[|\]/.test(r)) continue; // [id]: we don't know a real value
    routes.add("/" + r);
  }
  if (!routes.size && ui) routes.add("/"); // a shared part changed: at least look at the home page
  return [...routes].slice(0, 3);
}

const DEFAULT_PORTS = { nextjs: 3000, "vite-react": 5173, vue: 5173, svelte: 5173, astro: 4321, angular: 4200 };
async function devServer(root, cfg) {
  const cands = cfg.devUrl ? [cfg.devUrl] : [...new Set([DEFAULT_PORTS[cfg.project?.stack], 3000, 5173, 4321].filter(Boolean))].map((p) => `http://localhost:${p}`);
  if (!cfg.devUrl && !existsSync(join(root, "package.json"))) return null;
  for (const url of cands) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(800), redirect: "manual" });
      if (res.status < 500) return url;
    } catch {}
  }
  return null;
}

function readHookInput() {
  try { return JSON.parse(readFileSync(0, "utf8") || "{}"); } catch { return {}; }
}

export async function runGuard(root, flags, log) {
  const hook = flags.hook === "claude";
  const input = hook ? readHookInput() : {};
  const files = changedFiles(root, { staged: !!flags.staged });
  if (files && !files.length) { if (!hook) log("recanica guard: no changed files."); return 0; }
  const { hits } = check(root, files ?? [], { all: true });
  // The brief reminder is for the start of a session (recanica start), not a reason to block a finished turn.
  const relevant = hits.filter((h) => h.rule !== "brief");
  const failing = relevant.filter((h) => h.level === "error");
  const advice = relevant.filter((h) => h.level !== "error");

  // The rendered pages: what code can't show (sideways scroll, cut-off labels, overflow, overlap, dead links).
  const rendered = [];
  let renderNote = "";
  if ((hook || flags.render) && !flags.staged && files) {
    const routes = routesFor(files);
    const base = routes.length ? await devServer(root, loadConfig(root)) : null;
    if (routes.length && !base) renderNote = "Pages not looked at: no dev server running. Start it so the guard can check the rendered pages too.";
    if (base) {
      const { auditPages } = await import("./audit.js");
      const r = await auditPages(routes.map((p) => new URL(p, base).href), { widths: [375, 1280], maxPages: 3 }).catch(() => null);
      if (!r) renderNote = "Pages not looked at: Playwright isn't installed (npm i -D playwright && npx playwright install chromium).";
      else for (const res of r.results) for (const i of res.must) rendered.push(`✗ ${new URL(res.url).pathname} @ ${res.width}px  ${i.rule}: ${i.detail}`);
    }
  }

  if (!failing.length && !rendered.length) {
    const note = advice.length
      ? `\nrecanica guard: ${advice.length} advisory finding(s). They do not block; use the project brief to decide.`
      : "";
    if (!hook) log(`recanica guard: ${files ? files.length : "all"} files · clean.${note}${renderNote ? `\n${renderNote}` : ""}`);
    else if (advice.length) process.stderr.write(`recanica guard: ${advice.length} advisory finding(s); not blocking.\n`);
    return 0;
  }

  const show = (h) => `${h.level === "error" ? "✗" : "!"} ${h.file}:${h.line}  ${h.message}: “${h.match.slice(0, 60)}”\n    → ${h.fix}`;
  const lines = [
    ...failing.slice(0, 40).map(show),
    ...(rendered.length ? ["", "On the rendered pages (npx recanica audit for details):", ...rendered.slice(0, 20)] : []),
  ];
  const more = failing.length > 40 ? `\n… and ${failing.length - 40} more (npx recanica check)` : "";
  const adviceLines = advice.length ? ["", "Advisory (not blocking):", ...advice.slice(0, 10).map(show)] : [];

  if (hook) {
    // Cap the blocks per session so the agent can always hand back to the human.
    const key = join(tmpdir(), `recanica-guard-${String(input.session_id ?? "x").replace(/[^\w-]/g, "")}`);
    const n = existsSync(key) ? Number(readFileSync(key, "utf8")) || 0 : 0;
    if (n >= 3) {
      process.stderr.write(`recanica guard: ${failing.length} objective finding(s) still open after 3 rounds. Tell the human which ones and why.\n`);
      return 0;
    }
    writeFileSync(key, String(n + 1));
    process.stderr.write(`Recanica: what you changed has ${failing.length + rendered.length} objective defect(s). Fix them before you finish:
point to the evidence, apply the concrete fix, or add \`recanica-ignore: <reason>\` for a deliberate exception.
Advisory findings are project decisions and do not block.

${lines.join("\n")}${more}${adviceLines.join("\n")}
`);
    return 2;
  }
  log(lines.join("\n") + more + adviceLines.join("\n"));
  log(`\nrecanica guard: ${failing.length + rendered.length} must-fix in ${files ? files.length : "all"} files. Fix the evidence-backed defect, or add \`recanica-ignore\` with a reason.`);
  return 1;
}
