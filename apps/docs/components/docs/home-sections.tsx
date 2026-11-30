import Link from "next/link";
import { ArrowRightIcon } from "lucide-react";

import { Badge, HeroTitle, buttonClass, cn } from "./ui";

export { SectionTitle } from "./ui";

/**
 * The Recanica site’s own frame. Sections span the widest container (D-001);
 * readable measures apply to text blocks only.
 */
export function HomeFrame({ children, className, dense = false }: { children: React.ReactNode; className?: string; dense?: boolean }) {
  return (
    <section className={cn("px-gutter", dense ? "py-section-sm" : "py-section", className)}>
      <div className="mx-auto w-full max-w-screen-2xl">{children}</div>
    </section>
  );
}

export function HomeHero({
  badge,
  title,
  description,
  actions,
}: {
  badge?: React.ReactNode;
  title: React.ReactNode;
  description: React.ReactNode;
  actions: React.ReactNode;
}) {
  return (
    <HomeFrame className="border-b">
      <div className="space-y-6">
        {badge ? <Badge>{badge}</Badge> : null}
        <HeroTitle>{title}</HeroTitle>
        <p className="max-w-prose text-base text-muted-foreground sm:text-lg">{description}</p>
        <div className="flex flex-col gap-3 sm:flex-row">{actions}</div>
      </div>
    </HomeFrame>
  );
}

export function HomeStats({ items }: { items: [string | number, string][] }) {
  return (
    <HomeFrame className="border-b" dense>
      <dl className="grid grid-cols-2 border-t border-l lg:grid-cols-4">
        {items.map(([value, label]) => (
          <div key={label} className="flex flex-col-reverse gap-2 border-b border-r bg-panel p-panel">
            <dt className="text-sm text-muted-foreground">{label}</dt>
            <dd className="text-metric font-medium tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
    </HomeFrame>
  );
}

export function HomeCta({
  title,
  description,
  href,
  label,
}: {
  title: React.ReactNode;
  description: React.ReactNode;
  href: string;
  label: string;
}) {
  return (
    <HomeFrame dense>
      <div className="overflow-hidden rounded-2xl border bg-card px-6 py-12 sm:px-12 sm:py-16">
        <div className="max-w-prose space-y-6">
          <HeroTitle as="h2">{title}</HeroTitle>
          <p className="text-muted-foreground sm:text-lg">{description}</p>
          <Link href={href} className={buttonClass("primary", "lg")}>{label} <ArrowRightIcon className="size-4" /></Link>
        </div>
      </div>
    </HomeFrame>
  );
}
