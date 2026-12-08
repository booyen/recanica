# Creative Direction, Optical Typesetting & Media Craft

Everything here is a **divergent craft engine**, never a rigid checklist. **Strict on defects, free on form** — derive every page, sub-page, detail view, form, and footer from *this* product's reality, never from an AI first default or copied reference recipe.

## 1. Placement, Space & Balance
There is no house style here. Arrange what the content, the reader and the brand call for; familiar layouts are fine when they fit, and unusual ones need a reason too.

- **Active Whitespace & Proportional Breathing Room (Dial-Driven, Never Hardcoded):**
  - *Macro-to-Micro Spacing Ratio:* Separation *between* unrelated sections or groups must be **2.5×–4×** the internal gap inside a group so surfaces read as calm islands rather than a busy uniform grid.
  - *First screen:* one clear focus. How full or open it is follows the content: a portal may be dense, a single message may stand alone.
  - *Headline Line-Budget & Column Fit:* Desktop (`1280px`) hero `<h1>` must stay **2–3 lines max** — never stack 4–5 vertical lines inside a cramped `< 48%` split column. Fix by tightening copy (`4–7` words), widening the text column or spanning above the split, or calibrating display scale to the column's actual width.
- **Container Rail & Side-by-Side Axis Discipline (Size-Agnostic):**
  - Never hardcode a single global container width, **but** once a page picks its container rail, every non-full-bleed section should align to the same `left`/`right` reference edges unless symmetrically centered (`|leftMargin - rightMargin| <= 4px`) or visibly anchored in the offset gutter (sticky index, vertical hairline, or persistent label rail).
  - *Flush Unscrolled Header Rail:* At `scrollY = 0` (before floating pill contraction), the header’s brand mark and right-edge control must align flush (`±2px`) with `.container` on both desktop and mobile — never stack double horizontal padding on `.site-header` + `.header-inner` while unscrolled (apply floating-pill horizontal inset only in `.is-scrolled`).
  - *Never override `.container` width for prose measure:* Constrain prose (`max-width: 48–68ch`) on an **inner child** aligned to the rail — never narrow the centered `.container` wrapper itself.
  - *Side-by-Side Vertical Axis:* Pair text + visual with `align-items: center` (or `start` when heights match); pair headline + subcopy/CTA with `align-items: start` (optical top/cap-height alignment — avoid `align-items: end` when heights differ sharply); use `align-items: stretch` for equal-row cards and optical height/width parity on paired CTAs.
- **Colour & surface:** Start from the brand’s own colours, or from what the subject really looks like. Light, dark, plain and vivid are equal choices; name the fact behind yours. Never ship unstyled CSS-framework defaults.
- **Rhythm:** Sections may share a layout when their content is the same kind, and differ when it is not. Never vary only for variety.
- **Interaction:** Add it when doing beats reading. Many good pages need none.
- **Balance (ask it of every section):** Squint and find the heaviest thing (big, dark, saturated). Something must answer it on the other side: text, a picture, or empty space that is *shared out*, not left over.
  - *Follow the axis:* left-aligned content keeps its button on the left rail; a centred group keeps it in the centre. Never mix the two in one section.
  - *Small things need a neighbour:* a button, link or caption stays close to what it belongs to. Alone in a wide row, it reads as forgotten.
  - *Centre is not a repair:* it balances a symmetrical group, not a button that had no reason to exist.
- **No-Sibling Rule & Canonical Mockup Frame:** Mockup 1 and Mockup 2 must never be light/dark twins sharing one skeleton — diverge on **spatial architecture, hero placement, information architecture, and visual medium**. Default brand marks to clean typographic **`LOGO`** text unless the user specifies a logo. For multi-mockup deliverables, always generate the preview wrapper via `scripts/mockup-frame.mjs` (full-bleed viewport + low-distraction Next.js-style bottom-left launcher with Desktop/Mobile icons) instead of inventing ad-hoc topbars.

## 2. Variety (`DESIGN_VARIANCE`)
Low keeps one grid and a steady rhythm; high breaks it often. Set it from how much surprise the reader wants: someone paying a bill wants little. It says nothing about which colours, fonts or layouts to use.

## 3. Optical Typesetting & Typographic Craft
**Choose the font from facts:** the brand’s own font if it has one; otherwise the languages it must set, how much people read, and the tone of the words. Serif, sans, slab and mono are equal choices. Try three real headlines from this site in each candidate. Never default to the last project’s font.

- **Clear steps between levels (no bold everything):**
  - Display lines: any weight that suits the voice. Large type usually wants tighter tracking and leading (`1.04–1.14`), with `text-wrap: balance`.
  - Section heads (`1.5rem–2.25rem`): clearly between display and body, `1.15–1.22` line-height.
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
- **Bento grids:** only when the items really differ in importance or kind. If every cell is `icon + heading + subtitle`, **delete the bento** and use a borderless spread, table, or asymmetric split.
- **Playable Proof (optional):** Only when trying it answers a question faster than reading; a portal, story or photo site often needs none. If so, one 3-second product-native interaction tailored to the product (live calculator, zone/fleet switch, telemetry inspector, before/after toggle), using HTML/CSS diagram nodes + SVG connectors rather than clipped raw-SVG text.

## 5. Visual Media Ladder & Stage + Frame
Never float plain text boxes or terminals in an empty void. Decide *what* to show with `illustration.md`, then use what fits that decision. The order is not a ranking:
0. **Photography** — the owner’s own photos first, then licensed stock clearly treated as stand-ins. May run full-bleed, in grids, or under text with a scrim that keeps AA contrast.
1. **Existing repo assets** — Verified local images/illustrations rendered inside a clean frame with `alt`.
2. **Bespoke generated visual plates (`generate_image`)** — Atmospheric studio hardware/surface/backdrop art behind floating UI plates with contrast scrims.
3. **Authored HTML/CSS live UI stage** — Cropped, interactive product UI fragments inside soft gradient wash or multi-layer surface depth.
4. **Procedural CSS/Canvas texture** — Fluted glass bands, calibrated radial spotlights, or topographic hairlines (never muddy `slate-*` or purple-neon blobs).

**Stage + Frame Rules:** Size images smoothly with `aspect-[16/9]` / `aspect-[4/3]`, `object-cover`, max `<= 8` overlays, `>= 28px` clearance between interactive controls and edges, and never stack text pills over faces or focal hardware.
