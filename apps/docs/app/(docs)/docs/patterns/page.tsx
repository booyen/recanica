import { CatalogGrid } from "@/components/docs/catalog-grid";
import { DocsPageHeader } from "@/components/docs/page-header";
import { Pager } from "@/components/docs/pager";
import { patterns } from "@/lib/docs";

export const metadata = { title: "Patterns" };

export default function Page() {
  return (
    <>
      <DocsPageHeader title="Patterns" description="Optional composed app UI built from @recanica/ui. Preview at any viewport, then copy the code or install it from the registry and change it to fit your project." />
      <CatalogGrid items={patterns} base="/docs/patterns" />
      <Pager href="/docs/patterns" />
    </>
  );
}
