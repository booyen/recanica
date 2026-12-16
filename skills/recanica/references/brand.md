# Brand assets: use what the project gives you, be free with the rest

These are mockups, so creativity leads. The only rule: **if the project comes with brand assets, use them.** Assets means a logo file, a palette the user fixed, or fonts the user names. Nothing else about the brand is locked: no matching of tone, colour proportions, cards, shadows, radius, buttons or layout. If there are no assets, design freely and use a plain typographic `LOGO` placeholder (`SKILL.md` §1).

## 1. Note what was given (only if something was)
A few lines in `BRAND.md` beside `DESIGN.md`, listing only what the user supplied:
```text
- logo: assets/logo.svg, assets/logo-white.svg (on dark)
- palette: #f5f0e1 #1d1d1b #c8102e #d4a017 (fixed by the user)
- font: Fraunces (headings) (fixed by the user)
```
Give it an ID in `DESIGN.md`: `Brand: dk-chess (BRAND.md)`, or `Brand: none (no assets)`. No assets, no file.

## 2. Use them properly
- **Logo:** place the supplied file at readable size with clear space; never redraw, recolour or stretch it.
- **Fixed palette:** use those colours. How much of each, and how they are combined, is yours to decide per direction.
- **Fixed fonts:** use them for what the user said (e.g. headings). Everything not fixed is free.
- References (`reference-board.md`) are unaffected: they inform layout and structure as usual.

## 3. Assets are also inspiration
A logo, its shapes, a supplied photo or the existing imagery may feed the design as ideas: a motif from the mark, a shape repeated as a pattern, a crop or colour pulled from a photo. Riff on them freely and differently in each direction; nothing requires it, and nothing checks it.

## 4. Check it
`node scripts/brand-check.mjs <dir>` (reads `BRAND.md` beside the target, or `--brand file`) warns only when:
- a supplied logo file is not on the page;
- a font marked `(fixed by the user)` is not used.
Waive with `<!-- recanica-allow: brand (reason) -->`. Never a failure.
