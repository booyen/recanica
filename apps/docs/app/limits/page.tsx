import Link from "next/link";
import { ArrowRightIcon } from "lucide-react";

import { HomeFrame, HomeHero, SectionTitle } from "@/components/docs/home-sections";
import { SiteFooter } from "@/components/docs/site-footer";
import { SiteHeader } from "@/components/docs/site-header";
import { Surface, buttonClass } from "@/components/docs/ui";

export const metadata = { title: "Limits" };

const limits = [
  { title: "Composition", body: "The source check can flag a pattern. It cannot tell you whether the page reads well; the brief and a person looking at the result still decide that." },
  { title: "Rendered states", body: "Contrast, focus rings, labels and overflow at 320 or 1440 pixels need a browser. The source-only proof does not run those checks." },
  { title: "Native apps", body: "Flutter, SwiftUI and Compose adapters are not part of this proof. The two fixtures are web pages." },
  { title: "Advice", body: "Only reproducible defects block a build. Style and copy findings warn, and a recorded reason can override them." },
  { title: "Screenshots", body: "A visual diff shows that pixels changed. It does not show whether the result is good, and Recanica does not score it." },
  { title: "Visual defaults", body: "Recanica ships no palette, font, radius, spacing scale or component set. The project supplies them." },
];

export default function LimitsPage() {
  return (
    <>
      <SiteHeader />
      <HomeHero
        title="What the checks do not cover"
        description="The source check catches reproducible defects. It does not judge the composition, test a rendered page without a browser, or run native apps."
        actions={
          <>
            <Link href="/docs#rules" className={buttonClass("primary", "lg")}>Read the rules <ArrowRightIcon className="size-4" /></Link>
            <Link href="/docs#checks" className={buttonClass("outline", "lg")}>See the checks</Link>
            <Link href="/proof" className={buttonClass("outline", "lg")}>Back to the proof</Link>
          </>
        }
      />
      <HomeFrame>
        <SectionTitle>Six things the check does not cover</SectionTitle>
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
