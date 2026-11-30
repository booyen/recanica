import Link from "next/link";
import { ArrowRightIcon, CheckIcon } from "lucide-react";

import { Badge } from "@recanica/ui/components/badge";
import { Button } from "@recanica/ui/components/button";
import { BarRow } from "@recanica/ui/components/stat";
import { Surface, SurfaceGrid } from "@recanica/ui/components/surface";
import { WebHeroTitle, WebSectionTitle } from "@recanica/ui/components/web-section";
import { cn } from "@recanica/ui/lib/utils";

/**
 * The Recanica site's own frame. It deliberately uses the full available width
 * for sections and keeps readable measures only on text blocks. See D-001.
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
        {badge && <Badge variant="outline">{badge}</Badge>}
        <WebHeroTitle size="lg" className="text-brand">{title}</WebHeroTitle>
        <p className="max-w-2xl text-base text-balance text-muted-foreground sm:text-lg">{description}</p>
        <div className="flex flex-col gap-3 sm:flex-row">{actions}</div>
      </div>
    </HomeFrame>
  );
}

export function HomeStats({ items }: { items: [string | number, string][] }) {
  return (
    <HomeFrame className="border-b" dense>
      <SurfaceGrid as="dl" className="grid-cols-2 lg:grid-cols-4">
        {items.map(([value, label]) => (
          <div key={label} className="bg-background p-panel">
            <dd className="text-[2rem] leading-none font-light tracking-tight sm:text-display-sm">{value}</dd>
            <dt className="mt-2 text-sm text-muted-foreground">{label}</dt>
          </div>
        ))}
      </SurfaceGrid>
    </HomeFrame>
  );
}

function ProofTile({ className, title, body, children }: { className?: string; title: string; body: string; children?: React.ReactNode }) {
  return (
    <div className={cn("flex flex-col overflow-hidden rounded-2xl border bg-card", className)}>
      <div className="p-panel pb-0">
        <h2 className="text-lg font-medium">{title}</h2>
        <p className="mt-1 text-sm text-muted-foreground">{body}</p>
      </div>
      <div className="mt-6 flex-1 p-panel pt-0">{children}</div>
    </div>
  );
}

export function HomeProof() {
  return (
    <HomeFrame>
      <WebSectionTitle className="max-w-2xl">Four things you will use every day</WebSectionTitle>
      <div className="mt-12 grid gap-4 md:grid-cols-6">
        <ProofTile className="md:col-span-4" title="Revenue at a glance" body="Revenue, refunds and payouts on one page.">
          <Surface size="sm" tone="panel" inset="sm">
            <p className="text-metric font-light text-brand">$48,210</p>
            <div className="mt-2">
              <BarRow label="Nov" value="$48k" percent={100} active />
              <BarRow label="Oct" value="$39k" percent={81} />
              <BarRow label="Sep" value="$34k" percent={71} />
            </div>
          </Surface>
        </ProofTile>
        <ProofTile className="md:col-span-2" title="Merchant of record" body="Tax handled in 100+ jurisdictions.">
          <div className="flex flex-wrap gap-2">
            {["VAT", "GST", "Sales tax", "JCT", "SST"].map((t) => <Badge key={t} variant="outline">{t}</Badge>)}
          </div>
        </ProofTile>
        <ProofTile className="md:col-span-2" title="Benefits delivered automatically" body="Sent as soon as the payment clears.">
          <ul className="space-y-2 text-sm">
            {["License key issued", "Discord role granted", "Repo invite sent"].map((b) => (
              <li key={b} className="flex items-center gap-2"><CheckIcon className="size-4" /> {b}</li>
            ))}
          </ul>
        </ProofTile>
        <ProofTile className="md:col-span-4" title="A short, fast checkout" body="Three fields, works on phones, matches your brand.">
          <Surface size="sm" tone="panel" inset="sm" className="mx-auto max-w-xs space-y-3" data-preview aria-hidden>
            <div className="flex justify-between text-sm"><span>Pro Yearly</span><span className="tabular-nums">$480</span></div>
            <div className="h-9 rounded-lg border" />
            <div className="flex h-9 items-center justify-center rounded-full bg-brand text-brand-foreground text-sm">Pay $480</div>
          </Surface>
        </ProofTile>
      </div>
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
      <div className="overflow-hidden rounded-3xl border bg-card px-6 py-16 sm:px-12 sm:py-20">
        <div className="max-w-2xl space-y-6">
          <WebHeroTitle as="h2">{title}</WebHeroTitle>
          <p className="text-muted-foreground sm:text-lg">{description}</p>
          <Button size="lg" variant="brand" asChild>
            <Link href={href}>{label} <ArrowRightIcon /></Link>
          </Button>
        </div>
      </div>
    </HomeFrame>
  );
}
