import Link from "next/link";

import { RecanicaLogo } from "./logo";

const columns = [
  { title: "Method", links: [["How it works", "/method"], ["Working rules", "/docs#rules"], ["Checks", "/docs#checks"], ["Installation", "/docs/installation"], ["Use with AI", "/docs/ai"]] },
  { title: "Proof", links: [["Release proof", "/proof"], ["Limits", "/limits"], ["Dark console fixture", "/proof/ledger-console/"], ["Editorial fixture", "/proof/field-notes/"]] },
  { title: "Resources", links: [["GitHub", "https://github.com/booyen/recanica"], ["llms.txt", "/llms.txt"]] },
] as const;

export function SiteFooter() {
  return (
    <footer className="border-t px-gutter pt-12 pb-8">
      <div className="mx-auto max-w-screen-2xl">
        <div className="grid gap-10 md:grid-cols-[1.4fr_repeat(3,1fr)]">
          <div className="space-y-3">
            <RecanicaLogo />
            <p className="max-w-prose text-sm text-muted-foreground">A project-owned working method with checks and evidence. Recanica ships no required palette, font, radius, spacing scale or component set.</p>
          </div>
          {columns.map((c) => (
            <div key={c.title} className="space-y-3 text-sm">
              <p className="font-medium">{c.title}</p>
              <ul className="space-y-2">
                {c.links.map(([label, href]) => (
                  <li key={href}>
                    {href.startsWith("http") ? (
                      <a href={href} target="_blank" rel="noreferrer" className="text-muted-foreground transition-colors hover:text-foreground">{label}</a>
                    ) : (
                      <Link href={href} className="text-muted-foreground transition-colors hover:text-foreground">{label}</Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <p className="mt-12 border-t pt-6 font-mono text-xs text-muted-foreground">
          Recanica by Aturanica Labs · © {new Date().getFullYear()} · Kuala Lumpur, Malaysia
        </p>
      </div>
    </footer>
  );
}
