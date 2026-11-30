import { HeroTitle, cn } from "./ui";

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
  title,
  description,
  actions,
}: {
  title: React.ReactNode;
  description: React.ReactNode;
  actions: React.ReactNode;
}) {
  return (
    <HomeFrame className="border-b">
      <div className="space-y-6">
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
