import Link from "next/link";
import { ArrowRightIcon } from "lucide-react";

import { HomeFrame, HomeHero, SectionTitle } from "@/components/docs/home-sections";
import { SiteFooter } from "@/components/docs/site-footer";
import { SiteHeader } from "@/components/docs/site-header";
import { Surface, buttonClass } from "@/components/docs/ui";

const steps = [
  { title: "Write the brief", body: "Capture purpose, readers, one action, brand direction, stack, scope and done condition. Ask only questions that change the next decision." },
  { title: "Read the component index", body: "Find the parts the project already has. Reuse them. If none fits, add one shared part in the project’s own system." },
  { title: "Build the smallest change", body: "Implement in the project’s stack and tokens. Recanica supplies no palette, font, radius, hero or page recipe." },
  { title: "Check changed files", body: "Run recanica check. Every blocker shows a reproducible problem and a concrete fix. Advice warns and can be overridden with a recorded reason." },
  { title: "Verify the rendered result", body: "Run npx recanica verify --url <url>. It checks source, copy, the decision log and every rendered page at 375, 900 and 1280px, and reports DONE only when all pass." },
  { title: "Record and hand off", body: "Write the non-obvious decisions in docs/ui/DECISIONS.md and leave one line in TODO.md for the next agent." },
];

export const metadata = { title: "Method" };

export default function MethodPage() {
  return (
    <>
      <SiteHeader />
      <HomeHero
        title="Brief, index, build, check, verify, hand off"
        description="A sequence for making interface decisions with evidence. The project owns every visual decision."
        actions={
          <>
            <Link href="/docs" className={buttonClass("primary", "lg")}>Read the working rules <ArrowRightIcon className="size-4" /></Link>
            <Link href="/proof" className={buttonClass("outline", "lg")}>See it pass on two projects</Link>
          </>
        }
      />
      <HomeFrame>
        <SectionTitle>Six steps, no house style</SectionTitle>
        <ol className="mt-12 grid gap-4 md:grid-cols-2">
          {steps.map((step, index) => (
            <li key={step.title}>
              <Surface className="h-full">
                <p className="font-mono text-xs text-muted-foreground">Step {index + 1}</p>
                <h3 className="mt-2 text-lg font-medium">{step.title}</h3>
                <p className="mt-2 max-w-prose text-sm text-muted-foreground">{step.body}</p>
              </Surface>
            </li>
          ))}
        </ol>
      </HomeFrame>
      <HomeFrame dense>
        <Surface className="rounded-2xl px-6 py-12 sm:px-12">
          <h2 className="text-xl font-semibold">What ships with Recanica</h2>
          <p className="mt-3 max-w-prose text-muted-foreground">Recanica ships no required palette, font, radius, spacing scale or component set. The working rules, checks and release proof travel with the method; visual decisions stay with the project.</p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Link href="/limits" className={buttonClass("outline")}>Read the limits</Link>
            <Link href="/docs/installation" className={buttonClass("outline")}>Start a project</Link>
          </div>
        </Surface>
      </HomeFrame>
      <SiteFooter />
    </>
  );
}
