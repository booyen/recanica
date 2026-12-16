# Brand vibe: keep what makes it recognisably theirs, free everything else

If the client has a brand, lock **three things** and leave the rest to creativity. The brand must never flatten the design into a copy of their old site. Scale it to the job: a few lines for a page, nothing for a new business (say “no brand: new business”). Nothing here fails a build; `brand-check.mjs` only warns.

## 1. What is locked
- **Logo:** the supplied file, unaltered (§3).
- **Colours, with rough proportions:** the palette and about how much of the page each covers on the client’s own work, so the page feels like theirs (a sparing accent stays sparing).
- **Tone:** the overall feel and voice in a line or two (warm and plain, sharp and technical, playful), taken from their words and work.

## 2. What is free
Cards, shadows, radius, buttons, layout, type, imagery and motion are **not** part of the brand unless the client’s guidelines explicitly require them. Do not copy the old card style, shadow or corner radius to look “on brand”. Fonts are free too, unless the guidelines name them as required: then mark that line `(required)`. When references and a brand both exist, references lend layout and structure; the brand lends only the three locked things.
So with a fixed palette, directions can still differ widely in layout, type, shape, imagery and density.

## 3. Write a short sheet (before designing)
`BRAND.md` beside `DESIGN.md`, a few lines, each with where you found it:
```text
- brand: DK Chess Academy | source: dkchess.example
- logo: assets/logo.svg, assets/logo-white.svg (on dark)
- colour: cream #f5f0e1 ~55% | ink #1d1d1b ~35% | red #c8102e ~5% accent | gold #d4a017 ~5%
- tone: friendly, plain, a little proud of the results
- required: none (guidelines do not fix fonts, cards or radius)
```
Optional: `- font: Fraunces (required)` only when guidelines demand it. Give the brand an ID in `DESIGN.md`: `Brand: dk-chess (BRAND.md)`, or `Brand: none (reason)`.
Place the logo at readable size with clear space; never redraw, recolour or stretch it. No logo file: a plain typographic `LOGO` placeholder, said to be one.

## 4. Check it
`node scripts/brand-check.mjs <dir>` (reads `BRAND.md` beside the target, or `--brand file`) warns when:
- the supplied logo file is not on the page;
- a brand colour is written far more often than its share on the source (more than 25 points over);
- a font marked `(required)` is not used.
It counts how often each colour is written in the page’s CSS, a rough guide only. Judge the screenshots too, and waive a warning with `<!-- recanica-allow: brand (reason) -->` when the page has a good reason.

## 5. Lesson
A palette used correctly but in the wrong proportion (cream as a heavy ground where the client uses it sparingly) reads as a different brand. Proportion and tone carry the feeling; component styling does not need to match.
