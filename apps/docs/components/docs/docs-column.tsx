/** Docs pages are a readable prose column. The page frame owns the outer width. */
export function DocsColumn({ children }: { children: React.ReactNode }) {
  return <div className="mx-auto w-full max-w-3xl">{children}</div>;
}
