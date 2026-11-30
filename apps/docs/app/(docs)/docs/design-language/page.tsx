import { DocsPageHeader, H2, InlineCode, P } from "@/components/docs/page-header";
import { TokenTable } from "@/components/docs/frame";
import { Pager } from "@/components/docs/pager";
import { CodeBlock } from "@/components/docs/code-block";

export const metadata = { title: "Method" };

/*
 * The chain from the method to the checks. Visual values are project-owned;
 * the checks cover reproducible findings and consistency inside one project.
 */
const chain: { principle: string; why: string; rules: string[]; built: string; checked: string }[] = [
  {
    principle: "Project-owned look",
    why: "The project decides what its interface looks like. Recanica does not ship a required identity.",
    rules: ["Set colour, type, shape and spacing in the project's tokens", "Choose the scheme, weights and radii that fit the project", "Record visual decisions in the decision log", "Use semantic tokens instead of literals in UI code"],
    built: "project tokens and docs/ui/DECISIONS.md",
    checked: "checks flag values that bypass the token layer; contrast and legibility are reviewed",
  },
  {
    principle: "Brief before build",
    why: "A page is a set of decisions about a reader. Agree them before writing code.",
    rules: ["Write purpose, reader and question order", "Say what is left out and why", "Show a mockup and agree keep / change / remove"],
    built: "recanica-page skill and docs/pages/<route>.md",
    checked: "review against the brief at 1280px and 375px",
  },
  {
    principle: "Reuse and naming",
    why: "Repeated UI should have one implementation and one name, so a fix reaches every use.",
    rules: ["Look up an existing part before writing markup", "Make a shared part when something repeats", "Change the part, not one page's copy of it", "Name parts after what they are"],
    built: "the project's parts and, when used, the optional kit",
    checked: "source check reports repeated hand-built markup and structure issues",
  },
  {
    principle: "Evidence before opinion",
    why: "Findings need a reproducible check and a concrete fix.",
    rules: ["Check links, overflow and overlap on the rendered page", "Check contrast, names, labels and keyboard access", "Compare each component instance with the others in the project"],
    built: "recanica check and recanica audit",
    checked: "0 must-fix findings; reported findings are fixed or accepted with a reason",
  },
  {
    principle: "Works in any space",
    why: "Components end up in sidebars, split panes and phones.",
    rules: ["Respond to the container, not just the screen", "Keep labels readable when space runs out", "Don't overflow the page"],
    built: "container-aware parts and responsive project rules",
    checked: "component QA at 240px, 400px and full width; page checks at 375, 900 and 1280px",
  },
  {
    principle: "Plain words",
    why: "People trust facts, not adjectives.",
    rules: ["Say what happens, with numbers and real nouns", "Buttons name the outcome", "No jargon or placeholder text"],
    built: "the project's word list and copy checks",
    checked: "copy check on source; page check on rendered text",
  },
  {
    principle: "The reader's language",
    why: "Money, dates and names should look the way the reader writes them.",
    rules: ["Format with the project's locale", "Use names and places readers recognise"],
    built: "locale helpers or the stack's Intl APIs",
    checked: "review checklist",
  },
];

export default function Page() {
  return (
    <>
      <DocsPageHeader
        title="Method"
        description="Recanica is a skill-first UI engineering method, not a fixed design system. The project owns the look; the method keeps decisions explicit, parts reusable and findings checkable."
      />
      <H2 id="principles">Principles</H2>
      <P>Seven working principles. Visual values are the project's; the method contributes the workflow and the checks.</P>
      <ul className="mt-6 divide-y rounded-2xl border">
        {chain.map((c, i) => (
          <li key={c.principle}>
            <a href={`#p-${i}`} className="grid gap-1 px-5 py-3.5 transition-colors hover:bg-accent/40 sm:grid-cols-[12rem_1fr] sm:gap-6">
              <span>{c.principle}</span>
              <span className="text-sm text-muted-foreground sm:text-base">{c.why}</span>
            </a>
          </li>
        ))}
      </ul>

      <H2 id="detail">Applying them</H2>
      {chain.map((c, i) => (
        <section key={c.principle} id={`p-${i}`} className="scroll-mt-20">
          <h3 className="pt-6 pb-2">{c.principle}</h3>
          <ul className="list-disc space-y-1 pl-5 text-muted-foreground">{c.rules.map((r) => <li key={r}>{r}</li>)}</ul>
        </section>
      ))}

      <H2 id="projects">In a new project</H2>
      <TokenTable keys="code"
        head={["Step", "What it protects"]}
        rows={[
          ["npx recanica start", "Says what the next step is"],
          ["npx recanica kickoff", "Records the project's decisions, scope and strictness"],
          ["Write the brief", "Purpose, reader and section order are agreed before code"],
          ["Build from the project's parts", "Reuse stays explicit; new parts are recorded"],
          ["npx recanica check src", "Token bypasses, copy findings and source-level consistency"],
          ["npx recanica audit http://localhost:3000 --crawl", "Rendered pages: dead links, overflow, names, labels, consistency"],
          ["Both in CI", "Findings are visible before merge"],
        ]}
      />
      <H2 id="levels">How findings are used</H2>
      <P>
        Checks report evidence, not taste. A project decides what to enforce through <InlineCode>recanica.config.json</InlineCode>,
        and records exceptions in code review.
      </P>
      <TokenTable
        head={["Type", "What it covers", "How the tools treat it"]}
        rows={[
          ["Blocking", "Dead links, unnamed controls, overflow, duplicate ids, broken token references", "0 must-fix findings in check and audit"],
          ["Reported", "Copy quality, consistency within the project, layout risks", "Reported with a file or path; fix it or record why in \"allow\" (rule, path, reason). An allow without a reason is ignored"],
          ["Project choice", "Colour, type, shape, spacing, light/dark default", "Set in the project's tokens and decision log; not fixed by Recanica"],
        ]}
      />
      <CodeBlock title="recanica.config.json" lang="json" code={`{
  "allow": [
    { "rule": "busy-table", "path": "/reports/**", "reason": "Finance compares nine columns side by side" }
  ]
}`} />

      <H2 id="type">Responsive type</H2>
      <P>
        Set type sizes and ranges in the project's tokens. Use rem so browser zoom works, keep body text readable on a
        phone, and check large numbers where they sit in narrow containers. The reference kit's values are a starting point,
        not a requirement.
      </P>

      <H2 id="limits">What checks can and can't tell you</H2>
      <P>
        Checks find reproducible problems: a link that fails, a control with no name, text that overflows, two instances
        of one part rendered differently. They can&apos;t tell you whether someone finishes the task or trusts what they see.
        Before shipping a reworked flow, watch a few real users do its main task and note where they hesitate.
      </P>

      <H2 id="existing">In an existing project</H2>
      <P>
        Adopting the method doesn&apos;t require a colour swap. Start with the checks, agree what each page is for, then rework
        the pages where the evidence shows a problem.
      </P>
      <TokenTable keys="code"
        head={["Step", "What happens"]}
        rows={[
          ["npx recanica review http://localhost:3000 --crawl", "Lists findings per page with the file or path to fix"],
          ["Agree per page", "Purpose, main action, keep / change / remove for each element"],
          ["Rebuild from the project's parts", "Use the project's structure and components, not a token swap over old markup"],
          ["Verify", "check and audit show no must-fix findings; look at the page again"],
        ]}
      />
      <P>
        With an AI tool, use the MCP prompt <InlineCode>apply-recanica</InlineCode> for a method pass. It should ask before changing
        a page. Pass <InlineCode>mode: reskin</InlineCode> only when a token swap is all you want.
      </P>

      <H2 id="layout">How layouts are decided</H2>
      <P>In this order. Each step narrows the next, so the layout follows the content and the task, not habit.</P>
      <TokenTable
        head={["Step", "Question", "Decides"]}
        rows={[
          ["1. Purpose", "What is the page for, who uses it, what is the main action, what must they see first?", "What leads and what can go"],
          ["2. Type", "Is it an overview, list, detail, form, settings, or a marketing page?", "Which structure in the project to start from"],
          ["3. Order", "In what order do people need things?", "Title and main action → key facts → working area → detail → rare actions"],
          ["4. Grouping", "What belongs together?", "Spacing and surfaces that match the grouping"],
          ["5. Frequency", "How often is each thing used?", "Visible, in a menu, or behind a click"],
          ["6. Width", "How wide should each block be for its content?", "Reading measure, full-width data, grids only for comparable items"],
          ["7. Adapting", "What happens when space runs out?", "Stack, scroll, menu or sheet, checked at 240px to 1280px"],
          ["8. Check", "Does it hold up with the reader and the measures?", "Mockup review, then check the rendered page"],
        ]}
      />
      <P>
        What pulls a layout in the wrong direction is habit: filling space, stacking every section, copying a generic dashboard.
        Steps 1, 2 and 8 exist to catch that before it becomes code.
      </P>

      <H2 id="enforced">How it&apos;s kept in place</H2>
      <P>
        Brief → decision → part → page → check. Rules live once in <InlineCode>docs/ai/rules.template.md</InlineCode>{" "}
        (served to AI tools via MCP, <InlineCode>/llms.txt</InlineCode> and the CLI). Checks run on source
        (<InlineCode>recanica check</InlineCode>) and on the rendered page (<InlineCode>recanica audit</InlineCode>),
        in this repo&apos;s CI and in any project.
      </P>
      <div className="mt-6">
        <TokenTable
          head={["Principle", "Built into", "Checked by"]}
          rows={chain.map((c) => [c.principle, c.built, c.checked])}
        />
      </div>

      <H2 id="sources">Where these ideas come from</H2>
      <P>Not all of this has the same weight. Some are decisions, some are standards, some are judgement calls that should be revisited.</P>
      <TokenTable
        head={["Source", "What it contributes"]}
        rows={[
          ["Project decisions", "The project's own identity, scope, strictness and repeated parts; recorded in the decision log"],
          ["Standards", "WCAG 2.2: contrast, target size, names and labels, visible focus. Intl APIs for locale formatting"],
          ["Established UI practice", "Usability heuristics, grouping, fewer choices, error recovery, line length, container-aware layout, accessible component patterns"],
          ["Judgement, to revisit", "Any threshold in a tool is a starting point. Calibrate it with real projects and user tests, not with a house style"],
        ]}
      />
      <Pager href="/docs/design-language" />
    </>
  );
}
