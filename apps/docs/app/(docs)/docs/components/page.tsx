import { CatalogGrid } from "@/components/docs/catalog-grid";
import { DocsPageHeader } from "@/components/docs/page-header";
import { Pager } from "@/components/docs/pager";
import { components } from "@/lib/docs";

export const metadata = { title: "Components" };

export default function Page() {
  return (
    <>
      <DocsPageHeader
        title="Components"
        description="Optional accessible primitives on Radix, styled with tokens. Import what you use from @recanica/ui/components/<name>."
      />
      <CatalogGrid items={components} base="/docs/components" />
      <Pager href="/docs/components" />
    </>
  );
}
