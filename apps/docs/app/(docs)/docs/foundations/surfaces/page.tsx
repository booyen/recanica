import { DocsPageHeader, H2, P } from "@/components/docs/page-header";
import { Frame, TokenTable } from "@/components/docs/frame";
import { Pager } from "@/components/docs/pager";
import { Surface } from "@recanica/ui/components/surface";

export const metadata = { title: "Surfaces & Radius" };

const radii = [["sm", "rounded-sm", "8px"], ["md", "rounded-md", "10px"], ["lg", "rounded-lg", "12px"], ["xl", "rounded-xl", "16px"], ["2xl", "rounded-2xl", "20px"], ["full", "rounded-full", "full radius"]];

export default function Page() {
  return (
    <>
      <DocsPageHeader title="Surfaces & Radius" description="Reference surfaces and radius values from the optional kit. Set your project's own in tokens." />
      <H2 id="layers">Layers</H2>
      <P>The reference kit uses layered surfaces with hairline borders. In its dark theme each layer is one step lighter; in light, one step whiter.</P>
      <div /* recanica-ignore: demonstrates the layer order */ className="mt-6 rounded-2xl border bg-background p-3">
        <p className="px-2 pb-2 font-mono text-xs text-muted-foreground">background</p>
        <Surface tone="panel" inset="sm">
          <p className="pb-3 font-mono text-xs text-muted-foreground">panel</p>
          <Surface inset="sm">
            <p className="pb-3 font-mono text-xs text-muted-foreground">card</p>
            <div className="rounded-xl bg-accent px-4 py-3 font-mono text-xs">accent · hover / active</div>
          </Surface>
        </Surface>
      </div>
      <H2 id="radius">Radius</H2>
      <P>The reference kit uses a 12px base radius and full-radius controls; containers get rounder as they grow. Your project can set different values in its tokens.</P>
      <div className="mt-6 grid grid-cols-3 gap-4 sm:grid-cols-6">
        {radii.map(([n, cls, v]) => (
          <div key={n} className="space-y-2 text-center">
            <div className={`aspect-square border bg-muted ${cls}`} />
            <p className="font-mono text-xs">{n}</p>
            <p className="text-xs text-muted-foreground">{v}</p>
          </div>
        ))}
      </div>
      <div className="mt-6">
        <TokenTable
          head={["Element", "Reference radius"]}
          rows={[["Buttons, tabs, badges, avatars", "rounded-full"], ["Inputs, menu items, nav items", "rounded-lg / rounded-xl"], ["Cards, panels, dialogs, stat groups", "rounded-2xl"], ["CTA panels, hero frames", "rounded-3xl"]]}
        />
      </div>
      <H2 id="elevation">Elevation</H2>
      <P>Shadows are only for things floating above the page: popovers, dialogs, toasts.</P>
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <Frame className="p-5 text-sm">none<p className="text-xs text-muted-foreground">Cards, panels. Border only.</p></Frame>
        <div /* recanica-ignore: demonstrates elevation */ className="rounded-2xl border bg-popover p-5 text-sm shadow-soft">shadow-soft<p className="text-xs text-muted-foreground">Menus, popovers</p></div>
        <div /* recanica-ignore: demonstrates elevation */ className="rounded-2xl border bg-popover p-5 text-sm shadow-float">shadow-float<p className="text-xs text-muted-foreground">Dialogs, featured cards</p></div>
      </div>
      <Pager href="/docs/foundations/surfaces" />
    </>
  );
}
