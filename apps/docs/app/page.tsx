import Link from "next/link";
import { ArrowRightIcon } from "lucide-react";

import { HomeCta, HomeHero, HomeProof, HomeStats } from "@/components/docs/home-sections";
import { SiteFooter } from "@/components/docs/site-footer";
import { SiteHeader } from "@/components/docs/site-header";
import { buttonClass } from "@/components/docs/ui";

// The Recanica site’s own homepage: method first, kit nowhere in the centre.
export default function Home() {
  return (
    <>
      <SiteHeader />
      <HomeHero
        badge="A project-owned UI working method"
        title="Recanica"
        description="Working rules, checks and evidence. The project owns the look, the stack and the parts."
        actions={
          <>
            <Link href="/method" className={buttonClass("primary", "lg")}>Read the method <ArrowRightIcon className="size-4" /></Link>
            <Link href="/proof" className={buttonClass("outline", "lg")}>See the proof</Link>
            <Link href="/docs/ai" className={buttonClass("outline", "lg")}>Use with AI</Link>
          </>
        }
      />
      <HomeStats
        items={[
          [2, "opposite projects"],
          [0, "required colors"],
          [0, "required fonts"],
          [0, "required components"],
        ]}
      />
      <HomeProof />
      <HomeCta
        title="Start with the method"
        description="Recanica ships no required palette, font, radius, spacing scale or component set. Take the checks and keep your decisions."
        href="/method"
        label="Read the working method"
      />
      <SiteFooter />
    </>
  );
}
