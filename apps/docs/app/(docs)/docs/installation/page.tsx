import { CodeBlock } from "@/components/docs/code-block";
import { DocsPageHeader, H2, InlineCode, P, Pager } from "@/components/docs/page-header";

export const metadata = { title: "Installation" };

export default function Page() {
  return (
    <>
      <DocsPageHeader
        title="Installation"
        description="Add the working method to a project. The project keeps its own stack, theme and parts."
      />
      <H2 id="start">1. See the next step</H2>
      <P>Run <InlineCode>start</InlineCode> at the project root. It reports what is missing and the exact command to run next.</P>
      <CodeBlock lang="bash" code="npx recanica start" />

      <H2 id="init">2. Set up the guards</H2>
      <P><InlineCode>init</InlineCode> installs the guards and writes the project’s <InlineCode>AGENTS.md</InlineCode>. In a bigger build, add <InlineCode>--role guest --owns “src/ui/**”</InlineCode> so the UI work stays inside its scope.</P>
      <CodeBlock lang="bash" code="npx recanica init" />

      <H2 id="kickoff">Optional: capture the brief</H2>
      <P>Answer in chat or in a short project-owned file. The questionnaire is a helper, not a ceremony.</P>
      <CodeBlock lang="bash" code="npx recanica kickoff" />

      <H2 id="check">3. Check changed files</H2>
      <P>The check reports source predicates with evidence. A blocker needs a reproducible problem and a concrete fix; advice can be overridden with a recorded reason.</P>
      <CodeBlock lang="bash" code={`npx recanica check src        # exit 1 on errors
npx recanica check src --all  # include warnings`} />

      <H2 id="slop">4. Check copy</H2>
      <P>Use <InlineCode>slop</InlineCode> when a line sounds generic. It flags phrasing; specificity stays a human judgement.</P>
      <CodeBlock lang="bash" code={'npx recanica slop --text "Extract the one action from this paragraph"'} />

      <H2 id="verify">5. Verify before claiming done</H2>
      <P>One command runs every stage: the source check, the copy check, the decision lint and the rendered audit. It reports <InlineCode>DONE</InlineCode> only when all four pass, and writes the record next to the decision log.</P>
      <CodeBlock lang="bash" code={`npx recanica verify --url http://localhost:3000
# DONE · source, copy, decisions and 10 rendered pages pass at 375/900/1280px`} />

      <H2 id="decisions">6. Record decisions</H2>
      <P>Keep decisions in force and mistakes already caught in <InlineCode>docs/ui/DECISIONS.md</InlineCode>. Lint the log before a handoff.</P>
      <CodeBlock lang="bash" code={`npx recanica decisions brief
npx recanica decisions lint`} />

      <H2 id="mcp">MCP setup</H2>
      <P>The MCP server is optional. Add it to an assistant that supports MCP so it can fetch the same rules during a session.</P>
      <CodeBlock lang="bash" code="claude mcp add recanica -- npx -y @recanica/mcp" />

      <P>No visual package, token import, transpile step, copied components or theme provider is required. Recanica ships no required palette, font, radius, spacing scale or component set.</P>
      <Pager href="/docs/installation" />
    </>
  );
}
