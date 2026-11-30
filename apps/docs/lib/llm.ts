import "server-only";
import { readFileSync } from "node:fs";
import { join } from "node:path";

/** Public base URL for links inside prompts. */
export const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? "https://recanica.aturanica.com";

/** The working rules, with source-only HTML comments removed. */
export function rulesGuide(): string {
  const source = readFileSync(join(process.cwd(), "../../docs/ai/rules.template.md"), "utf8");
  return source
    .replace(/^<!--[\s\S]*?-->\s*/, "")
    .replace(/<!--\s*copy-lint-ignore[^>]*-->/g, "")
    .trim();
}

export type LlmPrompt = { id: string; title: string; when: string; body: string };

/** Method-only prompts. No palette, component index or kit reference. */
export function prompts(): LlmPrompt[] {
  const guide = rulesGuide();

  return [
    {
      id: "apply",
      title: "Apply Recanica to this project",
      when: "Paste into an AI assistant at the root of an existing project. It applies the working method without imposing a look.",
      body: `Apply the Recanica working method to this project. Do not impose a Recanica look; the project owns its brand and design language.

## Your task
1. Inspect the project first: framework, styling approach, component library, global styles, root layout, existing tokens and decision log. Summarize in 3–5 bullets before changing anything.
2. Capture or confirm a short project brief: purpose, readers, main action, brand direction, stack, scope, done condition. Ask only questions that change the next decision.
3. Use the project’s own semantic tokens. If none exist, define them from the project’s brand and content; never use one semantic name for two meanings or define a variable from itself.
4. Rework shared parts before pages: button, input, card, table, navigation, dialog. Keep the project’s APIs. Do not change business logic, data fetching, routes or copy unless asked.
5. Check the rendered result at small and large containers: readable text, visible focus, working links, no overflow, sensible empty/loading/error states.
6. When done, list every file changed, decisions made and anything you could not map.

## Acceptance checklist
- A short project brief exists and was followed.
- Semantic tokens have one meaning each; no self-referential variables.
- Text, focus and controls are readable and usable in every theme the project supports.
- No horizontal overflow at small widths; navigation changes form when space runs out.
- Findings are PASS/WARN/FAIL with evidence and a concrete fix; warnings overridden with a reason.

${guide}`,
    },
    {
      id: "rules",
      title: "Copy the working rules",
      when: "Use when an assistant needs the rules only, without an adoption task.",
      body: guide,
    },
    {
      id: "build",
      title: "Build a screen with Recanica",
      when: "For a project that already follows Recanica. Replace the bracketed part with what you want built.",
      body: `Build the following screen using the project’s own UI system:

[DESCRIBE THE SCREEN — e.g. "A customers page with a search field, a status filter, a table of customers (name, email, plan, MRR), and a detail sheet when a row is clicked."]

Requirements:
- Recanica ships no required palette, font, radius, spacing scale or component set. Use the project’s brief, tokens and parts.
- Reuse existing parts. If a part is missing, add one part in the project’s system instead of scattering overrides.
- Verify at small, medium and large containers; navigation and tables change form when space runs out.
- Include empty, loading and error states.
- Use realistic placeholder data labelled as sample. No network calls unless asked.

${guide}`,
    },
    {
      id: "audit",
      title: "Audit UI against Recanica",
      when: "Paste with a screenshot or a component file. The assistant returns a prioritized list of fixes.",
      body: `Review the attached UI (screenshot or code) against the working rules below and the project’s own brief and tokens.
Return a prioritized list of fixes (most visible first). For each item: the evidence, the rule ID, the user impact and the exact fix.
Check: readable text and contrast, visible focus, control names, working links, overflow at small and large containers, consistent use of project parts, empty/loading/error states, and generic copy.
Mark each finding PASS, WARN or FAIL. Do not score whether it "feels like Recanica"; visual taste belongs to the project.

${guide}`,
    },
    {
      id: "rules-file",
      title: "Rules file for an AI assistant",
      when: "Save this as CLAUDE.md, AGENTS.md or .cursor/rules/recanica.mdc so future sessions follow the method automatically.",
      body: `# UI: Recanica working method

This project uses Recanica as a way of working, not a fixed look. Follow these rules for every UI change.

- User intent, the project brief, tokens and decision log win over Recanica defaults.
- Reuse the project’s parts. If a part is missing, add one part in the project’s system.
- Report PASS/WARN/FAIL with evidence and a concrete fix. Record reasons when intent overrides a warning.
- Update TODO.md before long work and at session end.
- Machine-readable rules: ${SITE}/llms-full.txt

${guide}`,
    },
  ];
}
