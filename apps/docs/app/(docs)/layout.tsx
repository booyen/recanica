import { DocsNav } from "@/components/docs/docs-nav";
import { DocsColumn } from "@/components/docs/docs-column";
import { SiteFooter } from "@/components/docs/site-footer";
import { SiteHeader } from "@/components/docs/site-header";

export default function DocsLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SiteHeader />
      <div className="mx-auto max-w-screen-2xl px-gutter lg:grid lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-10">
        <aside className="sticky top-14 hidden h-[calc(100svh-3.5rem)] overflow-y-auto overscroll-contain py-8 lg:block">
          <DocsNav />
        </aside>
        <main data-docs-content className="min-w-0 py-8 lg:py-12">
          <details className="mb-flow rounded-lg border bg-panel p-inset lg:hidden">
            <summary className="cursor-pointer text-sm font-medium">Docs navigation</summary>
            <div className="mt-4"><DocsNav /></div>
          </details>
          <DocsColumn>{children}</DocsColumn>
        </main>
      </div>
      <SiteFooter />
    </>
  );
}
