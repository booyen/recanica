import { CatalogGrid } from "@/components/docs/catalog-grid";
import { DocsPageHeader } from "@/components/docs/page-header";
import { Pager } from "@/components/docs/pager";
import { web } from "@/lib/docs";

export const metadata = { title: "Web Library" };

export default function Page() {
  return (
    <>
      <DocsPageHeader title="Web Library" description="Optional website sections: headers, heroes, blog, shop, property, careers, events and utility pages. Mobile-first, token-driven, installable from the registry and editable in your project." />
      <CatalogGrid items={web} base="/docs/web" />
      <Pager href="/docs/web" />
    </>
  );
}
