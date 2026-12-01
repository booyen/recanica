# Creative Direction, Visual Craft & Anti-LLM Copy

Everything here is a **flexible craft toolkit**, never a rigid checklist. **Domain & brand fit always come first** — pick and invent what fits *this* product.

## 1. Visual Languages & How to Choose (Flexible Toolkit)
Pick (or blend) the language that matches the product's trust level and audience — **never force an off-brand direction just to hit a mockup count**:

1. **Obsidian Stage** *(Polar.sh · Linear · Raycast)* — Deep charcoal canvas, `1px` hairlines (`rgba(255,255,255,0.08)`), `inset 0 1px 0` specular top highlights, atmospheric backdrop plates framing crisp product UI.
2. **Architectural Contrast** *(PayloadCMS · Vercel · Sanity)* — Full-bleed dark/light band inversions, fine structural grid lines, dramatic display scale, overlapping multi-window product collages.
3. **Tactile Daylight** *(Clutch.io · Cursor · Attio · Ramp)* — Warm paper or crisp off-white canvas, hairline `rgba(0,0,0,0.08)` borders, one disciplined accent, living interactive scenarios and plain human copy.
4. **Luminous Enterprise** *(Stripe · Adyen · Airwallex · Wise)* — Authoritative bright canvas with subtle atmospheric mesh/depth, crisp unified sans typography, structured multi-product hierarchy, real partner/trust strips, and high-craft product/hardware visuals.
5. **Editorial Craft** *(Monograph · boutique studios · hospitality)* — Generous breathing room, expressive display serif + calm sans pairing, warm tactile surfaces, and rich photography.
6. **Kinetic Bold** *(Teenage Engineering · Figma · standout launches)* — Oversized display type, crisp color-blocked contrast bands, tactile instrument precision, unmistakable brand personality.

**How to choose:** (1) User intent or named reference wins first. (2) Otherwise match the audience signal: *corporate/B2B/enterprise/regulated* → Luminous Enterprise, Tactile Daylight, or Architectural Contrast; *dev/AI/pro tools* → Obsidian Stage, Architectural Contrast, or Tactile Daylight; *studios/hospitality/luxury* → Editorial Craft or Tactile Daylight; *consumer/hardware/launches* → Kinetic Bold, Tactile Daylight, or Obsidian Stage. (3) For 2–3 mockups, pick **2–3 distinct languages within the matching tier** (or invent freely if the brief calls for it).

## 2. Positive Visual Craft & Expensive Finish
- **One Signature "Surprise Me" Moment (Earned, Never Gimmicky):** Every page should earn at least one unexpected, product-native craft moment that feels **effortless and expensive** (e.g. a crisp real-product preview, refined tactile motion, or bold sculptural composition). **Never** invent weird gimmicky widgets (like forced calculators or clunky "sector matchers") just to be "interactive" — interactivity must feel native to the product.
- **Expensive Restraint (Kill "Cheap Looking"):** Generous whitespace, soft multi-layered micro-shadows (`0 1px 2px rgba(0,0,0,0.04), 0 12px 32px rgba(0,0,0,0.06)`), hairline `1px` low-opacity borders, and **disciplined brand color** (use vivid brand blue/accent sparingly for focus and CTAs — never flood giant blocks in loud saturated `#1d4ed8` or stack heavy nested borders).
- **Polarity diversity (not dark-mode by default):** Choose crisp light, warm archival paper, daylight corporate, dark obsidian, or alternating contrast bands from the brand and `WARMTH` dial.
- **Atmospheric depth & tactile surfaces:** Subtle radial top-light or architectural grids on dark themes; crisp elevation, soft shadows, or bespoke photographic/sculptural backdrop plates on light themes; `1px` specular top highlights (`inset 0 1px 0 rgba(255,255,255,0.08)`).
- **Interactive diagrams (no SVG text clipping):** Render diagram nodes as **HTML/CSS flex/grid boxes** with an SVG connector layer behind them.
- **Icons:** Default to **Iconoir** (`iconoir` / `iconoir-react`, or inline `1.5px`-stroke Iconoir-style SVGs in zero-dep static HTML) unless the project uses another library.
- **Alignment, Buttons & Restraint:**
  - Share **one consistent inner `max-width` vertical edge** across sections; set `max-width` on the section header wrapper so subtitles never wrap narrower than their `<h2>`.
  - Keep **paired CTA buttons aligned in height and balanced width** (no awkward mismatched stacked pills).
  - **Kill pill-tag soup:** Never litter cards with rows of rounded tag pills or render real partner logos as gray pill badges. Give cards generous padding and breathing room instead of cramming compact text.
  - Left-align multi-line descriptions in 2-column CSS Grids (`minmax(120px, auto) 1fr`).

## 3. Anti-LLM Copy Voice & Typography Fit
- **Ban section numbering & cliché formulas:** No `01 / LABEL`, no `X, Y, zero Z`, no `"Built/Engineered for..."`.
- **Outcome-first voice:** Write so a non-technical reader immediately understands the product; keep raw file paths/technical trivia inside interactive demos or specs.
- **Typography fit (avoid weird font combos):** For SaaS, corporate, fintech, and web apps, **one refined neo-grotesque/humanist sans family** (with crisp weight, size, and tracking contrast) almost always looks cleaner and more expensive than forcing a 2-font combo. Use serif + sans pairings only for editorial, publishing, luxury, or personal studios. Never mix clashing display + body families.

## 4. Section Layout Heuristics (Guide, Not Rigid Rules)
Let content shape suggest the section pattern — adapt or break freely:
- **Unequal-weight visual proofs** → Asymmetric Bento Grid (never for equal text-only blurbs).
- **3–5 parallel modes or buyer personas** → Interactive Tabs + 1 Shared Visual Stage.
- **Causal sequence (`A → B → C`)** → Interactive Flow Diagram or Sticky Walkthrough.
- **5+ scannable commands, specs, or rates** → Clean Hairline Table / Matrix.
- **One strong idea + one visual artifact** → 40/60 Split or Framed Stage.
- **Secondary Q&A / compliance disclosures** → Compact Accordion.
- **Rhythm:** Order by the reader's decision flow and vary patterns so sections don't repeat back-to-back.
