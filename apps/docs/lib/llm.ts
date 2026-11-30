import "server-only";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import catalog from "./catalog.json";
import { blocks, components, patterns, web } from "./docs";

/** Public base URL for links inside prompts. Placeholder until a domain is chosen. */
export const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? "https://recanica.aturanica.com";

const TOKENS = join(process.cwd(), "../../packages/tokens");

/**
 * One self-contained stylesheet: generated variables + Tailwind scale + theme wiring.
 * (theme.css imports the generated files; inline them so a single paste works anywhere.)
 */
export function tokensCss() {
  const read = (f: string) => readFileSync(join(TOKENS, f), "utf8").trim();
  return [read("generated/css/variables.css"), read("generated/css/tailwind-theme.css"), read("theme.css").replace(/^@import "\.\/generated\/[^"]+";\n/gm, "")].join("\n\n");
}

type ColorRow = { token: string; light: string; dark: string };

/** Semantic colors with resolved hex values, from the generated token JSON. */
export function colorTable(): ColorRow[] {
  const t = JSON.parse(readFileSync(join(TOKENS, "generated/json/tokens.json"), "utf8")) as { color: { light: Record<string, string>; dark: Record<string, string> } };
  const kebab = (k: string) => k.replace(/[A-Z]/g, (c) => "-" + c.toLowerCase()).replace(/(\D)(\d)/g, "$1-$2");
  return Object.keys(t.color.light).map((k) => ({ token: kebab(k), light: t.color.light[k], dark: t.color.dark[k] }));
}

/* ---------- The working guide: the single block every prompt embeds ---------- */

export function brandGuide() {
  const colors = colorTable()
    .map((c) => `| --${c.token} | ${c.light} | ${c.dark} |`)
    .join("\n");
  const template = readFileSync(join(process.cwd(), "../../docs/ai/rules.template.md"), "utf8").replace(/^<!--[\s\S]*?-->\n/, "").replace(/ <!-- copy-lint-ignore[^>]*-->/g, "");
  return template.replace("{{COLOR_TABLE}}", colors);
}

export function componentIndex() {
  return components.map((c) => `- ${c.title} — ${c.description} \`import { … } from "@recanica/ui/components/${c.slug}"\``).join("\n");
}

export function patternIndex() {
  return [
    ...patterns.map((p) => `- Pattern · ${p.title} — ${p.description} (${SITE}/r/${p.slug}.json)`),
    ...blocks.map((b) => `- Block · ${b.title} — ${b.description} (${SITE}/r/${b.slug}.json)`),
    ...web.map((w) => `- Web · ${w.category} · ${w.slug} — ${w.description}${w.use ? ` When: ${w.use}` : ""} (${SITE}/r/${w.slug}.json)`),
  ].join("\n");
}

export function recipesIndex() {
  return catalog.webRecipes.map((r) => `- ${r.page}: ${r.sections.join(" → ")}${r.notes ? ` (${r.notes})` : ""}`).join("\n");
}

export function appLibraryIndex() {
  return catalog.appLibrary.map((c) => `- ${c.category}: ${c.description} → ${c.items.map((i) => i.label).join(", ")}`).join("\n");
}

/* ---------- Copy-paste prompts ---------- */

export type LlmPrompt = { id: string; title: string; when: string; body: string };

export function prompts(): LlmPrompt[] {
  const guide = brandGuide();
  const css = tokensCss();

  return [
    {
      id: "apply",
      title: "Apply Recanica to this project",
      when: "Paste into Claude Code, Cursor, Codex or any coding agent at the root of an existing project. It applies the working method without imposing a look.",
      body: `Apply the Recanica working method to this project. Do not impose a Recanica look; the project owns its brand and design language.

## Your task
1. Inspect the project first: framework, styling approach, component library, global styles, root layout, existing tokens and decision log. Summarize in 3–5 bullets before changing anything.
2. Capture or confirm a short project brief: purpose, readers, main action, brand direction, stack, scope, done condition. Ask only questions that change the next decision.
3. Establish or map the project's semantic tokens. The reference token file below is optional: use it only if the project has chosen those defaults. Never redefine a semantic name with a different meaning and never define a variable from itself.
4. Load the project's chosen fonts and theme. Do not add Geist, dark-first, a fixed radius, a weight policy or a pill shape just because they appear in Recanica reference material.
5. Rework shared parts before pages: button, input, card, table, navigation, dialog. Keep the project's APIs. Do not change business logic, data fetching, routes or copy unless asked.
6. Check the rendered result at small and large containers: readable text, visible focus, working links, no overflow, sensible empty/loading/error states.
7. When done, list every file changed, decisions made, and anything you could not map.

## Acceptance checklist
- A short project brief exists and was followed.
- Semantic tokens have one meaning each; no self-referential variables.
- Text, focus and controls are readable and usable in every theme the project supports.
- No horizontal overflow at small widths; navigation changes form when space runs out.
- Findings are PASS/WARN/FAIL with evidence and a concrete fix; warnings overridden with a reason.

${guide}
## Optional reference token file (recanica.css — Tailwind v4)
\`\`\`css
${css}
\`\`\`
`,
    },
    {
      id: "brand",
      title: "Project-owned tokens (any stack)",
      when: "For non-web or non-Tailwind projects (Flutter, SwiftUI, React Native, Figma, slides, email). The LLM gets the method and reference values only.",
      body: `Set up this project's own theme and tokens using the Recanica working method. Do not copy a Recanica visual identity.
Translate only the decisions the project has made into its native theming system (e.g. ThemeData in Flutter, Color assets in SwiftUI, a theme object in React Native, variables in Figma).
The values below are a reference set, not a required palette. Create a single theme/tokens file first, then apply it to existing screens. Do not change behavior or copy.
Report the file you created, the decisions recorded, and the screens you updated.

${guide}`,
    },
    {
      id: "build",
      title: "Build a screen with Recanica",
      when: "For a project that already has Recanica installed. Replace the bracketed part with what you want built.",
      body: `Build the following screen using the project's own UI system. Use the optional Recanica kit only if the project already chose it:

[DESCRIBE THE SCREEN — e.g. "A customers page with a search field, a status filter, a table of customers (name, email, plan, MRR), and a detail sheet when a row is clicked."]

Requirements:
- Reuse the project's parts and tokens. If a part is missing, add one part in the project's system instead of scattering overrides.
- Check the project's patterns first. The optional Recanica references below are starting points, not required anatomy.
- Verify at small, medium and large containers; navigation and tables change form when space runs out.
- Include empty, loading and error states.
- Use realistic placeholder data labelled as sample. No network calls unless asked.

## Optional Recanica component reference
${componentIndex()}

## Optional patterns, blocks and web sections
${patternIndex()}

## Optional website section orders
${recipesIndex()}

## Optional dashboard / portal page types
${appLibraryIndex()}

${guide}`,
    },
    {
      id: "audit",
      title: "Audit UI against Recanica",
      when: "Paste with a screenshot or a component file. The LLM returns a prioritized list of fixes.",
      body: `Review the attached UI (screenshot or code) against the working rules below and the project's own brief and tokens.
Return a prioritized list of fixes (most visible first). For each item: the evidence, the rule id, the user impact, and the exact fix.
Check: readable text and contrast, visible focus, control names, working links, overflow at small and large containers, consistent use of project parts, empty/loading/error states, and generic copy.
Mark each finding PASS, WARN or FAIL. Do not score whether it "feels like Recanica"; visual taste belongs to the project.

${guide}`,
    },
    {
      id: "rules",
      title: "Rules file (CLAUDE.md / .cursorrules / AGENTS.md)",
      when: "Save this as CLAUDE.md, AGENTS.md or .cursor/rules/recanica.mdc in a project so every future AI session follows Recanica automatically.",
      body: `# UI: Recanica working method

This project uses Recanica as a way of working, not a fixed look. Follow these rules for every UI change.

- User intent, the project brief, tokens and decision log win over Recanica defaults.
- Reuse the project's parts. If a part is missing, add one part in the project's system.
- Use the project's semantic tokens. Do not redefine a semantic name with a different meaning or define a variable from itself.
- Verify with evidence: readable text, visible focus, links, overflow, responsive behaviour, and consistent naming.
- Report PASS/WARN/FAIL with evidence and a concrete fix. Record reasons when intent overrides a warning.
- Update TODO.md before long work and at session end.
- Optional reference material: ${SITE}/docs · machine-readable: ${SITE}/llms-full.txt

${guide}`,
    },
  ];
}

/** Short markdown used by the "Copy for LLM" button on component/pattern/block pages. */
export function pageContext(kind: "component" | "pattern" | "block", title: string, description: string, code: string) {
  const intro =
    kind === "component"
      ? `Use the Recanica **${title}** component (@recanica/ui). ${description}`
      : `Recreate the Recanica **${title}** ${kind} in this project. ${description}`;
  return `${intro}

Use the project's own tokens and parts; treat this as a reference implementation, not a required look. Verify readable text, visible focus, working links, responsive behaviour and consistency with the project's other screens.
Working rules: ${SITE}/llms-full.txt

Reference implementation:
\`\`\`tsx
${code}
\`\`\`
`;
}
