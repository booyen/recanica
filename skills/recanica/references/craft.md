# Creative Divergence, Visual Craft & Anti-LLM Copy

Rules alone produce sterile READMEs. Use this guide to break out of the default AI layout and build pages with genuine visual art direction.

## 1. Reject the First-Idea AI Skeleton
NEVER ship `sticky navbar → H1 + 2-line gray subhead + [cmd | Copy] → <pre> box → 01/02/03 sections`.
When building 2–3 mockups (or a new site), pick **genuinely different Layout Topologies** — never reskin one skeleton with different colors:

1. **Product-First Interactive Viewport:** An interactive live product window, simulator, or working widget dominates the first screen; headline + CTA are compact and razor-sharp above or beside it.
2. **Sticky-Left Split Editorial:** Left rail pins brand, positioning, and primary CTA; right column scrolls rich visual artifacts, diagrams, and real proof.
3. **Asymmetric Bento Visual Architecture:** Varied-size proof tiles (2-col wide + 1-col tall + interactive preview) with real mini-UIs, SVG diagrams, and live controls — zero uniform 3-card rows.
4. **Edge-to-Edge Typographic Poster:** Massive display typography (`clamp(3.5rem, 8vw, 6.5rem)`), dramatic full-bleed dark/light band inversions, minimal chrome, bold whitespace (`120px+` section rhythm).
5. **Interactive Sandbox Hero:** The landing page *is* the working tool/inspector right at the top — visitors click, toggle, or test the product before scrolling.
6. **50/50 Full-Height Contrast Split:** Stark full-viewport vertical split pairing crisp editorial narrative on one half with an atmospheric dark/light visual showcase on the other.

## 2. Positive Visual Craft Recipes (Replace Flat Boxes)
- **Polarity diversity (not dark-mode by default):** Choose crisp light, warm archival paper, high-contrast daylight, dark obsidian, or alternating light/dark bands from the product's personality and `WARMTH` dial — never default to dark mode out of habit.
- **Atmospheric depth:** Subtle radial top-light or architectural grid/dot backgrounds on dark themes; subtle paper/grain texture, crisp soft elevation, or bold full-bleed color bands on light themes.
- **Tactile surfaces:** `1px` specular top-edge highlight on elevated dark cards (`box-shadow: inset 0 1px 0 rgba(255,255,255,0.08)`), clean multi-tier elevation (`canvas → surface → inset`).
- **Real visual centerpieces & interactive diagrams:** Build layered multi-window UI frames, **living interactive scenario demos / micro-tools**, or **interactive architecture/workflow diagrams** (render diagram nodes as **HTML/CSS flex/grid boxes** with an SVG connector layer behind them — never squeeze long text into fixed-width `<svg><text>` where it clips or overflows). Never use a plain `<pre>` terminal dump as the sole hero visual.
- **Icons:** Use **Iconoir** (`iconoir` / `iconoir-react`, or inline `1.5px`-stroke Iconoir-style SVGs in zero-dependency static HTML) as the default icon library on CTAs, cards, and UI controls, unless the project already uses another library or the user specifies one.
- **Alignment & layout discipline:** Full-bleed backgrounds are great, but inner content sections must share **one consistent `max-width` vertical edge**. Set `max-width` on the section header wrapper (never cap a subtitle `<p>` much narrower than the `<h2>` above it so subtitles don't look cut off halfway). In 2-column key-value/command rows, always **left-align** multi-line descriptions in a CSS Grid (`minmax(120px, auto) 1fr`) — never right-align multi-line text. Never pad a section with 4–5 tiny equal boxes inside an empty wrapper.

## 3. Anti-LLM Copy Voice & Typography Fit
- **Ban section numbering clichés:** No `01 / WORKING MEMORY`, `02 / CLI`, `03 / LIMITS`. Use natural, direct headings.
- **Ban LLM headline formulas:** No `X, Y, zero Z` (*"Six commands, three skills, zero bloat"*), no `"The X owns the Y"`, no `"Built/Engineered for..."`, no `"Not just X, it's Y"`.
- **Outcome-first voice:** Write so a non-technical reader immediately gets what the product does and why it matters; keep implementation internals inside demos/specs.
- **Typography fit (guide, not rigid):** Default to crisp **neo-grotesque / geometric / humanist sans** for SaaS, apps, dev tools, and fintech (skip serifs unless requested); use **display serif** for editorial, publishing, hospitality, or personal studios; use **expressive display sans** for bold launches/agencies. Cap at 2 families (+ optional mono for real code only).

## 4. Section Layout Heuristics (Guide, Not Rigid Rules)
Let the **shape of the content** suggest the section pattern — adapt or break these whenever a stronger composition fits the story:
- **Unequal-weight visual proofs** (1 flagship + 2–3 supporting UI/diagrams) → consider an **Asymmetric Bento Grid** (skip bento for equal text-only blurbs).
- **3–5 parallel modes, editors, or workflows** → consider **Interactive Tabs + 1 Shared Visual Stage** so deep proof stays compact.
- **Causal sequence (`A → B → C`)** → consider an **Interactive Flow Diagram or Sticky Split** rather than disconnected cards.
- **5+ scannable commands, specs, or limits** → consider a **Hairline Table or Key-Value Matrix** for fast comparison.
- **One strong idea + one visual artifact** → consider a **40/60 Split** or **Framed Stage**.
- **Secondary Q&A / objections** → consider a **Compact Accordion**.
- **Rhythm:** Order sections by the reader's decision flow and avoid repeating the exact same pattern back-to-back so the page breathes visually.
