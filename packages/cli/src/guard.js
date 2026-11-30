/**
 * recanica guard — the check that runs on its own, so the rules don't depend on being remembered.
 *
 *   npx recanica guard                  files changed since the last commit (plus new files)
 *   npx recanica guard --staged         staged files (git pre-commit hook)
 *   npx recanica guard --hook claude    Claude Code Stop hook: blocks the agent from finishing until the
 *                                       files it changed pass (exit 2, findings on stderr)
 *
 * What fails:
 *   - pre-commit and plain runs: must-level findings (the same as `recanica check`).
 *   - the Claude hook: every finding in the files the agent changed, should-level included (gradients, hand-built
 *     cards, pixel spacing, slop). An agent either fixes it or adds `recanica-ignore` with a reason on the line,
 *     which a human then sees in review. Old findings in files it didn't touch don't block it.
 * The hook blocks at most 3 times per session, so an unfixable finding can't trap the agent in a loop.
 */
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { check } from "./check.js";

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

function readHookInput() {
  try { return JSON.parse(readFileSync(0, "utf8") || "{}"); } catch { return {}; }
}

export function runGuard(root, flags, log) {
  const hook = flags.hook === "claude";
  const input = hook ? readHookInput() : {};
  const files = changedFiles(root, { staged: !!flags.staged });
  if (files && !files.length) { if (!hook) log("recanica guard: no changed files."); return 0; }
  const { hits } = check(root, files ?? [], { all: true });
  // The kickoff reminder is for the start of a session (recanica start), not a reason to block a finished turn.
  const relevant = hits.filter((h) => h.rule !== "kickoff");
  const failing = hook ? relevant : relevant.filter((h) => h.level === "error");
  if (!failing.length) { if (!hook) log(`recanica guard: ${files ? files.length : "all"} files · clean.`); return 0; }

  const lines = failing.slice(0, 40).map((h) => `${h.level === "error" ? "✗" : "!"} ${h.file}:${h.line}  ${h.message}: “${h.match.slice(0, 60)}”\n    → ${h.fix}`);
  const more = failing.length > 40 ? `\n… and ${failing.length - 40} more (npx recanica check)` : "";

  if (hook) {
    // Cap the blocks per session so the agent can always hand back to the human.
    const key = join(tmpdir(), `recanica-guard-${String(input.session_id ?? "x").replace(/[^\w-]/g, "")}`);
    const n = existsSync(key) ? Number(readFileSync(key, "utf8")) || 0 : 0;
    if (n >= 3) {
      process.stderr.write(`recanica guard: ${failing.length} findings still open after 3 rounds. Tell the human which ones and why.\n`);
      return 0;
    }
    writeFileSync(key, String(n + 1));
    process.stderr.write(`Recanica: the files you changed break the design rules (${failing.length} findings). Fix them before you finish:
use the Recanica parts and tokens instead of hand-built elements, literal values, gradients or pixel spacing,
and plain copy instead of AI phrasing. If one is a deliberate exception, add \`recanica-ignore: <reason>\` on that line.

${lines.join("\n")}${more}
`);
    return 2;
  }
  log(lines.join("\n") + more);
  log(`\nrecanica guard: ${failing.length} must-fix in ${files ? files.length : "all"} files. Fix with tokens and parts, or add \`recanica-ignore\` with a reason.`);
  return 1;
}
