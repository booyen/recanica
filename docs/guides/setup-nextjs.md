# Next.js + Tailwind CSS v4

> **React 19:** `@recanica/ui` needs React 19 (`react` and `react-dom` ^19). On React 18, upgrade first, or use the framework-free `@recanica/css` classes (`rc-*`) until you can.


> **Your own font:** load the font your project chose and point `--font-sans` / `--font-mono` at it. The tokens ship with system-font fallbacks.

```bash
npm i @recanica/ui @recanica/tokens
```

**app/globals.css**

```css
@import "tailwindcss";
@import "@recanica/tokens/theme.css";

/* Let Tailwind see the classes used inside the component library */
@source "../node_modules/@recanica/ui";
```

**app/layout.tsx**

```tsx
import { ThemeProvider } from "next-themes";
import { TooltipProvider } from "@recanica/ui/components/tooltip";
import { Toaster } from "@recanica/ui/components/sonner";
import "./globals.css";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          <TooltipProvider>{children}<Toaster /></TooltipProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
```

**Use components**

```tsx
import { Button } from "@recanica/ui/components/button";
<Button variant="brand">Get started</Button>
```

**Add a pattern or block** (copied into your app, you own the code):

```bash
npx shadcn@latest add https://recanica.aturanica.com/r/data-table.json
```

Inside this monorepo, use `workspace:*` versions and add `transpilePackages: ["@recanica/ui"]` to `next.config.ts`.
