---
name: recanica
description: Taste + Discipline UI working skill for building, styling, and redesigning web and mobile interfaces. Combines tunable craft dials, content architecture, reference/inspiration translation, complete interactive states, and screenshot-first visual self-critique. Use whenever building a page, landing page, web app, dashboard, component, or UI redesign.
---

# Recanica v3 — Taste + Discipline

Recanica is an operating loop for building interfaces that **look intentional, say something real, work in every state, and pass visual inspection**.

Guards alone produce sterile pages. Pure aesthetics without discipline produce pretty shells with broken states and fake copy. Do both.

---

## Craft Dials (1–10)

Override these from the project's `DESIGN.md` or user request. If unspecified, use the defaults below:

| Dial | Default | Low (1–3) | Mid (4–7) | High (8–10) |
|---|---:|---|---|---|
| `DESIGN_VARIANCE` | `6` | Calm, symmetric, grid-locked | Purposeful asymmetry, varied section rhythm | Bold editorial layouts, dramatic scale shifts |
| `VISUAL_DENSITY` | `5` | Spacious editorial breathing room | Balanced product UI | High-density tool / console / data table |
| `MOTION_INTENSITY` | `4` | Subtle hover & focus feedback only | Crisp transitions + restrained entry choreography | Expressive physics / scroll-linked motion |
| `WARMTH` | `5` | Crisp monochrome / technical instrument | Tactile neutral surfaces + one disciplined accent | Warm editorial paper, organic tones, rich ink |

---

## The 4-Step Loop

### 1. Lock Direction & Content Before Code

Never start writing markup into a blank canvas or a generic SaaS template.

1. **Read `DESIGN.md`** if the project has one. Obey its locked tokens, dials, and shared parts.
2. **If a user names a reference site** (e.g. *"make it feel like Polar.sh"* or *"Linear-style"*), read `references/inspiration.md` before designing. Extract structural DNA into the 4 dials + `DESIGN.md`; never clone logos, copy, or raw assets, and never let the reference override readability or honesty.
3. **Decide what content actually belongs on the page.** Read `references/content.md` for new projects or landing pages. Mine real facts from the repo or ask 2–3 sharp questions. Every section must answer a real reader question with real proof — cut any section that only exists because templates usually have it.
4. **State a 6-line brief before coding** (in chat for quick tasks, or saved/updated in a single optional `DESIGN.md` for ongoing projects):
   - **Purpose & reader:** Who arrives, what they need to decide.
   - **Content order:** Sections in the order of the reader's questions + primary action.
   - **Dials & aesthetic:** `VARIANCE / DENSITY / MOTION / WARMTH`, surface polarity, font pairing, and one primary accent.
   - **Left out on purpose:** What template fluff was intentionally cut.

### 2. Build With Real Craft (Web-First Core)

- **Typography:** Establish real contrast between display headings and body text. Pair a purposeful display/sans font with a crisp mono for metadata/code when it fits. Tight tracking (`-0.02em` to `-0.04em`) on large headings; readable measure (`55–72ch`) on prose; `font-variant-numeric: tabular-nums` on numbers and tables.
- **Composition & Rhythm:** Vary section layouts to match the content — never stack identical 3-card grids back to back. Let the container own padding, gutters, and shared alignment edges. Use proximity (tighter gap inside a group than between groups) before reaching for borders or shadows.
- **Color & Surfaces:** Build a clear 3-tier surface hierarchy (canvas → elevated surface → subtle border) and **one** disciplined accent color for primary actions and focus. Avoid harsh `#000000` / `#ffffff` glare unless the brief calls for it.
- **Reuse:** Use the project's existing tokens and components. If a UI pattern repeats twice, extract one shared part named after what it is.
- **Plain, Honest Copy:** Write what actually happens with concrete nouns, verbs, and real numbers. Never invent user counts, fake logos, or fake testimonials. If real proof is missing, omit the slot or mark `[NEED REAL: ...]`.
- **Ban AI Slop:** Load `references/anti-slop.md` whenever building marketing pages, dashboards, or reviewing copy.
- **Native Mobile:** If building SwiftUI, Flutter, or Jetpack Compose, load `references/mobile.md`.

### 3. Build Complete Interactive States

A UI that only renders the happy path is unfinished. Every interactive view must handle:

- **Empty, loading, and error states** that explain what happened and what to do next.
- **Hover, active, disabled, and visible keyboard focus** (`:focus-visible`) on every control.
- **Real destinations:** No dead `href="#"` links; use `<button>` for actions and `<a>` for navigation.
- **Responsive integrity:** Works cleanly at **1280px** (desktop) and **375px** (mobile) with zero horizontal page overflow, readable labels, and touch-safe targets (`>= 44px` on mobile touch controls).
- **Motion discipline:** Respect `prefers-reduced-motion: reduce`; animate only `transform` and `opacity` where possible.

Load `references/states.md` for forms, tables, modals, and micro-interaction patterns.

### 4. Screenshot-First Visual Self-Critique

Code review cannot judge visual craft. Before calling any UI work done:

1. **Render the page** and capture screenshots at **1280px** (desktop) and **375px** (mobile) using whatever browser tool is available (Playwright, headless Chrome, browser subagent, Chrome MCP).
2. **Inspect the actual pixels** against `references/critique.md`:
   - Is the primary focal point and main action unmistakable above the fold?
   - Do vertical rhythm, alignment edges, and typography feel cohesive and intentional?
   - If following a reference (e.g. Polar.sh), does it carry the same poise and visual temperature without looking like a clone or a generic template?
   - Is there any overflow, clipping, cramped spacing, low contrast, or repetitive card monotony?
3. **Fix structural and visual defects** and re-screenshot until the rendered result actually holds up.
4. **The Honesty Rule:** If no browser or screenshot tool is available in your environment, state plainly that visual inspection was not performed and ask the user to view the rendered page. **Never claim a UI looks good from source code alone.**

---

## Progressive Reference Index

Load only the file(s) needed for the current task:

- `references/content.md` — Deciding what content belongs on a page by project archetype, sourcing real proof, and the 3-Question Cut Test.
- `references/inspiration.md` — Translating reference sites (e.g. Polar.sh, Linear, Stripe) into transferable structural DNA without losing identity or breaking craft.
- `references/anti-slop.md` — Concrete ban list of visual, structural, and copy AI-slop defaults and what to build instead.
- `references/states.md` — Interactive states, forms, tables, accessibility essentials, and motion craft.
- `references/critique.md` — Desktop/mobile screenshot critique rubric and existing-page redesign protocol.
- `references/mobile.md` — Native mobile craft overlay for SwiftUI, Flutter, and Jetpack Compose.
