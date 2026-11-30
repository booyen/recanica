import { CopyButton } from "./copy-button";

export function CodeFrame({ html, raw, title }: { html: string; raw: string; title?: string }) {
  return (
    <div className="mt-flow overflow-hidden rounded-xl border bg-surface">
      {title ? <div className="border-b px-4 py-2.5 font-mono text-xs text-muted-foreground">{title}</div> : null}
      <div className="relative">
        <CopyButton value={raw} className="absolute top-2 right-2 z-10" />
        <div
          className="overflow-x-auto p-4 font-mono text-[13px] leading-6 [&_pre]:outline-none"
          dangerouslySetInnerHTML={{ __html: html }}
        />
      </div>
    </div>
  );
}
