# Plain HTML, WordPress, Laravel, Django, Rails


> **Your own font:** load the font your project chose and point `--font-sans` / `--font-mono` at it. The tokens ship with system-font fallbacks.

No build step, no React, no Tailwind:

```html
<html lang="en">
<head>
  <link rel="stylesheet" href="https://unpkg.com/@recanica/css/dist/recanica.css" />
</head>
```

```html
<button class="rc-btn rc-btn--brand">Get started</button>

<section class="rc-stats">
  <div class="rc-stat">
    <div class="rc-stat__head"><span>Revenue</span><a href="/reports/revenue">View all →</a></div>
    <div class="rc-stat__value"><span class="rc-metric">RM 4,820</span><span class="rc-caption">November</span></div>
  </div>
</section>
```

Full class list: [packages/css/README.md](../../packages/css/README.md). Working page: [packages/css/examples/index.html](../../packages/css/examples/index.html).
Or self-host: `npm i @recanica/css` and serve `node_modules/@recanica/css/dist/recanica.css`.
