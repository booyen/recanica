import catalog from "@/lib/catalog.json";
import Link from "next/link";
import { ArrowRightIcon } from "lucide-react";

import { Button } from "@recanica/ui/components/button";
import { SiteHeader } from "@/components/docs/site-header";
import { SiteFooter } from "@/components/docs/site-footer";
import { HomeCta, HomeHero, HomeProof, HomeStats } from "@/components/docs/home-sections";
import { blocks, components, patterns } from "@/lib/docs";

// The design system's own homepage, using the site's shell rather than the optional kit sections.
export default function Home() {
  return (
    <>
      <SiteHeader />
      <HomeHero
        badge="A project-owned UI working method"
        title="Recanica"
        description={`Working rules, checks and optional reference parts — ${components.length} components, ${patterns.length} patterns and ${blocks.length} blocks. Your project owns the look.`}
        actions={<>
          <Button size="lg" variant="brand" asChild><Link href="/docs">Read the docs <ArrowRightIcon /></Link></Button>
          <Button size="lg" variant="outline" asChild><Link href="/site">Sample website</Link></Button>
          <Button size="lg" variant="outline" asChild><Link href="/demo">Dashboard demo</Link></Button>
        </>}
      />
      <HomeStats
        items={[
          [components.length, "components"],
          [patterns.length, "app patterns"],
          [blocks.length, "marketing blocks"],
          [catalog.web.length, "web sections"],
        ]}
      />
      <HomeProof />
      <HomeCta
        title="Start selling today"
        description="No setup fees. No monthly minimum. Your first checkout in five minutes."
        href="/docs"
        label="Read the docs"
      />
      <SiteFooter />
    </>
  );
}
