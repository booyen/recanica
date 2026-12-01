---
name: recanica
description: Taste + Discipline UI skill combining domain-fit creative direction, signature craft moments, under-the-rack automated guards, and adversarial screenshot critique.
---

# Recanica v3 — Creativity + Guard

Recanica balances **two halves**: **strict quality guards** on universal defects (a11y, contrast, overflow, states, honesty, AI filler) and **flexible, domain-anchored creativity** (never forcing rigid templates across mismatched industries).

## Craft Dials (1–10)
Override from `DESIGN.md` or prompt; defaults:
- `DESIGN_VARIANCE` (`6`): 1–3 calm/institutional · 4–7 purposeful asymmetry · 8–10 bold editorial
- `VISUAL_DENSITY` (`5`): 1–3 spacious · 4–7 balanced product · 8–10 dense tool/console
- `MOTION_INTENSITY` (`4`): 1–3 hover/focus only · 4–7 crisp transitions (+ optional load/scroll motion) · 8–10 expressive choreography
- `WARMTH` (`5`): 1–3 crisp monochrome/technical · 4–7 tactile neutrals + 1 accent · 8–10 warm editorial

## 1. Domain Fit, Stack & Real Content (Before Code)
- **Domain & brand gravity FIRST:** Lock the industry/brand tier before choosing any layout (a regulated fintech/corporate SaaS feels institutional and trustworthy; a dev tool feels sharp; a studio feels editorial). When redesigning an existing live site, modernize craft while preserving brand authority — never turn a corporate company into an indie studio.
- **Check the repo first:** Inspect `package.json`, Tailwind v3/v4, global CSS, installed UI/icon libraries, and light/dark theme variables. Never import uninstalled packages or break existing theme toggles.
- Read `DESIGN.md` if present (keep any `DESIGN.md` **≤ 30 lines**).
- **Named reference sites:** Load `references/inspiration.md` and **inspect the live URL first** if tools exist — never guess from memory.
- **Default Multi-Mockup Rule:** For new projects or full redesigns without `DESIGN.md`, propose **2–3 distinct directions *within* the right domain** (use `references/craft.md` as an inspiration toolkit, not a rigid checklist). Skip for small edits or when `DESIGN.md` exists.
- **Real Content:** Load `references/content.md` for new sites/pages. Mine real facts; cut any section without real proof.

## 2. Positive Visual Craft & The "Surprise Me" Moment
- **One Signature "Surprise Me" Moment:** Beyond clean structure, every landing page or redesign needs **at least one unexpected, memorable, product-native craft moment** (a tactile live simulator, bespoke interactive micro-experience, bold sculptural composition, or refined motion detail) that makes a human stop and admire it.
- **Visual Substance & Media Stage:** Never float plain text/code boxes on an empty void. Frame product UI inside atmospheric backdrop plates, layered visuals, or interactive diagrams (HTML nodes + SVG connectors so text never clips). Load `references/media.md` for existing assets, bespoke `generate_image` plates, or procedural fallbacks.
- **Hard Bans (Always Active):** Zero `01`/`02`/`03` numbering on sections/nav/cards; zero small eyebrow/version text stacked above `<h1>`/`<h2>`; zero pill-tag soup inside cards or fake gray-pill partner "logos"; reserve monospace strictly for actual code/CLI commands; zero `Built for…`/`Engineered for…`/`zero bloat` clichés; zero `border-l-4` stripes; zero fake proof.
- **Components, Icons & Alignment:** Component Ladder: existing project part → installed UI library (never hand-roll `Select`, `Dialog`, `Popover`, `DropdownMenu`, `Tooltip`) → native HTML → custom part sharing the exact same tokens & geometry. Default to **Iconoir** for icons unless the project uses another library. Keep paired CTA buttons aligned in height/proportion, one consistent section `max-width` edge, and generous card breathing room.
- **Outcome-First Copy & Complete States:** Explain the product so a **non-technical reader** immediately gets what it does. Ship populated, empty, loading, error, hover/active, disabled, `:focus-visible`, zero overflow at `1280px` & `375px`, `>= 44px` mobile targets, and `prefers-reduced-motion`.

## 3. MANDATORY Under-the-Rack Guard (Run Before Showing User)
```bash
node <path-to-this-skill>/scripts/audit.mjs <target-dir>
```
**Do NOT present work until `audit.mjs` exits `0` (0 FAILs)** and every WARN is fixed or justified.

## 4. Adversarial Screenshot Roast (Honesty Rule)
- Capture and inspect screenshots at **1280px** and **375px** — **including open mobile menus/drawers** (catch CTA contrast overrides) and zero 404s/console errors.
- **Senior Designer Roast (Mandatory):** Explicitly name **3 things that still look AI-generated, cramped, or predictable** in your own screenshots — **fix them**, re-run `audit.mjs`, and re-screenshot.
- **Honesty Rule:** If no browser tool exists, state plainly that visual inspection was not performed.

## On-Demand References
- `references/craft.md` — Domain-fit craft toolkit, "Surprise Me" moments, typography fit, anti-LLM copy, section heuristics.
- `references/media.md` — 4-Tier Visual Media Ladder, bespoke `generate_image` plates, Stage + Frame composition.
- `references/content.md` — Content blueprints by project archetype + 3-Question Cut Test.
- `references/inspiration.md` — Live reference inspection & 6-layer DNA extraction.
- `references/components.md` — Component Ladder, UI libraries (shadcn/Radix/MUI), custom + library mix.
- `references/dashboard.md` — App shells, KPI strips, data tables, detail drawers, and dashboard states.
- `references/anti-slop.md` — Full visual, structural, and copy slop ban list.
- `references/states.md` — Interactive states, mobile drawer nav, forms, tables, optional safe load/scroll motion.
- `references/critique.md` — 7-point pixel rubric & existing-page redesign flow.
- `references/mobile.md` — Native mobile overlay (SwiftUI, Flutter, Jetpack Compose).
