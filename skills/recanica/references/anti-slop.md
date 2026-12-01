# Anti-Slop Ban List

Common defaults AI models fall back to — and what to build instead. Advisory visual items can be overridden when a locked `DESIGN.md` or reference site explicitly calls for them; copy honesty and accessibility items never yield.

---

## Visual & Surface Slop

| Slop default | Do this instead |
|---|---|
| Purple-to-blue gradients, rainbow borders, neon glow blobs behind heroes | Build a calm 3-tier surface hierarchy + **one** disciplined accent hue. Use gradients only when the locked direction calls for them and contrast holds. |
| Pure `#000000` backgrounds or harsh `#ffffff` text on pure black | Use rich off-black / charcoal (`#0a0a0c`–`#141418`) and slightly softened off-white (`#f3f4f6` / `#ececec`) for lower eye strain. |
| Glassmorphism blur cards stacked over busy backgrounds | Use solid or crisp hairline-bordered surfaces so text contrast is guaranteed everywhere. |
| Decorative one-sided thick accent borders (`border-l-4`) on every card | Use typography weight, spacing proximity, or subtle full `1px` borders instead. |
| Emoji used as UI icons, or sparkle icons (`✨`) for every AI feature | Use a consistent icon set (e.g. Lucide, Radix, Phosphor) or clean typographic labels. |
| Looping bounce/pulse animations on static marketing elements | Animate only state changes, user interactions, or real loading indicators. |

---

## Layout & Structural Slop

| Slop default | Do this instead |
|---|---|
| Three identical cards in a row just because a grid has 3 columns | Match layout to content: asymmetric 2-column splits, proof + explanation, structured tables, or compact lists. |
| Filling every optional slot (eyebrow + badge + icon + subtitle + tag list on one card) | Strip every element that does not help the reader decide. |
| Rigid `h-screen` / `100vh` hero boxes that clip on laptops or leave dead space on tall monitors | Let content + generous padding set height, or use `min-h-[80svh]` / `min-h-dvh` safely. |
| Centered everything (every heading, paragraph, and list centered down the whole page) | Use strong left alignment for reading flow and tables; reserve centering for intentional hero focal points. |
| Nested cards inside cards inside cards with competing borders | Use one container level and communicate inner grouping with spacing and dividers. |
| Main CTA buried below the fold or competing with 4 equal-weight buttons | Keep one clear primary action; demote secondary actions visually. |

---

## Copy & Proof Slop

| Slop default | Do this instead |
|---|---|
| Hype verbs & filler: *seamless, unlock, elevate, leverage, empower, supercharge, streamline, next-gen, cutting-edge, game-changer, robust, delve, on autopilot* | Name what actually happens with concrete nouns and verbs. |
| Structural clichés: *"In today's fast-paced world…"*, *"Not just X, it's Y"*, *"In minutes, not months"*, *"Whether you're X or Y"* | State the concrete fact directly. |
| Invented proof: *"10,000+ teams"*, *"99.9% satisfaction"*, fake logo bars, fake testimonials | Use real numbers with context, real product artifacts, or omit the section (`[NEED REAL: ...]`). |
| Vague buttons: *Learn more, Read more, Click here, Get started* | Name the exact outcome: *Copy install command, Open live demo, Create invoice*. |
| Lorem ipsum or template company names (*Acme Corp*, *TechFlow*) left in production | Write real domain copy or label sample data explicitly as a sample. |
