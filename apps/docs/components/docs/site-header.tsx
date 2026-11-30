import Link from "next/link";

import { RecanicaLogo } from "./logo";

const links = [
  ["Method", "/method"],
  ["Rules", "/docs#rules"],
  ["Checks", "/docs#checks"],
  ["Proof", "/proof"],
  ["Limits", "/limits"],
  ["AI", "/docs/ai"],
] as const;

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur">
      <div className="mx-auto flex min-h-14 max-w-screen-2xl flex-wrap items-center gap-x-6 gap-y-2 px-gutter py-3 sm:flex-nowrap">
        <Link href="/" className="inline-flex items-center" aria-label="Recanica home">
          <RecanicaLogo />
        </Link>
        <nav aria-label="Primary" className="order-3 w-full sm:order-none sm:ml-auto sm:w-auto">
          <ul className="flex flex-wrap items-center gap-x-1 gap-y-1 text-sm">
            {links.map(([label, href]) => (
              <li key={href}>
                <Link href={href} className="inline-block whitespace-nowrap rounded-md px-2.5 py-1.5 text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}
