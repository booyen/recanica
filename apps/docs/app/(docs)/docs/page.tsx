import { DocsPageHeader, H2, P, Pager } from "@/components/docs/page-header";
import { Surface } from "@/components/docs/ui";

export const metadata = { title: "Introduction" };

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

export default function Page() {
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
            <span className="font-mono text-xs text-muted-foreground">{String(index + 1).padStart(2, "0")}</span>
            <span className="min-w-0">
              <span className="font-medium">{title}</span>
              <span className="block text-sm text-muted-foreground">{body}</span>
            </span>
          </li>
        ))}
      </ol>
      <Pager href="/docs" />
    </>
  );
}
