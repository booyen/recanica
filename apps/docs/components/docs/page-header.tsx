import Link from "next/link";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";

import { pager } from "@/lib/docs";
import { Badge } from "./ui";

export function DocsPageHeader({ eyebrow, title, description, children }: { eyebrow?: string; title: string; description?: string; children?: React.ReactNode }) {
  return (
    <header className="mb-flow border-b pb-flow">
      {eyebrow ? <Badge>{eyebrow}</Badge> : null}
      <h1 className="mt-4 text-display-sm font-semibold tracking-tight">{title}</h1>
      {description ? <p className="mt-4 max-w-prose text-lg text-muted-foreground">{description}</p> : null}
      {children}
    </header>
  );
}

export function H2({ id, children }: { id: string; children: React.ReactNode }) {
  return <h2 id={id} className="mt-section scroll-mt-20 text-xl font-semibold tracking-tight first:mt-0">{children}</h2>;
}

export function H3({ id, children }: { id: string; children: React.ReactNode }) {
  return <h3 id={id} className="mt-flow scroll-mt-20 text-base font-semibold">{children}</h3>;
}

export function P({ children }: { children: React.ReactNode }) {
  return <p className="mt-group max-w-prose leading-relaxed text-muted-foreground">{children}</p>;
}

export function InlineCode({ children }: { children: React.ReactNode }) {
  return <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-[0.85em] text-foreground [overflow-wrap:anywhere]">{children}</code>;
}

export function Pager({ href }: { href: string }) {
  const { prev, next } = pager(href);
  return (
    <nav aria-label="Documentation pages" className="mt-section flex flex-wrap justify-between gap-stack border-t pt-flow text-sm">
      {prev ? (
        <Link href={prev.href} className="inline-flex items-center gap-2 rounded-md text-muted-foreground hover:text-foreground">
          <ChevronLeftIcon className="size-4" /> {prev.title}
        </Link>
      ) : <span />}
      {next ? (
        <Link href={next.href} className="inline-flex items-center gap-2 rounded-md text-muted-foreground hover:text-foreground">
          {next.title} <ChevronRightIcon className="size-4" />
        </Link>
      ) : <span />}
    </nav>
  );
}
