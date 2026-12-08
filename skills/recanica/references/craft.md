# Creative Direction, Optical Typesetting & Media Craft

Everything here is a **divergent craft engine**, never a rigid checklist. **Strict on defects, free on form** — derive every page, sub-page, detail view, form, and footer from *this* product's reality, never from an AI first default or copied reference recipe.

## 1. Collective Creative Idea Pools (Open Lenses, Never Mandatory Motifs)
Every interface surface has a predictable AI default (centered hero, 50/50 split, 3 equal cards, stacked-input form, 4-column footer). Before coding, pick an original direction from these open pools — **invent cues that fit *this* brand; never stamp another product's motifs across unrelated brands**:

- **Spatial Placement & Breaking the 2-Hero Reflex:** Stop defaulting to centered heroes or 50/50 left-right splits stacked in identical `1200px` centered bands. Explore offset 12-col editorial tracks (intentional empty left margin + wide right content), bottom-anchored / quadrant-balanced heroes, pinned split-viewport narratives (`sticky` context left + scrolling stages right), edge-bleeding live UI canvases, or floating bottom navigation pills.
- **Active Whitespace & Proportional Breathing Room (Dial-Driven, Never Hardcoded):**
  - *Macro-to-Micro Spacing Ratio:* Separation *between* unrelated sections or groups must be **2.5×–4×** the internal gap inside a group so surfaces read as calm islands rather than a busy uniform grid.
  - *Above-the-Fold Air Budget:* On product/marketing sites (`VISUAL_DENSITY 1–5`), preserve **35–50% open canvas** in the initial fold — 1 focal visual, 1 concise headline, 1 crisp 1–2 line lead (`<= 28` words), and at most 2 actions. Push secondary details into progressive disclosure or lower bands.
  - *Headline Line-Budget & Column Fit:* Desktop (`1280px`) hero `<h1>` must stay **2–3 lines max** — never stack 4–5 vertical lines inside a cramped `< 48%` split column. Fix by tightening copy (`4–7` words), widening the text column or spanning above the split, or calibrating display scale to the column's actual width.
- **Container Rail & Side-by-Side Axis Discipline (Size-Agnostic):**
  - Never hardcode a single global container width, **but** once a page picks its container rail, every non-full-bleed section should align to the same `left`/`right` reference edges unless symmetrically centered (`|leftMargin - rightMargin| <= 4px`) or visibly anchored in the offset gutter (sticky index, vertical hairline, or persistent label rail).
  - *Flush Unscrolled Header Rail:* At `scrollY = 0` (before floating pill contraction), the header’s brand mark and right-edge control must align flush (`±2px`) with `.container` on both desktop and mobile — never stack double horizontal padding on `.site-header` + `.header-inner` while unscrolled (apply floating-pill horizontal inset only in `.is-scrolled`).
  - *Never override `.container` width for prose measure:* Constrain prose (`max-width: 48–68ch`) on an **inner child** aligned to the rail — never narrow the centered `.container` wrapper itself.
  - *Side-by-Side Vertical Axis:* Pair text + visual with `align-items: center` (or `start` when heights match); pair headline + subcopy/CTA with `align-items: start` (optical top/cap-height alignment — avoid `align-items: end` when heights differ sharply); use `align-items: stretch` for equal-row cards and optical height/width parity on paired CTAs.
- **Surface, Color & Lighting Mood:** Explore authored visual worlds — rich tinted darks (midnight sapphire, deep espresso, forest charcoal, warm obsidian), crisp monochrome, warm tactile daylight (travertine paper, mineral stone), high-contrast color-blocked bands, or atmospheric gradients and studio textures. Never ship unstyled CSS-framework defaults.
- **Boundary, Framing & Rhythm:** Mix borderless editorial spreads, full-bleed photography or color bands, clean structural grids, sculptural cards, overlapping plates, and asymmetric negative space so consecutive sections never share the same box skeleton.
- **Interaction & Original Brand Cues:** Live calculators, interactive product previews, scrollytelling shifts, command palettes, or inline contextual controls shaped by how the product works — tied together by 1–2 subtle brand cues across views.
- **Balance (ask it of every section):** Squint and find the heaviest thing (big, dark, saturated). Something must answer it on the other side: text, a picture, or empty space that is *shared out*, not left over.
  - *Follow the axis:* left-aligned content keeps its button on the left rail; a centred group keeps it in the centre. Never mix the two in one section.
  - *Small things need a neighbour:* a button, link or caption stays close to what it belongs to. Alone in a wide row, it reads as forgotten.
  - *Centre is not a repair:* it balances a symmetrical group, not a button that had no reason to exist.
- **No-Sibling Rule & Canonical Mockup Frame:** Mockup 1 and Mockup 2 must never be light/dark twins sharing one skeleton — diverge on **spatial architecture, hero placement, information architecture, and visual medium**. Default brand marks to clean typographic **`LOGO`** text unless the user specifies a logo. For multi-mockup deliverables, always generate the preview wrapper via `scripts/mockup-frame.mjs` (full-bleed viewport + low-distraction Next.js-style bottom-left launcher with Desktop/Mobile icons) instead of inventing ad-hoc topbars.

## 2. Modern Visual Territories & `DESIGN_VARIANCE`
Pick, blend, or invent freely (avoid classic book-serif cosplay unless the brand already owns a serif identity):
1. **Atmospheric & Tinted Dark** — Calibrated dark canvas (`navy`, `espresso`, `forest`, or `obsidian`), quiet status dots, and 1 deliberate brand accent.
2. **Architectural Contrast** — Full-bleed dark/light band inversions, structural geometry, crisp scale jumps, overlapping product plates.
3. **Tactile Daylight** — Warm paper or mineral off-white canvas, natural stone neutrals, living scenarios, plain human copy.
4. **Luminous Enterprise** — Bright authoritative canvas with subtle depth, clean contemporary sans hierarchy, crisp hardware/UI framing.
5. **Modern Editorial** — Contemporary sans display type, bold art-directed visuals, generous negative space, borderless columns.
6. **Kinetic Bold** — Oversized modern display type, full-bleed contrast bands, tactile instrument precision.

- `DESIGN_VARIANCE 1–3`: Aligned 12-col grid, calm baselines, consistent rhythm.
- `DESIGN_VARIANCE 4–7`: Uneven splits (`5fr 7fr`, `2fr 1fr`), mixed aspect ratios (`4:3` beside `16:9`), **no consecutive sections sharing one layout grammar**.
- `DESIGN_VARIANCE 8–10`: Borderless spreads, empty grid tracks, full-bleed color/photo bands, monumental display scale (`>= 4rem`).

## 3. Optical Typesetting & Typographic Craft
**Why calm fonts like *Inter* look custom in great studios and generic in AI output:** Font choice is rarely the problem — **optical typesetting** is. Follow these rules on every interface:

- **Calm Font Discipline:** *Inter*, *DM Sans*, *Plus Jakarta Sans*, *Geist*, or *SF Pro* work cleanly when paired properly; reserve *JetBrains Mono* strictly for numeric readouts, hashes, CLI syntax, or telemetry keys (never as decorative card labels).
- **Scale & Weight Polarity (No Bold Everything):**
  - Display hero lines (`>= 2.75rem`, `clamp(2.5rem, 5vw, 5.25rem)`): prefer **light to regular/medium weight (`300–500`)** on crisp/sanctuary layouts or decisive `600` on punchy/bold layouts — paired with tight negative tracking (`-0.025em` to `-0.04em`), compact leading (`1.04–1.14`), and `text-wrap: balance`.
  - Section heads (`1.5rem–2.25rem`): weight `500–600`, tracking `-0.02em`, `1.15–1.22` line-height.
  - Body prose (`0.9375rem–1.0625rem`): weight `400`, `1.55–1.65` line-height, comfortable measure (`48–68ch`, never edge-to-edge walls), `text-wrap: pretty`, muted secondary ink at `>= 4.5:1` contrast (create hierarchy with scale + spacing + ink opacity, not highlighter pills).
- **Neat Text Blocks (cards, panels, lists, anywhere text sits together):** Neat means the eye finds the same thing in the same place every time.
  - *Cut first:* if a label repeats on every card (“Business / Personal”), lift it out into a heading, column or switch. Most messy cards hold too many ideas, not bad spacing.
  - *Three roles at most:* title, text, and one detail or link, each clearly different (title `>= 1.4×` the text). Two almost-equal sizes or weights look like a mistake.
  - *One edge, one anchor:* sibling cards share the same left inset and pin text to the same edge (all top or all bottom), so titles line up across the row. Reserve equal lines when copy lengths differ.
  - *Near = related:* title to its text `8–12px`; between groups `>= 2.5×` that; card padding larger than any gap inside.
  - *Shape:* `24–34ch` measure in cards, similar line counts between siblings, no lonely last word, no name or number split across lines.
  - *Squint test:* blur your eyes. Each card should read as one title and one soft block; if you see confetti, cut again.
- **Precision Numbers & Units:** Apply `font-variant-numeric: tabular-nums` on every KPI, metric, price, timestamp, table column, and slider readout so digits never jitter or misalign. Pair large numerals with subtle half-step or uppercase muted units.
- **Punctuation & Rendering Craft:** Use real curly quotes (`“ ”` `‘ ’`), em dashes (`—`) with clean spacing/tight style chosen consistently, en dashes (`–`) for ranges (`12–18 kW`), true minus (`−25°C`, never hyphen `-25`), real ellipsis (`…`), `×` for dimensions (`1280×800`), `-webkit-font-smoothing: antialiased`, and zero ALL-CAPS lines without deliberate tracking (`+0.08em`–`+0.12em`) on tiny `<= 12px` metadata.
- **Voice Rule:** No `01 / LABEL`, no `X, Y, zero Z`, no `"Built/Engineered for…"`, no brochure hype (`seamless, unlock, elevate, leverage, empower, supercharge`), and zero internal `.md`/spec jargon.

## 4. Bento Grids & Playable Proof
- **Bento Grid Decision Rule:** Mix media across cells: Anchor cell (interactive/live UI), Visual cell (full-bleed photo/plate + short title), Proof cell (oversized `tabular-nums` metric or diagram), Compact cell (max 1–2). If every cell is `icon + heading + subtitle`, **delete the bento** and use a borderless spread, table, or asymmetric split.
- **Playable Proof (optional):** Only when trying it answers a question faster than reading; a portal, story or photo site often needs none. If so, one 3-second product-native interaction tailored to the product (live calculator, zone/fleet switch, telemetry inspector, before/after toggle), using HTML/CSS diagram nodes + SVG connectors rather than clipped raw-SVG text.

## 5. Visual Media Ladder & Stage + Frame
Never float plain text boxes or terminals in an empty void. Decide *what* to show with `illustration.md`, then use what fits that decision. The order is not a ranking:
0. **Photography** — the owner’s own photos first, then licensed stock clearly treated as stand-ins. May run full-bleed, in grids, or under text with a scrim that keeps AA contrast.
1. **Existing repo assets** — Verified local images/illustrations rendered inside a clean frame with `alt`.
2. **Bespoke generated visual plates (`generate_image`)** — Atmospheric studio hardware/surface/backdrop art behind floating UI plates with contrast scrims.
3. **Authored HTML/CSS live UI stage** — Cropped, interactive product UI fragments inside soft gradient wash or multi-layer surface depth.
4. **Procedural CSS/Canvas texture** — Fluted glass bands, calibrated radial spotlights, or topographic hairlines (never muddy `slate-*` or purple-neon blobs).

**Stage + Frame Rules:** Size images smoothly with `aspect-[16/9]` / `aspect-[4/3]`, `object-cover`, max `<= 8` overlays, `>= 28px` clearance between interactive controls and edges, and never stack text pills over faces or focal hardware.
