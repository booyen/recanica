import Link from "next/link";

import { HomeFrame } from "@/components/docs/home-sections";
import { SiteFooter } from "@/components/docs/site-footer";
import { SiteHeader } from "@/components/docs/site-header";

export default function Home() {
  return (
    <>
      <SiteHeader />
      <HomeFrame className="border-b">
        <div className="max-w-prose">
          <h1 className="text-display-sm font-semibold tracking-tight sm:text-[3.25rem]">Recanica</h1>
          <p className="mt-4 text-lg text-muted-foreground">
            A working method for UI decisions: brief, reuse, build, check, verify, hand off.
          </p>
          <p className="mt-4 text-muted-foreground">
            The project owns its palette, type, spacing, components and layout. Recanica supplies the method and the checks.
          </p>
          <nav aria-label="Start here" className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm">
            <Link href="/method" className="font-medium underline underline-offset-4">How it works</Link>
            <Link href="/docs#rules" className="font-medium underline underline-offset-4">Working rules</Link>
            <Link href="/docs#checks" className="font-medium underline underline-offset-4">Checks</Link>
            <Link href="/proof" className="font-medium underline underline-offset-4">Proof</Link>
          </nav>
        </div>
      </HomeFrame>
      <HomeFrame dense>
        <div className="max-w-prose">
          <h2 className="font-mono text-sm">Start</h2>
          <pre className="mt-3 overflow-x-auto border bg-panel p-4 font-mono text-sm"><code>npx recanica start</code></pre>
          <p className="mt-3 text-sm text-muted-foreground">
            Reports setup status, the decisions in force and the next step. It does not generate UI or judge design quality.
          </p>
        </div>
      </HomeFrame>
      <SiteFooter />
    </>
  );
}
