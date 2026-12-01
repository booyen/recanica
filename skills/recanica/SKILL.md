---
name: recanica
description: Taste + Discipline UI skill combining creative divergence, visual craft, under-the-rack automated guards, and adversarial screenshot critique.
---

# Recanica v3 — Creativity + Guard

Recanica has two non-negotiable halves: **real creative art direction** (never predictable AI templates) and **hard under-the-rack guards** (never rubber-stamping slop). Both are mandatory.

## Craft Dials (1–10)
Override from `DESIGN.md` or prompt; defaults:
- `DESIGN_VARIANCE` (`6`): 1–3 symmetric grid · 4–7 purposeful asymmetry · 8–10 bold editorial
- `VISUAL_DENSITY` (`5`): 1–3 spacious editorial · 4–7 balanced product · 8–10 dense tool/console
- `MOTION_INTENSITY` (`4`): 1–3 hover/focus only · 4–7 crisp transitions (+ optional load/scroll motion) · 8–10 expressive choreography
- `WARMTH` (`5`): 1–3 crisp monochrome/instrument · 4–7 tactile neutrals + 1 accent · 8–10 warm editorial

## 1. Divergent Direction, Stack & Real Content (Before Code)
- **Check the repo first:** Inspect `package.json`, Tailwind v3/v4, global CSS, installed UI/icon libraries, and light/dark theme variables. Never import uninstalled packages or break existing theme toggles.
- Read `DESIGN.md` if present (keep any `DESIGN.md` **≤ 30 lines**).
- **Named reference sites** (e.g. Polar.sh, PayloadCMS): load `references/inspiration.md` and **open/inspect the live URL first** if browser/fetch tools exist — never guess from memory.
- **Default Multi-Mockup Rule:** For any new project or full redesign without `DESIGN.md`, load `references/craft.md` and propose **2–3 mockups using genuinely DIFFERENT Layout Topologies** (never 1 layout in 3 color costumes). Skip for small tweaks or when `DESIGN.md` exists.
- **Real Content:** Load `references/content.md` for new sites/pages. Mine real repo facts; cut any section without real proof.

## 2. Build With Positive Visual Craft (Kill AI Slop)
- **Reject the AI Default Skeleton:** NEVER ship `sticky navbar → H1 + gray subhead + [cmd | Copy] → <pre> box → 01/02/03 sections`.
- **Visual Substance & Media Stage (Kill "Styled README" Pages):** Never float plain text/code boxes on a flat empty background. Frame product UI inside atmospheric backdrop plates, cinematic lighting, overlapping multi-window compositions, or crisp custom SVG diagrams. Load `references/media.md` to use existing assets or **generate bespoke art-directed visuals** (when an image tool like `generate_image` is available).
- **Hard Bans (Always Active):** Zero `01`/`02`/`03` numbering on sections, nav, or cards; zero small eyebrow/version text stacked above `<h1>`/`<h2>` (let headlines stand alone); reserve monospace strictly for actual code/CLI commands (never nav links, eyebrows, or card labels); zero `Built for…`/`Engineered for…`/`zero bloat` clichés; zero `border-l-4` stripes; zero 3-identical-card rows; zero fake metrics/testimonials.
- **Components, Icons & Reuse:** Component Ladder: existing project part → installed UI library (never hand-roll `Select`, `Dialog`, `Popover`, `DropdownMenu`, `Tooltip`) → native HTML → custom part sharing the exact same tokens & geometry. Default to **Iconoir** when icons are needed (CTAs, cards, UI) unless the project already uses another icon library or the user requests one.
- **Outcome-First Copy & Alignment:** Explain the product so a **non-technical reader** immediately gets what it does (keep raw file paths/technical trivia inside interactive demos or specs). Keep one consistent content `max-width` edge across sections, left-align multi-line descriptions, and build diagrams with HTML nodes + SVG connectors so text never clips.
- **Complete States:** Populated, empty, loading, error, hover/active, disabled, `:focus-visible`, zero horizontal overflow at `1280px` & `375px`, `>= 44px` mobile targets, `prefers-reduced-motion`.

## 3. MANDATORY Under-the-Rack Guard (Run Before Showing User)
Run the bundled zero-dependency guard script on your generated files:
```bash
node <path-to-this-skill>/scripts/audit.mjs <target-dir>
```
**Do NOT present work until `audit.mjs` exits `0` (0 FAILs)** and every WARN (`text-box-only`, `mockup-sameness`, `vague-cta`, `missing-reduced-motion`) is fixed or explicitly justified.

## 4. Adversarial Screenshot Roast (Honesty Rule)
- Capture and inspect screenshots at **1280px** and **375px** (check zero 404s / console errors).
- **Senior Designer Roast (Mandatory):** Before showing the user, explicitly name **3 things that still look AI-generated, flat, or predictable** in your own screenshots — **fix them**, re-run `audit.mjs`, and re-screenshot.
- **Honesty Rule:** If no browser tool exists in your environment, state plainly that visual inspection was not performed. Never fake visual sign-off.

## On-Demand References
- `references/craft.md` — 6 Layout Topologies, positive CSS/SVG visual craft recipes, anti-LLM copy voice.
- `references/media.md` — 4-Tier Visual Media Ladder, bespoke `generate_image` backdrop plates, Stage + Frame composition.
- `references/content.md` — Content blueprints by project archetype + 3-Question Cut Test.
- `references/inspiration.md` — Live reference inspection & 6-layer DNA extraction.
- `references/components.md` — Component Ladder, UI libraries (shadcn/Radix/MUI), custom + library mix.
- `references/dashboard.md` — App shells, KPI strips, data tables, detail drawers, and dashboard states.
- `references/anti-slop.md` — Full visual, structural, and copy slop ban list.
- `references/states.md` — Interactive states, forms, tables, and optional safe load/scroll animations.
- `references/critique.md` — 7-point pixel rubric & existing-page redesign flow.
- `references/mobile.md` — Native mobile overlay (SwiftUI, Flutter, Jetpack Compose).
