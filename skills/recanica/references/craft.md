# Creative Direction, Visual Craft & Anti-LLM Copy

Everything here is a **flexible craft toolkit**, never a rigid checklist. **Domain & brand fit always come first** — pick and invent what fits *this* product.

## 1. Match the Domain First (Then Diverge Inside It)
- **Corporate / Enterprise SaaS / Regulated Fintech** (e.g. Stripe, Adyen, Airwallex, Ramp): Institutional clarity, authoritative sans typography, structured multi-product architecture, buyer-persona segmentation, realistic product/card/app visuals, and authentic partner/compliance trust strips (real SVGs or clean wordmarks — never gray text pills). *Do NOT force serif studio rails or agency posters onto corporate fintechs.*
- **Developer Tools / CLIs / APIs:** Sharp technical authority, interactive live sandboxes, code/diff previews, clean architectural diagrams.
- **Editorial / Studios / Luxury / Consumer:** Expressive display typography, generous breathing room, rich photography, bold pacing.

**Optional Layout Toolkit** (pick what fits the domain — never repeat one skeleton across mockups):
- *Product-First Interactive Viewport* · *Framed Stage (Polar-style)* · *Asymmetric Bento Visual Architecture* · *Interactive Sandbox Hero* · *50/50 Contrast Split* · *Sticky-Left Editorial Split* · *Edge-to-Edge Typographic Poster*.

## 2. Positive Visual Craft & The "Surprise Me" Moment
- **One Signature "Surprise Me" Moment:** Every page should earn at least one unexpected, product-native craft moment that breaks predictability — e.g. a tactile 3D/interactive card or live calculator, an interactive real-time flow simulation, a dramatic contrast transition, or a bespoke visual artifact uniquely tied to what the product actually does.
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
- **Typography fit (guide, not rigid):** Crisp neo-grotesque/geometric/humanist sans by default for SaaS, apps, dev tools, and fintech; display serif for editorial/publishing/studios; expressive display sans for bold launches. Cap at 2 families (+ optional mono for real code only).

## 4. Section Layout Heuristics (Guide, Not Rigid Rules)
Let content shape suggest the section pattern — adapt or break freely:
- **Unequal-weight visual proofs** → Asymmetric Bento Grid (never for equal text-only blurbs).
- **3–5 parallel modes or buyer personas** → Interactive Tabs + 1 Shared Visual Stage.
- **Causal sequence (`A → B → C`)** → Interactive Flow Diagram or Sticky Walkthrough.
- **5+ scannable commands, specs, or rates** → Clean Hairline Table / Matrix.
- **One strong idea + one visual artifact** → 40/60 Split or Framed Stage.
- **Secondary Q&A / compliance disclosures** → Compact Accordion.
- **Rhythm:** Order by the reader's decision flow and vary patterns so sections don't repeat back-to-back.
