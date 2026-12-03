# Creative Direction, Visual Craft & Anti-LLM Copy

Everything here is a **divergent craft engine**, never a rigid checklist. **Strict on defects, free on form** — derive layout and visuals from *this* product's reality, never from a memorized template.

## 1. Real Creativity vs. Rigid Templates (How to Avoid Sameness)
Skills become rigid when they prescribe fixed recipes (*"always put a tabbed box in the hero"*). Prevent convergence with 3 mechanisms:
1. **4-Question Pre-Code Brief (Problem → Form):** Answer from *this* product before coding:
   - *Real-world visual anchor:* What physical or live artifact belongs on screen (photography, live UI, hardware, data flow, bold typography)?
   - *Spatial tension:* Where does scale, negative space, or density create contrast?
   - *Box diet:* Which **2+ sections** will have **zero card borders/boxes** (full-bleed color/photo bands, open columns, or hairline lists)?
   - *Native interaction:* What 3-second interaction comes directly from how this product works (never default to a hero tabbed-widget box)?
2. **No-Sibling Rule (Multi-Mockups):** Mockup 1 and Mockup 2 must never be light/dark twins. Diverge on **all 4 axes**: *Visual Medium* (photography/imagery vs. borderless typographic/Swiss grid vs. interactive product UI), *Hero Architecture* (never repeat `left text + right box`), *Container Grammar* (elevated surfaces vs. borderless open bands), and *Typeface*.
3. **Concrete `DESIGN_VARIANCE` Spatial Options (Guide, Not Mandate):**
   - `1–3`: Aligned 12-col grid, calm baselines, consistent rhythm.
   - `4–7`: Uneven splits (`5fr 7fr`, `2fr 1fr`), mixed aspect ratios (`4:3` beside `16:9`), overlapping plates, and **no two consecutive sections sharing the same layout grammar**.
   - `8–10`: Borderless spreads, dramatic empty grid tracks, full-bleed visual/color bands, monumental display scale (`>= 4rem`).

## 2. Modern Visual Languages (Flexible Toolkit)
Pick, blend, or invent freely to match the product's trust level and audience — **never force an off-brand direction or classic book-serif cosplay**:

1. **Obsidian Stage** *(Polar.sh · Linear · Raycast)* — Deep charcoal canvas, `1px` hairlines (`rgba(255,255,255,0.08)`), `inset 0 1px 0` specular top highlights, atmospheric backdrop plates framing crisp product UI.
2. **Architectural Contrast** *(PayloadCMS · Vercel · Sanity)* — Full-bleed dark/light band inversions, fine structural grid lines, dramatic display scale, overlapping multi-window product collages.
3. **Tactile Daylight** *(Clutch.io · Cursor · Attio · Ramp)* — Warm neutral or crisp off-white canvas, hairline `rgba(0,0,0,0.08)` borders, one disciplined accent, living interactive scenarios and plain human copy.
4. **Luminous Enterprise** *(Stripe · Adyen · Airwallex · Wise)* — Authoritative bright canvas with subtle atmospheric depth, crisp contemporary sans typography, structured multi-product hierarchy, real partner strips, and high-craft product/photography visuals.
5. **Modern Editorial** *(Stripe Press · contemporary media · design-led brands)* — **Contemporary sans display type** (never dated classic-serif book layouts unless the brand already owns a serif identity), bold art-directed photography, high scale contrast, generous negative space, and crisp borderless columns.
6. **Kinetic Bold** *(Teenage Engineering · Figma · standout launches)* — Oversized modern display type, full-bleed color-blocked contrast bands, tactile instrument precision, unmistakable brand personality.

**How to choose:** (1) User intent or named reference wins first. (2) Otherwise match the audience signal: *corporate/B2B/enterprise/regulated* → Luminous Enterprise, Tactile Daylight, or Architectural Contrast; *dev/AI/pro tools* → Obsidian Stage, Architectural Contrast, or Tactile Daylight; *media/studios/consumer/launches* → Modern Editorial, Kinetic Bold, or Tactile Daylight. (3) For 2–3 mockups, diverge across the 4 No-Sibling axes above.

## 3. Positive Visual Craft, Human Touch & Playable Proof
- **Human Point of View (Kill Polite Templates):** Clean spacing without a point of view still feels like a generic Figma template. Lock **one candid human stance** (what's broken today and what this product refuses to accept) and **one unmistakable human craft signal** (margin notes, red-pen annotations on a real preview, asymmetric photo-caption spread, or a candid maker's note) — never polite, interchangeable corporate filler.
- **1 Playable Proof Moment (Varied, Never a Default Hero Tab-Box):** Let the visitor *feel* the product's promise in 3 seconds through **product-native interactivity** — vary the pattern across projects (hover-to-reveal visual showcase, interactive Before/After with annotations, live filterable scenario, interactive timeline, or a working slice of the app). Never bolt on random gimmicky calculators or repeat the same hero tab-box everywhere.
- **Expensive Restraint (Kill "Cheap Looking"):** Generous whitespace, soft multi-layered micro-shadows (`0 1px 2px rgba(0,0,0,0.04), 0 12px 32px rgba(0,0,0,0.06)`), hairline `1px` low-opacity borders, and **disciplined brand color** (never flood giant blocks in loud off-brand colors or stack heavy nested borders).
- **Polarity diversity (not dark-mode by default):** Choose crisp light, subtle daylight neutral, dark obsidian, or full-bleed color/photo contrast bands from the brand and `WARMTH` dial.
- **Atmospheric depth & tactile surfaces:** Subtle radial top-light or architectural grids on dark themes; crisp elevation, soft shadows, or bespoke photographic/sculptural visuals on light themes; `1px` specular top highlights (`inset 0 1px 0 rgba(255,255,255,0.08)`).
- **Interactive diagrams (no SVG text clipping):** Render diagram nodes as **HTML/CSS flex/grid boxes** with an SVG connector layer behind them.
- **Icons:** Default to **Iconoir** (`iconoir` / `iconoir-react`, or inline `1.5px`-stroke Iconoir-style SVGs in zero-dep static HTML) unless the project uses another library.
- **Alignment, Buttons & Restraint:**
  - Share **one consistent inner `max-width` vertical edge** across sections; set `max-width` on the section header wrapper so subtitles never wrap narrower than their `<h2>`.
  - Keep **paired CTA buttons aligned in height and balanced width** (no awkward mismatched stacked pills).
  - **Kill pill-tag soup:** Never litter cards with rows of rounded tag pills or render real partner logos as gray pill badges. Give cards generous padding and breathing room instead of cramming compact text.
  - Left-align multi-line descriptions in 2-column CSS Grids (`minmax(120px, auto) 1fr`).

## 4. Anti-LLM Copy Voice & Contemporary Typography
- **Ban section numbering, clichés & polite corporate neutrality:** No `01 / LABEL`, no `X, Y, zero Z`, no `"Built/Engineered for..."`, and no interchangeable brochure prose that could belong to any competitor after a logo swap.
- **Outcome-first voice (zero repo/spec leakage):** Write so a non-technical reader gets the value in 5 seconds; never leak URS/SRS notes, `.md` filenames, or internal architecture into marketing headlines or product UI.
- **Contemporary Typography (Avoid `Inter`-Everywhere Sameness & Classic-Serif Cosplay):** Don't default to `Inter` on every mockup, and don't force classic serif pairings onto modern web products unless the brand owns a serif identity. Vary contemporary sans families across directions (e.g., *Plus Jakarta Sans*, *DM Sans*, *Space Grotesk*, *Sora*, *Bricolage Grotesque*, *IBM Plex Sans*, *Geist*, *Manrope*, *Inter*) using crisp weight, tracking, and scale contrast.

## 5. Section Rhythm & Bento Grid Craft
- **No consecutive clones:** Never stack two bordered-card sections or two identical 2-column splits back-to-back. Alternate visual density and container grammar down the page (*full-bleed visual/color band → open borderless typography → asymmetric visual spread → hairline index*).
- **Bento Grid Decision Rule (Mix Media, Never `Icon + Head + Sub` Fillers):**
  A bento grid is **only** earned when cells have **different media types and visual weights**:
  - **Anchor cell (2-col or 2-row):** Live product UI snippet, interactive micro-demo, or subtle purposeful CSS/state animation + crisp headline.
  - **Visual cell:** Full-bleed photo, product shot, or bespoke visual plate + short title only (no paragraph wall).
  - **Proof cell:** One oversized `tabular-nums` metric or stark visual signal + 1-line context.
  - **Compact cell (max 1–2):** Tight outcome copy (icon optional).
  - **Cut test:** If every cell is just `icon + heading + 2-line subtitle`, **delete the bento** and use a borderless hairline list, table, or asymmetric split instead.
- **Other section patterns (adapt or break freely):**
  - **3–5 parallel modes** → Interactive Tabs/Toggle + 1 Shared Visual Stage (not necessarily in the hero).
  - **Causal sequence (`A → B → C`)** → Interactive Flow Diagram or Sticky Walkthrough.
  - **5+ scannable commands, specs, or rates** → Clean Hairline Table / Matrix.
  - **One strong idea + one visual artifact** → Asymmetric Split (`5fr 7fr`) or Framed Stage.
  - **Secondary Q&A / compliance disclosures** → Compact Accordion.
