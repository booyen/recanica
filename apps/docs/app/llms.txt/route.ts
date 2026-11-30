import { SITE } from "@/lib/llm";

export const dynamic = "force-static";

// llmstxt.org format: a short, link-rich index for LLMs.
export function GET() {
  const body = `# Recanica

> Recanica is a way of doing UI work, not a look and not a component store. It supplies a working method and evidence-based checks. The project owns its brand, stack, components and visual language. Recanica ships no required palette, font, radius, spacing scale or component set.

Recanica ships no kit. The old UI kit lives in booyen/recanica-kit and is not part of the product.

Start in the user’s project with \`npx recanica start\`; it reports the next step. Capture a short project-owned brief, reuse the project’s parts, and verify with evidence. Never copy reference components as a default house style.

## Method
- [How it works](${SITE}/method): brief, index, build, check, verify, hand off
- [Working rules](${SITE}/docs): principles and method layers
- [Installation](${SITE}/docs/installation): start, init, optional kickoff, check, slop, decisions, MCP
- [Use with AI](${SITE}/docs/ai): prompts, MCP and machine-readable files

## Proof
- [Release proof](${SITE}/proof): two opposite projects pass the same source check
- [Limits](${SITE}/limits): what the checks do not claim

## Machine-readable
- [Full rules and prompts](${SITE}/llms-full.txt): working rules plus method-only prompts
`;
  return new Response(body, { headers: { "content-type": "text/plain; charset=utf-8" } });
}
