import { CodeBlock } from "@/components/docs/code-block";
import { CopyButton } from "@/components/docs/copy-button";
import { DocsPageHeader, H2, P, Pager } from "@/components/docs/page-header";
import { Surface } from "@/components/docs/ui";
import { SITE, prompts, rulesGuide } from "@/lib/llm";

export const metadata = { title: "Use with AI", description: "Copy-paste prompts and machine-readable rules for the Recanica working method." };

const steps = [
  ["Open your project", "In Claude Code, Cursor, Codex, ChatGPT or any coding assistant, at the project root."],
  ["Copy a prompt", "“Apply Recanica” for a full pass, or a smaller prompt for one job."],
  ["Paste and run", "Each prompt carries the current working rules. The project owns every visual decision."],
];

export default function Page() {
  const list = prompts();
  const guide = rulesGuide();
  const files = [
    ["/llms.txt", "Method-first index in llmstxt.org format."],
    ["/llms-full.txt", "Working rules and method-only prompts in one file."],
  ];

  return (
    <>
      <DocsPageHeader
        title="Use with AI"
        description="Recanica is written to be read by LLMs. Copy a prompt into your tool inside your project, or point the tool at the machine-readable files."
      >
        <div className="flex flex-wrap gap-2 pt-2">
          <CopyButton value={list[0].body} label="Copy the apply prompt" />
          <CopyButton value={guide} label="Copy the working rules" />
        </div>
      </DocsPageHeader>

      <H2 id="how">How it works</H2>
      <ol className="mt-flow grid gap-4 sm:grid-cols-3">
        {steps.map(([title, body], index) => (
          <li key={title} className="rounded-xl border bg-panel p-panel">
            <span className="font-mono text-xs text-muted-foreground">{index + 1}</span>
            <p className="mt-2 font-medium">{title}</p>
            <p className="mt-1 text-sm text-muted-foreground">{body}</p>
          </li>
        ))}
      </ol>

      <H2 id="prompts">Prompts</H2>
      <P>Each prompt embeds the current rules. Recanica ships no required palette, font, radius, spacing scale or component set.</P>
      <div className="mt-flow space-y-4">
        {list.map((prompt) => (
          <Surface key={prompt.id}>
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h3 className="font-medium">{prompt.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{prompt.when}</p>
              </div>
              <CopyButton value={prompt.body} label={`Copy ${prompt.title}`} />
            </div>
            <pre className="mt-4 overflow-x-auto rounded-lg border bg-card p-4 font-mono text-[13px] leading-6"><code>{prompt.body}</code></pre>
          </Surface>
        ))}
      </div>

      <H2 id="rules">Working rules</H2>
      <P>The same source drives the CLI, the MCP server and these prompts.</P>
      <div className="mt-flow">
        <CodeBlock lang="markdown" title="rules.template.md" code={guide} />
      </div>

      <H2 id="mcp">MCP server</H2>
      <P>The server is optional. Add it to an assistant that supports MCP so the rules are available during a session.</P>
      <div className="mt-flow">
        <CodeBlock lang="bash" code="claude mcp add recanica -- npx -y @recanica/mcp" />
      </div>

      <H2 id="files">Machine-readable files</H2>
      <P>Point an agent at these URLs instead of pasting. Many tools fetch <code className="font-mono">llms.txt</code> automatically.</P>
      <div className="mt-flow divide-y overflow-hidden rounded-xl border">
        {files.map(([path, description]) => (
          <div key={path} className="flex items-center gap-3 bg-panel px-5 py-3">
            <a href={path} target="_blank" rel="noreferrer" className="font-mono text-sm hover:text-foreground">{path}</a>
            <span className="hidden flex-1 text-sm text-muted-foreground sm:block">{description}</span>
            <CopyButton value={`${SITE}${path}`} label={`Copy ${path} URL`} className="ml-auto" />
          </div>
        ))}
      </div>
      <Pager href="/docs/ai" />
    </>
  );
}
