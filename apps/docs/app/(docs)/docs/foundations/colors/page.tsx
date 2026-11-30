import { DocsPageHeader, H2, P } from "@/components/docs/page-header";
import { DoDont, TokenTable } from "@/components/docs/frame";
import { Pager } from "@/components/docs/pager";

export const metadata = { title: "Colors" };

const semantic: [string, string][] = [
  ["background", "Page and sidebar"], ["panel", "Inset content panel"], ["card", "Cards, stat groups"],
  ["popover", "Menus, popovers"], ["muted", "Quiet fills, tracks"], ["accent", "Hover, active nav"],
  ["border", "Hairlines"], ["input", "Field borders"], ["foreground", "Primary text"],
  ["muted-foreground", "Secondary text"], ["primary", "Primary action"], ["brand", "Reference brand token"],
];
const status: [string, string][] = [["success", "Paid, active, positive delta"], ["warning", "Pending, attention"], ["destructive", "Failed, danger, delete"]];
const grays = ["0", "50", "100", "200", "300", "400", "500", "600", "700", "800", "850", "900", "950", "1000"];
const silvers = ["50", "100", "200", "300", "400", "500"];

function Swatch({ token, use }: { token: string; use: string }) {
  return (
    <div className="space-y-2">
      <div className="h-16 rounded-xl border" style={{ background: `var(--${token})` }} />
      <div><p className="font-mono text-xs">{token}</p><p className="text-xs text-muted-foreground">{use}</p></div>
    </div>
  );
}

export default function Page() {
  return (
    <>
      <DocsPageHeader title="Colors" description="The optional kit's reference palette. Your project sets its own colours and checks contrast for text and controls." />
      <H2 id="semantic">Semantic tokens</H2>
      <P>Components only use these. They swap automatically between light and dark. Toggle the theme to compare.</P>
      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {semantic.map(([t, u]) => <Swatch key={t} token={t} use={u} />)}
      </div>
      <H2 id="status">Status</H2>
      <P>Use status colours for state, not decoration. Check that the text and marker stay readable.</P>
      <div className="mt-6 grid grid-cols-3 gap-4">{status.map(([t, u]) => <Swatch key={t} token={t} use={u} />)}</div>
      <H2 id="primitives">Primitive scales</H2>
      <P>Raw values. Never reference them from components; remap the semantic tier instead.</P>
      <div className="mt-6 space-y-4">
        <div className="flex overflow-hidden rounded-xl border">
          {grays.map((g) => <div key={g} data-audit-ignore className="h-14 flex-1" style={{ background: `var(--rc-gray-${g})` }} title={`--rc-gray-${g}`} />)}
        </div>
        <div className="flex justify-between font-mono text-xs text-muted-foreground">{grays.map((g) => <span key={g}>{g}</span>)}</div>
        <div className="flex overflow-hidden rounded-xl border">
          {silvers.map((g) => <div key={g} data-audit-ignore className="h-14 flex-1" style={{ background: `var(--rc-silver-${g})` }} title={`--rc-silver-${g}`} />)}
        </div>
        <p className="text-xs text-muted-foreground">Silver: a whisper of cool tint so metal reads as metal.</p>
      </div>
      <H2 id="charts">Chart ramp</H2>
      <P>Five steps in the reference chart ramp. Order series from most to least important.</P>
      <div>
        <div className="flex h-12 overflow-hidden rounded-xl border">
          {[1, 2, 3, 4, 5].map((n) => <div key={n} data-audit-ignore className="flex-1" style={{ background: `var(--chart-${n})` }} title={`chart-${n}`} />)}
        </div>
        <div className="mt-1.5 flex font-mono text-xs text-muted-foreground">{[1, 2, 3, 4, 5].map((n) => <span key={n} className="flex-1">chart-{n}</span>)}</div>
      </div>
      <H2 id="usage">Usage</H2>
      <TokenTable keys="code"
        head={["Utility", "Use for"]}
        rows={[
          ["text-foreground", "Titles, values, primary labels"],
          ["text-muted-foreground", "Descriptions, secondary text in rows (“Order paid · Nadia”)"],
          ["bg-panel / bg-card", "Content surfaces sitting on the page"],
          ["bg-accent", "Hover and selected rows, active nav item"],
          ["border", "Every divider. One weight, everywhere"],
        ]}
      />
      <div className="mt-6">
        <DoDont
          do={["Use value and contrast to separate primary text from supporting text.", "Keep status colours tied to state.", "Set your project's palette in semantic tokens."]}
          dont={["Use colour only as decoration.", "Use status colours for large surfaces.", "Reference --rc-* primitives in components."]}
        />
      </div>
      <Pager href="/docs/foundations/colors" />
    </>
  );
}
