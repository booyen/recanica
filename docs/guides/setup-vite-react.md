# Vite + React + Tailwind CSS v4

> **React 19:** `@recanica/ui` needs React 19 (`react` and `react-dom` ^19). On React 18, upgrade first, or use the framework-free `@recanica/css` classes (`rc-*`) until you can.


> **Your own font:** load the font your project chose and point `--font-sans` / `--font-mono` at it. The tokens ship with system-font fallbacks.

```bash
npm i @recanica/ui @recanica/tokens tailwindcss @tailwindcss/vite
```

**vite.config.ts**

```ts
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
export default { plugins: [react(), tailwindcss()] };
```

**src/index.css**

```css
@import "tailwindcss";
@import "@recanica/tokens/theme.css";
@source "../node_modules/@recanica/ui";

/* Fonts: load your project's font and expose it */
:root { --font-sans: system-ui, sans-serif; --font-mono: ui-monospace, monospace; }
```

**index.html**: use `<html lang="en">`. If your project uses a class-based colour scheme, toggle that class on `<html>`.

Components, patterns and blocks work exactly as in the [Next.js guide](setup-nextjs.md).
