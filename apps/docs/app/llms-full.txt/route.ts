import { prompts, rulesGuide } from "@/lib/llm";

export const dynamic = "force-static";

export function GET() {
  const promptsText = prompts()
    .map((prompt) => `### ${prompt.title}\n\n${prompt.body}`)
    .join("\n\n---\n\n");
  const body = `${rulesGuide()}

## Prompts

${promptsText}
`;
  return new Response(body, { headers: { "content-type": "text/plain; charset=utf-8" } });
}
