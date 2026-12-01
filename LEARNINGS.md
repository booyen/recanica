# Recanica v3 — Real-World Learnings Log

*(Lives at repo root outside `skills/recanica/` so installed agents never spend tokens loading it.)*

## 2026-12-01 · Harnica Mockup Tests (Rounds 1–4)

### What worked
- **Step 4 Adversarial Screenshot Roast (`1280px` + `375px`)** caught real layout bugs that static checks missed (CSS Grid `<pre>` blowout, clipped mobile nav, dead 200px bento voids, tiny unreadable horizontal SVGs on mobile).
- **`references/media.md` Stage + Frame backdrop plates** (monochrome ripples, frosted ribbed glass, brushed graphite) dramatically lifted visual quality over flat dark/light voids.

### What broke & how we fixed Recanica v3
1. **Flat "Text + `<pre>` Box" pages & 1 layout in 5 costumes** → Added 6 distinct Layout Topologies, positive CSS/SVG craft recipes, and `references/media.md` (4-tier media ladder + bespoke `generate_image` stage plates).
2. **Prose rules ignored (`01`/`02` numbering, eyebrows above `<h1>`, `Built for…`, `border-l-4`)** → Added zero-dep `scripts/audit.mjs` as a mandatory HARD FAIL gate before presenting work.
3. **Technical README copy instead of non-technical clarity** → Added Outcome-First Plain-English copy rule in `SKILL.md` and `references/content.md` (human outcome in headlines, `.json`/CLI details inside interactive proofs/specs).
4. **SVG `<text>` clipping, right-aligned orphan words, misaligned section widths, lazy 5-box rows** → Required HTML/CSS flex/grid diagram nodes + SVG connectors, shared inner `max-width` edges, left-aligned 2-col grids, and Iconoir as the default icon library.
5. **Inline `<style>` bypassed `missing-reduced-motion`, coarse `mockup-sameness`, reference motif friction, and missing mobile nav drawer** → Fixed `audit.mjs` to scan `<style>` blocks, added stylistic-only `recanica-allow: <rule> (<reason>)`, refined sameness cues, and added the Mobile Navigation Decision Rule + 3 recurring mobile traps (`minmax(0, 1fr)` + `min-width: 0`, vertical diagram stack at `<= 640px`, 2-col CSS Grid over ASCII trees) to `references/states.md`.
