import { blocks, components, foundations, patterns, web } from "@/lib/docs";
import { SITE } from "@/lib/llm";

export const dynamic = "force-static";

// llmstxt.org format: a short, link-rich index for LLMs.
export function GET() {
  const body = `# Recanica

> Recanica is a way of doing UI work, not a look and not a component store. The project owns its brand, stack, components and visual language. Recanica supplies a working method, evidence-based checks and optional reference material. Two visually opposite projects can both follow it.

**Start here, however you were sent:** In the user's project run \`npx recanica start\`; it reports the next step and turns on the guards. Capture a short project-owned brief. Reuse the project's parts and tokens; use the optional Recanica kit only if the project chose it. Never copy reference components as a default house style.

Use ${SITE}/llms-full.txt for the complete working rules, reference tokens and optional component index in one file.

## Getting started
- [Introduction](${SITE}/docs)
- [Installation](${SITE}/docs/installation)
- [Theming](${SITE}/docs/theming)
- [Use with AI](${SITE}/docs/ai): copy-paste prompts for the Recanica working method
- [Reference token CSS](${SITE}/recanica.css): optional raw theme file

## Foundations
${foundations.map((f) => `- [${f.title}](${SITE}/docs/foundations/${f.slug}): ${f.description}`).join("\n")}

## Optional component reference
${components.map((c) => `- [${c.title}](${SITE}/docs/components/${c.slug}): ${c.description}`).join("\n")}

## Optional patterns
${patterns.map((p) => `- [${p.title}](${SITE}/docs/patterns/${p.slug}): ${p.description}`).join("\n")}

## Optional web sections
${web.map((w) => `- [${w.category} · ${w.title}](${SITE}/docs/web/${w.slug}): ${w.description}`).join("\n")}

## Optional blocks
${blocks.map((b) => `- [${b.title}](${SITE}/docs/blocks/${b.slug}): ${b.description}`).join("\n")}

## Demos
- [Sample website](${SITE}/site): every web section composed into real pages
- [Dashboard demo](${SITE}/demo): working app with page library at /demo/app/library
- [Customer portal](${SITE}/demo/portal)
`;
  return new Response(body, { headers: { "content-type": "text/plain; charset=utf-8" } });
}
