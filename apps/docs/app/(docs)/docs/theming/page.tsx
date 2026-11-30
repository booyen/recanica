import { CodeBlock } from "@/components/docs/code-block";
import { DocsPageHeader, H2, InlineCode, P } from "@/components/docs/page-header";
import { TokenTable } from "@/components/docs/frame";
import { Pager } from "@/components/docs/pager";

export const metadata = { title: "Theming" };

export default function Page() {
  return (
    <>
      <DocsPageHeader title="Theming" description="Three token tiers, and colour schemes chosen by your project." />
      <H2 id="tiers">Token tiers</H2>
      <TokenTable
        head={["Tier", "Example", "Who uses it"]}
        rows={[
          ["1 · Primitives", "--rc-gray-500, --rc-silver-200", "Only tier 2"],
          ["2 · Semantic", "--background, --panel, --muted-foreground", "Components, via tier 3"],
          ["3 · Tailwind", "bg-panel, text-muted-foreground, p-panel", "Everyone"],
        ]}
      />
      <H2 id="dark-mode">Colour schemes</H2>
      <P>The reference theme defines semantic tokens for light and dark. Choose which schemes your project uses and what the default is; nothing requires a dark default.</P>
      <H2 id="brand">Your colour tokens</H2>
      <P>
        Set the palette in your project's tokens. Use semantic names in components so one change reaches every use, and check
        contrast for text, controls and focus indicators.
      </P>
      <div className="mt-4">
        <CodeBlock title="app/globals.css" lang="css" code={`:root {
  --brand: oklch(0.55 0.15 255);          /* example value: use your project's colour */
  --brand-foreground: oklch(0.98 0 0);    /* text on the brand colour: check 4.5:1 contrast */
}
.dark {
  --brand: oklch(0.72 0.13 255);          /* example value for a dark scheme */
  --brand-foreground: oklch(0.15 0 0);
}`} />
      </div>
      <H2 id="fonts">Your fonts</H2>
      <P>
        Load the font your project chose, set sizes and weights that suit its reading needs, and point the tokens at it.
        Every component in the optional kit follows <InlineCode>--font-sans</InlineCode> and <InlineCode>--font-mono</InlineCode>.
      </P>
      <div className="mt-4">
        <CodeBlock title="app/globals.css" lang="css" code={`:root {
  --font-sans: ui-sans-serif, system-ui, sans-serif;
  --font-mono: ui-monospace, monospace;
}`} />
      </div>
      <H2 id="overrides">Overriding tokens</H2>
      <P>Remap semantic tokens for a product or a white-label client. Components pick it up with no code changes.</P>
      <div className="mt-4">
        <CodeBlock title="app/globals.css" lang="css" code={`/* A warmer panel and a tighter radius for one app */
:root {
  --radius: 0.5rem;
}
.dark {
  --panel: oklch(0.17 0.004 60);
}

/* Scope a theme to a subtree */
.theme-contrast {
  --border: var(--rc-gray-700);
  --muted-foreground: var(--rc-gray-300);
}`} />
      </div>
      <Pager href="/docs/theming" />
    </>
  );
}
