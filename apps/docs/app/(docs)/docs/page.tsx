import Link from "next/link";
import { ArrowRightIcon } from "lucide-react";
import { DocsPageHeader, H2, P } from "@/components/docs/page-header";
import { Pager } from "@/components/docs/pager";
import { SurfaceGrid } from "@recanica/ui/components/surface";
import { ListRow } from "@recanica/ui/components/layout";

export const metadata = { title: "Introduction" };

const principles = [
  ["Project-owned", "The project chooses its colours, type, shape and spacing. Recanica does not ship a required look."],
  ["Skill-first", "Write the brief, agree the structure, build from shared parts, then check the result."],
  ["Evidence-based", "Checks cover links, overflow, accessibility and consistency within the project."],
  ["Reusable", "When something repeats, make it a part. Naming and reuse keep pages predictable."],
];

const layers = [
  ["Page recipes", "Example section orders for common pages", "/docs/page-library"],
  ["Blocks", "Optional reference sections", "/docs/blocks"],
  ["Patterns", "Optional composed app UI", "/docs/patterns"],
  ["Components", "Optional accessible primitives", "/docs/components"],
  ["Foundations", "Reference tokens for colour, type, spacing, surfaces and navigation", "/docs/foundations/colors"],
];

export default function Page() {
  return (
    <>
      <DocsPageHeader
        title="Recanica"
        description="A skill-first UI engineering method for making interface decisions, reusing parts and checking the rendered result. The component kit is optional reference material."
      />
      <H2 id="principles">Principles</H2>
      <SurfaceGrid className="sm:grid-cols-2">
        {principles.map(([t, b]) => (
          <div key={t} className="bg-panel p-panel">
            <p>{t}</p>
            <p className="mt-1 text-sm text-muted-foreground">{b}</p>
          </div>
        ))}
      </SurfaceGrid>
      <H2 id="layers">How it's layered</H2>
      <P>Each layer only uses the layers below it. Tokens and components ship as a package; patterns and blocks are copied in from the registry so a project can edit them.</P>
      <div className="mt-6 divide-y overflow-hidden rounded-2xl border">
        {layers.map(([t, b, href], i) => (
          <ListRow as={Link} className="bg-panel" key={t} href={href}>
            <span className="font-mono text-xs text-muted-foreground">{layers.length - i}</span>
            <span className="flex-1">{t}<span className="block text-sm text-muted-foreground">{b}</span></span>
            <ArrowRightIcon className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
          </ListRow>
        ))}
      </div>
      <Pager href="/docs" />
    </>
  );
}
