# Brand lock: when a brand or guidelines exist

If the client has a brand (a logo, a guidelines PDF, an existing site with a clear identity), the brand is fixed before design starts. It is a default you scale to the job: a full sheet for a redesign, a few lines for one page, nothing for a brand-new business (say “no brand: new business”). Nothing here fails a build; `brand-check.mjs` only warns.

## 1. Extract a brand sheet (before designing)
Read the guidelines, the logo files and the live site, and write `BRAND.md` beside `DESIGN.md`, one fact per line, each with where you found it:
```text
- brand: DK Chess Academy | source: dkchess.example/brand.pdf
- logo: assets/logo.svg (mark), assets/logo-white.svg (on dark) | clear space 1x, min 24px
- colour: ink #1d1d1b ~15% | cream #f5f0e1 ~55% | red #c8102e ~5% accent | gold #d4a017 ~5%
- font: Fraunces (headings) · Inter (text) | source: site CSS
- shape: radius 8px, buttons solid and square-cornered, cards with a 1px border
- photo style: real children at boards, natural light, no staged stock
```
**Share (`~%`) says how much of the page each colour covers on the client’s own work**, measured or estimated from their site or guidelines, not from taste. An accent that covers 5% there must not become 40% here.
Give the brand an ID in `DESIGN.md`: `Brand: dk-chess (BRAND.md)`, or `Brand: none (reason)`.

## 2. Precedence
1. **The user’s words** beat everything.
2. **The brand sheet** beats reference sites: logo, colours and their proportions, fonts, shape and photo style stay as written. Where the guidelines are silent, you may decide, and say so.
3. **Reference sites** (`reference-board.md`) lend **layout, structure, pacing and behaviour only**, never colour, type or imagery, when a brand exists.
So with a fixed palette the directions differ in layout, type scale, imagery and density, not in a new hue (`existing.md` §4).

## 3. Use the real logo
Place the supplied logo file at the sizes and clear space the guidelines give. Do not redraw, recolour, stretch or approximate it. No logo file: use a plain typographic `LOGO` placeholder and say it is one (`SKILL.md` §1).

## 4. Check it
`node scripts/brand-check.mjs <dir>` (reads `BRAND.md` beside the target, or `--brand file`) warns when:
- the page does not show the supplied logo file;
- a brand colour appears far more often than its share on the source (more than 25 points above it);
- a font in headings or text is not in the sheet.
It counts how often each colour is written in the page’s CSS, a rough guide to coverage. Look at the screenshots too, and waive a warning with `<!-- recanica-allow: brand (reason) -->` when the page has a good reason.

## 5. Lessons when references and a brand both exist
Check the mockups against the sheet before showing them, line by line. A palette used correctly but in the wrong proportion (cream as a heavy ground where the client uses it sparingly) still reads as a different brand. Keep the studied references for structure and say which traits each lent.
