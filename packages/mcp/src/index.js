#!/usr/bin/env node
/**
 * Recanica MCP server (stdio).
 *   claude mcp add recanica -- npx -y @recanica/mcp
 *   { "mcpServers": { "recanica": { "command": "npx", "args": ["-y", "@recanica/mcp"] } } }
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

const data = JSON.parse(readFileSync(join(import.meta.dirname, "../data/recanica.json"), "utf8"));
const text = (t) => ({ content: [{ type: "text", text: t }] });

const STACK_HINTS = {
  nextjs: "Global styles and the project's font live in the app directory; keep tokens and parts in the project's own system.",
  "vite-react": "Global CSS lives in the project's entry stylesheet; keep tokens and parts in the project's own system.",
  "tailwind-v3": "Use the project's Tailwind theme as the source of truth; Recanica supplies no preset or token values.",
  html: "Define semantic values in the project's own CSS; use native HTML for interactions where it fits.",
  vue: "Import the project's global CSS from the app entry; values stay project-owned.",
  svelte: "Import the project's global CSS from the root layout; values stay project-owned.",
  astro: "Import the project's global CSS from the base layout; values stay project-owned.",
  angular: "Use the project's global stylesheet; values stay project-owned.",
  flutter: "Use the project's Flutter theme and typography; Recanica supplies no default values.",
  swiftui: "Use the project's SwiftUI theme and fonts; Recanica supplies no default values.",
  compose: "Use the project's Compose theme and typography; Recanica supplies no default values.",
};
const hint = (stack) => stack ? `\nStack hint: ${STACK_HINTS[stack] ?? "Use this stack's own conventions; all visual values are project-owned."}` : "";

// Sent when a tool connects, so every project starts at the same point however Recanica was shared.
const START = "Recanica is a working method, not a look. The old UI kit is archived outside the product. " +
  "In the user's project run `npx recanica start` first: it reads the brief and says the next step. " +
  "The project's brief, tokens, components and decision log win. Call get_rules before writing UI. " +
  "Write a short page brief first; build in the project's own system; look at the result at 1280px and 375px. " +
  "Done means an objective check, a rendered view and a recorded decision.";
const server = new McpServer({ name: "recanica", version: data.version }, { instructions: START });

server.registerTool("get_rules", {
  title: "Recanica working rules",
  description: "Authority, brief, project-owned tokens, reuse, responsive checks, copy, advisory defaults, decisions and verification. Read before writing UI.",
  inputSchema: {},
}, async () => text(data.rules));

server.registerTool("get_start", {
  title: "Where to start in a Recanica project",
  description: "The first steps for a person or AI tool, with a stack-neutral hint. No kit, palette or component set is required.",
  inputSchema: { stack: z.string().optional().describe("Optional stack, e.g. nextjs, flutter, html. Omit to detect in the project.") },
}, async ({ stack }) => text([
  "Recanica is a working method, not a look. The old kit is archived outside the product.",
  "1. Run `npx recanica start` and follow the reported next step.",
  "2. Capture a short brief: purpose, reader, main action, brand direction, stack, scope and done condition.",
  "3. Read `npx recanica decisions brief` and build with the project's own parts.",
  "4. Look at the page at 1280px and 375px; run `npx recanica verify --url <url>`, which checks source, copy, decisions and every rendered page.",
  "5. Record non-obvious decisions in `docs/ui/DECISIONS.md`.",
  hint(stack),
].filter(Boolean).join("\n")));

server.registerTool("get_checks", {
  title: "Recanica checks",
  description: "What each Recanica check does, what it blocks, and how to record an accepted advisory finding.",
  inputSchema: {},
}, async () => text([
  "# Recanica checks",
  "Checks are predicates with evidence. Warnings never block; explicit intent overrides advice with a recorded reason.",
  "- `npx recanica verify --url <url>` — the finish gate: source, copy, decisions and rendered pages in one run. DONE only when all pass.",
  "- `npx recanica check [paths]` — source-level defects and project-relative advice.",
  "- `npx recanica audit <url>` — rendered links, focus, overflow, overlap, labels and contrast where measurable; crawls the site by default.",
  "- `npx recanica review <url>` — measured busyness and a keep / change / remove plan, with page structures to consider.",
  "- `npx recanica slop [paths] | --text \"…\"` — generic copy and generated-UI defaults.",
  "- `npx recanica decisions lint` — decision-log shape, guards and supersedes.",
  "- `npx recanica guard` — the same checks on changed files in hooks and CI.",
  "accepted deviation: add a rule, path and reason to recanica.config.json \"allow\"; `recanica-ignore: <reason>` works on one line.",
].join("\n")));

server.registerTool("get_kickoff_questions", {
  title: "Kickoff questions",
  description: "Plain-language questions to ask at the start of a project, each with fixed options. Ask in these words, one group at a time; never invent people or teams. Save answers as JSON and run `npx recanica kickoff --answers <file>`.",
  inputSchema: {},
}, async () => text([data.kickoffHowToAsk ?? "", ...(data.kickoff ?? []).map((q) => `\n- ${q.id} [${q.group}] ${q.q}${q.askIf ? `  (ask only if ${q.askIf})` : ""}\n  why: ${q.why}${q.example ? `\n  e.g. ${q.example}` : ""}${(q.options ?? []).map((o) => `\n  · ${o.label}${o.free ? "" : `  → ${JSON.stringify(o.value)}`}`).join("")}\n  default: ${JSON.stringify(q.default)}`)].join("\n")));

server.registerTool("check_copy", {
  title: "Check copy for AI phrasing",
  description: "Check a piece of UI copy (headline, button, empty state, decision entry) against Recanica's copy rules. Run it on your own words before writing them.",
  inputSchema: { text: z.string().describe("The copy to check") },
}, async ({ text: t }) => {
  const hits = [];
  for (const [src, flags, msg, level] of data.copyRules ?? []) {
    const m = t.match(new RegExp(src, flags));
    if (m) hits.push(`${level === "error" ? "must-fix" : "should"}: "${m[0]}" ${msg}`);
  }
  return text(hits.length ? hits.join("\n") : "No slop found. (This finds generic phrasing; it can't judge whether the copy is specific to the reader.)");
});

server.registerTool("get_setup", {
  title: "Set up Recanica in a project",
  description: "How to add the working method to any stack. Installs no reference kit, token package or component set.",
  inputSchema: { stack: z.string().optional().describe("Optional stack, e.g. nextjs, flutter. Omit to detect.") },
}, async ({ stack }) => text([
  "Set up Recanica in the project:",
  "1. Run `npx recanica init --yes` (inside a bigger build: `--role guest --owns \"src/ui/**\"`). It installs only the CLI and guards, and writes AGENTS.md, skills, config, hooks and CI.",
  "2. Run `npx recanica start`; if there is no brief, capture only what changes the next decision.",
  "3. Build in the project's own system. Reuse a part; if one is missing, add one shared part.",
  "4. Look at the result at 1280px and 375px, then run `npx recanica verify --url <url>`; DONE only when source, copy, decisions and rendered pages all pass.",
  "No Recanica token package, component set or theme is installed.",
  hint(stack),
].filter(Boolean).join("\n")));

server.registerPrompt("apply-recanica", {
  title: "Apply Recanica to this project",
  description: "Adopt the method with a brief, a rework plan and checks. Rebuild in the project's own system; no kit to install.",
  argsSchema: {
    stack: z.string().optional().describe("Known stack, e.g. nextjs, flutter. Leave empty to detect."),
    route: z.string().optional().describe("Page route to start with. Leave empty to review the whole site."),
  },
}, ({ stack, route }) => ({
  messages: [{
    role: "user",
    content: {
      type: "text",
      text: [
        "Apply Recanica to this project. Use the project's brief, parts and decision log; there is no kit to install.",
        stack ? `The stack is ${stack}.` : "First tell me the stack and where global styles live.",
        route ? `Start with ${route}.` : "Start with the busiest page.",
        "1. Run `npx recanica start`, then `npx recanica decisions brief`.",
        "2. Start the dev server and run `npx recanica review <url> --crawl`. Read the plan.",
        "3. For each page, busiest first: agree its purpose, its one action, and what to keep, change or remove. Use the recanica-page prompt for the brief.",
        "4. Rebuild agreed pages in the project's own system. Fix shared parts, not one-off patches.",
        "5. Look at each page at 1280px and 375px. Run `npx recanica verify --url <url>`; report DONE only when every stage passes.",
        "6. Record decisions and traps in `docs/ui/DECISIONS.md` with guards. Show the user what changed.",
        "",
        "Follow these rules:",
        "",
        data.rules,
      ].join("\n"),
    },
  }],
}));

server.registerPrompt("recanica-page", {
  title: "Design or explain a page the Recanica way",
  description: "Write a brief before building, check the rendered page, or explain why an existing page is laid out as it is.",
  argsSchema: {
    route: z.string().describe("The page route, e.g. /dashboard/invoices"),
    mode: z.enum(["build", "explain"]).optional().describe("build (default): new page, redesign or rework. explain: reconstruct the reasoning of an existing page."),
  },
}, ({ route, mode }) => ({
  messages: [{
    role: "user",
    content: {
      type: "text",
      text: [
        mode === "explain"
          ? `Explain the page ${route}: follow step E of the skill below. Be honest where the reasoning is weak.`
          : `Design the page ${route}: follow steps 1–6 of the skill below. Write the brief and show it to me before building.`,
        "Use the project's own parts. Look at the rendered page at 1280px and 375px, run the checks, and record decisions.",
        "Brief template:",
        "",
        data.skills["recanica-page"]["brief-template.md"],
        "",
        data.skills["recanica-page"]["SKILL.md"],
        "",
        "Recanica rules:",
        data.rules,
      ].join("\n"),
    },
  }],
}));

await server.connect(new StdioServerTransport());
