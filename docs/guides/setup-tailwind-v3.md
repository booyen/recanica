# Tailwind CSS v3


> **Your own font:** load the font your project chose and point `--font-sans` / `--font-mono` at it. The tokens ship with system-font fallbacks.

```bash
npm i @recanica/tokens
```

**tailwind.config.js**

```js
module.exports = {
  presets: [require("@recanica/tokens/tailwind-preset")],
  content: ["./src/**/*.{html,js,jsx,ts,tsx,vue,svelte,php,blade.php}"],
};
```

**global CSS**

```css
@import "@recanica/tokens/variables.css";
@tailwind base;
@tailwind components;
@tailwind utilities;
```

You get `bg-background bg-panel bg-card text-muted-foreground border-border`, `rounded-2xl` on the reference kit's radius,
`p-panel px-gutter gap-stack w-sidebar max-w-content`, `text-title text-heading text-metric`, `shadow-soft shadow-float`.
These are starting values; set your own in the preset or CSS. The React components need Tailwind v4; on v3, follow the class recipes in the docs.
