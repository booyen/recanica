#!/usr/bin/env node
/**
 * Recanica update check (zero dependencies, Node 18+).
 *   node update-check.mjs            compare this copy with the latest published one
 *   node update-check.mjs --json
 *   node update-check.mjs --latest <url-or-file>   compare with another source (tests)
 * It never downloads or installs anything: it only says whether a newer version
 * exists and which command would install it. The agent must ask the user first.
 * Always exits 0, so a failed check never blocks work.
 */
import { readFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { homedir } from "node:os";
import { fileURLToPath } from "node:url";

const LATEST = "https://raw.githubusercontent.com/booyen/recanica/main/skills/recanica/SKILL.md";
const HERE = dirname(fileURLToPath(import.meta.url));

/** The `version:` line from a SKILL.md frontmatter, or null. */
export function versionOf(text) {
  const head = /^---\n([\s\S]*?)\n---/.exec(text)?.[1] ?? "";
  return /^\s*version:\s*["']?(\d+\.\d+\.\d+)/m.exec(head)?.[1] ?? null;
}

/** -1, 0 or 1, comparing a.b.c numbers. */
export function compare(a, b) {
  const x = a.split(".").map(Number), y = b.split(".").map(Number);
  for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] < y[i] ? -1 : 1;
  return 0;
}

/** The install command that replaces this copy where it already lives. */
export function command(skillDir) {
  const home = homedir();
  const global = [".agents", ".claude", ".codex", ".cursor", ".gemini"].some((d) => skillDir.startsWith(join(home, d) + "/"));
  return `npx skills add booyen/recanica -y${global ? " -g" : ""}`;
}

async function latestText(source) {
  if (!/^https?:/.test(source)) return readFileSync(source, "utf8");
  const res = await fetch(source, { signal: AbortSignal.timeout(5000), headers: { "user-agent": "recanica-update-check" } });
  if (!res.ok) throw new Error("HTTP " + res.status);
  return res.text();
}

async function main() {
  const args = process.argv.slice(2);
  const json = args.includes("--json");
  const i = args.indexOf("--latest");
  const source = i >= 0 ? args[i + 1] : LATEST;
  const skillDir = dirname(HERE);
  const skillFile = join(skillDir, "SKILL.md");
  const local = existsSync(skillFile) ? versionOf(readFileSync(skillFile, "utf8")) : null;

  let result;
  try {
    const latest = versionOf(await latestText(source));
    if (!local || !latest) result = { status: "unknown", local, latest, msg: "No version number to compare. Carry on." };
    else if (compare(local, latest) < 0) result = { status: "update", local, latest, command: command(skillDir), msg: `Recanica ${latest} is out; this is ${local}. Ask the user before running: ${command(skillDir)}` };
    else result = { status: "current", local, latest, msg: `Recanica ${local} is the latest.` };
  } catch (e) {
    result = { status: "offline", local, latest: null, msg: `Could not check (${e.message}). Carry on with ${local ?? "this version"}.` };
  }
  if (json) console.log(JSON.stringify(result));
  else console.log(`${{ update: "UPDATE", current: "OK", offline: "SKIP", unknown: "SKIP" }[result.status]}  ${result.msg}`);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) main();
