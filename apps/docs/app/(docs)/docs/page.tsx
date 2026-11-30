import Link from "next/link";

import { CodeBlock } from "@/components/docs/code-block";
import { DocsPageHeader, H2, P, Pager } from "@/components/docs/page-header";
import { Surface } from "@/components/docs/ui";
import { rulesGuide } from "@/lib/llm";

export const metadata = { title: "Working rules" };

const principles = [
  ["Project-owned", "The project chooses its colours, type, shape and spacing. Recanica does not ship a required look."],
  ["Skill-first", "Write the brief, agree the structure, build from shared parts, then check the result."],
  ["Evidence-based", "Checks cover links, overflow, accessibility and consistency within the project."],
  ["Reusable", "When something repeats, make it a part. Naming and reuse keep pages predictable."],
];

const layers = [
  ["Brief", "Purpose, readers, one action, brand direction, stack, scope and done condition."],
  ["Component index", "The parts the project already owns, plus one new shared part when none fits."],
  ["Build", "The smallest change in the project’s own system, tokens and conventions."],
  ["Check", "Source predicates with reproducible evidence, a rule ID and one concrete fix."],
  ["Rendered verification", "Real content at small and large widths: readable text, visible focus, working links, no overflow."],
  ["Handoff", "Non-obvious decisions in docs/ui/DECISIONS.md and one line in TODO.md."],
];

const checks = [
  ["npx recanica verify --url <url>", "Every stage in one run: source, copy, decisions and rendered pages at 375/900/1280.", "DONE only when all pass; writes docs/ui/VERIFY.md."],
  ["npx recanica check .", "Source predicates: brief presence, placeholder copy, hand-built parts, repeated classes and generated-UI defaults.", "Blocks on reproducible defects only."],
  ["npx recanica slop --text \"…\"", "Generic copy, filler and assistant voice in a line of text.", "Advisory."],
  ["npx recanica decisions lint", "Decision-log format, status and pattern guards.", "Blocks on a broken entry or guard."],
];

export default function Page() {
  const guide = rulesGuide();

  return (
    <>
      <DocsPageHeader
        title="Recanica"
        description="A working method for making interface decisions, reusing parts and checking the rendered result. Recanica ships no required palette, font, radius, spacing scale or component set."
      />
      <H2 id="principles">Principles</H2>
      <div className="mt-flow grid gap-4 sm:grid-cols-2">
        {principles.map(([title, body]) => (
          <Surface key={title}>
            <p className="font-medium">{title}</p>
            <p className="mt-1 text-sm text-muted-foreground">{body}</p>
          </Surface>
        ))}
      </div>
      <H2 id="layers">Method layers</H2>
      <P>Each layer answers a question before the next one starts. Nothing in this sequence depends on a visual kit.</P>
      <ol className="mt-flow divide-y overflow-hidden rounded-xl border">
        {layers.map(([title, body], index) => (
          <li key={title} className="flex gap-4 bg-panel px-5 py-3">
            <span className="font-mono text-xs text-muted-foreground">{index + 1}</span>
            <span className="min-w-0">
              <span className="font-medium">{title}</span>
              <span className="block text-sm text-muted-foreground">{body}</span>
            </span>
          </li>
        ))}
      </ol>

      <H2 id="rules">Working rules</H2>
      <P>The same rules drive the CLI, the MCP server, the generated AGENTS.md and <Link href="/llms-full.txt" className="underline underline-offset-2">/llms-full.txt</Link>. Explicit project intent and the project brief outrank advice.</P>
      <div className="mt-flow">
        <CodeBlock lang="markdown" title="docs/ai/rules.template.md" code={guide} />
      </div>

      <H2 id="checks">Checks</H2>
      <P>Run these commands in the project. A blocker must show a reproducible problem and a concrete fix; style and copy findings warn.</P>
      <div className="mt-flow grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {checks.map(([command, covers, effect]) => (
          <Surface key={command} className="flex h-full flex-col gap-3">
            <code className="font-mono text-sm [overflow-wrap:anywhere]">{command}</code>
            <p className="text-sm text-muted-foreground">{covers}</p>
            <p className="mt-auto text-xs text-muted-foreground">{effect}</p>
          </Surface>
        ))}
      </div>
      <P>Setup and the full command reference are in <Link href="/docs/installation" className="underline underline-offset-2">Installation</Link>.</P>
      <Pager href="/docs" />
    </>
  );
}
