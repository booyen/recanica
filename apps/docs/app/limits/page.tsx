import Link from "next/link";
import { ArrowRightIcon } from "lucide-react";

import { HomeFrame, HomeHero, SectionTitle } from "@/components/docs/home-sections";
import { SiteFooter } from "@/components/docs/site-footer";
import { SiteHeader } from "@/components/docs/site-header";
import { Surface, buttonClass } from "@/components/docs/ui";

export const metadata = { title: "Limits" };

const limits = [
  { title: "Source checks are not taste", body: "recanica check reports predicates it can reproduce. It does not decide whether a composition feels right; the project brief and a human review do that." },
  { title: "Rendered checks need a browser", body: "Contrast, focus visibility, labels and overflow at 320 or 1440 pixels need the browser adapter. They are not claimed by the source-only proof run." },
  { title: "Native coverage is a stub", body: "Flutter, SwiftUI and Compose adapters are not verified here. The method is stack-independent; the rendered proof covers the fixtures on this site." },
  { title: "Advice never blocks", body: "Only objective defects block. Style and copy findings warn, and explicit intent can override them when the reason is recorded." },
  { title: "No screenshot verdicts", body: "Visual diffs can show change, not quality. Recanica does not claim that a screenshot comparison judges whether a design is good." },
  { title: "Core ships no visual defaults", body: "Recanica ships no required palette, font, radius, spacing scale or component set." },
];

export default function LimitsPage() {
  return (
    <>
      <SiteHeader />
      <HomeHero
        badge="Limits"
        title="What Recanica does not claim"
        description="Honest boundaries matter more than a broad promise. These are the parts the checks cannot prove."
        actions={<Link href="/proof" className={buttonClass("primary", "lg")}>Back to the proof <ArrowRightIcon className="size-4" /></Link>}
      />
      <HomeFrame>
        <SectionTitle>Boundaries of the method</SectionTitle>
        <div className="mt-12 grid gap-4 md:grid-cols-2">
          {limits.map((limit) => (
            <Surface key={limit.title} className="h-full">
              <h3 className="text-lg font-medium">{limit.title}</h3>
              <p className="mt-2 max-w-prose text-sm text-muted-foreground">{limit.body}</p>
            </Surface>
          ))}
        </div>
      </HomeFrame>
      <SiteFooter />
    </>
  );
}
