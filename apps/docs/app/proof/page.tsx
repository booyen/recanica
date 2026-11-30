import Link from "next/link";
import { ArrowRightIcon } from "lucide-react";

import { HomeFrame, HomeHero, HomeStats } from "@/components/docs/home-sections";
import { SiteFooter } from "@/components/docs/site-footer";
import { SiteHeader } from "@/components/docs/site-header";
import { Surface, buttonClass } from "@/components/docs/ui";
import proof from "@/lib/proof.json";

export const metadata = { title: "Proof" };

export default function ProofPage() {
  const passes = proof.projects.filter((project) => project.status === "PASS").length;
  const errors = proof.projects.reduce((sum, project) => sum + project.errors, 0);
  const warnings = proof.projects.reduce((sum, project) => sum + project.warnings, 0);

  return (
    <>
      <SiteHeader />
      <HomeHero
        title="Two opposite projects, one gate set"
        description="A dense dark console and an airy editorial page were checked with the same CLI. Each project owns its tokens and parts; Recanica owns no visual value."
        actions={
          <>
            <Link href="/method" className={buttonClass("primary", "lg")}>Read the method <ArrowRightIcon className="size-4" /></Link>
            <Link href="/limits" className={buttonClass("outline", "lg")}>Read the limits</Link>
          </>
        }
      />
      <HomeStats
        items={[
          [passes, "projects passing"],
          [errors, "must-fix findings"],
          [warnings, "advisory findings"],
          [proof.projects.length, "fixtures checked"],
        ]}
      />
      <HomeFrame>
        <h2 className="text-xl font-semibold">Same command, different aesthetics</h2>
        <ul className="mt-flow border-t">
          {proof.projects.map((project) => (
            <li
              key={project.id}
              className="grid gap-2 border-b py-5 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)_minmax(0,1.2fr)_auto] sm:items-baseline sm:gap-6"
            >
              <div>
                <p className="font-medium">{project.name}</p>
                <p className="mt-1 text-sm text-muted-foreground sm:hidden">{project.aesthetic}</p>
              </div>
              <p className="hidden text-sm text-muted-foreground sm:block">{project.aesthetic}</p>
              <p className="text-sm tabular-nums">
                {project.status} · {project.errors} must-fix · {project.warnings} advisory
              </p>
              <Link href={project.preview} className="text-sm underline underline-offset-2">
                Open fixture
              </Link>
            </li>
          ))}
        </ul>
      </HomeFrame>
      <HomeFrame dense>
        <h2 className="text-xl font-semibold">Reproduce the run</h2>
        <p className="mt-3 max-w-prose text-muted-foreground">The report is generated at build time. Each fixture runs the same check from its own folder.</p>
        {proof.projects.map((project) => (
          <Surface key={project.id} className="mt-4 py-3">
            <pre className="whitespace-pre-wrap font-mono text-[13px] leading-6 [overflow-wrap:anywhere]"><code>{project.command}</code></pre>
          </Surface>
        ))}
        <p className="mt-6 max-w-prose text-muted-foreground">This run checks source predicates: brief presence, placeholder copy, hand-built parts, repeated class strings and generated-UI defaults. Token files and rendered contrast, focus and overflow are outside this run; see <Link href="/limits" className="underline underline-offset-2">limits</Link>.</p>
      </HomeFrame>
      <HomeFrame dense>
        <Surface className="rounded-2xl px-6 py-12 sm:px-12">
          <h2 className="text-xl font-semibold">Why this is the release test</h2>
          <p className="mt-3 max-w-prose text-muted-foreground">A house style can pass one project. A working method has to survive opposite decisions. If both fixtures pass the same objective gates, Recanica is enforcing evidence rather than taste.</p>
          <div className="mt-6">
            <Link href="/proof/ledger-console/" className={buttonClass("outline")}>Open the dark console fixture <ArrowRightIcon className="size-4" /></Link>
          </div>
        </Surface>
      </HomeFrame>
      <SiteFooter />
    </>
  );
}
