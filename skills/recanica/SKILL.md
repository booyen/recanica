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
- **Precedence Rule:** Explicit user requests & brand traits (e.g. gradients, bespoke textures, custom human touches) always override advisory visual defaults — execute them with high craft and AA contrast. Only accessibility, contrast, zero overflow, real states, honesty, and the spec-to-UI firewall are non-negotiable.
- **Domain & brand gravity FIRST:** Lock the industry/brand tier before choosing any layout (a regulated fintech/corporate SaaS feels institutional and trustworthy; a dev tool feels sharp; a studio feels editorial).
  - *Existing-brand modernization:* preserve brand authority while elevating craft.
  - *New brand, style & direction for an existing site:* inspect the live site **only** for real facts, pricing, and proof — deliberately leave its existing palette, layout motifs, and visual style behind.
- **Check the repo first:** Inspect `package.json`, Tailwind v3/v4, global CSS, installed UI/icon libraries, and light/dark theme variables. Never import uninstalled packages or break existing theme toggles.
- Read `DESIGN.md` if present (keep any `DESIGN.md` **≤ 30 lines**).
- **Named reference sites:** Load `references/inspiration.md`. Inspect the live URL first when tools exist (apply either *Style Reference* mode or *New Direction* facts-only mode — never clone an existing site when asked for a new brand).
- **Default Multi-Mockup & No-Sibling Rule:** For new projects or full redesigns without `DESIGN.md`, propose **2–3 distinct directions *within* the right domain** that genuinely diverge on **spatial architecture, hero placement, information architecture, and visual medium** — never light/dark twins sharing the same wireframe (calm, relaxed fonts like `Inter` or `DM Sans` are fine across directions). Skip for small edits or when `DESIGN.md` exists.
- **Pre-Code Art Direction Brief (Wireframe-Before-Paint):** Before choosing colors or code, lock: (1) **spatial placement & Information Architecture** (refuse default centered heroes or 50/50 left-right splits; solve UX cleanly without overdoing it), (2) **active whitespace & density contrast**, (3) 1–2 subtle brand cues, (4) 1 product-native interaction.
- **Real Content (Outside-In):** Load `references/content.md` for new sites/pages. Mine real facts, then translate them into **user pain → user value**; cut any section without real proof.

## 2. Positive Visual Craft, Human Touch & Playable Proof
- **Human POV & Playable Proof (No Hero-Box Crutch):** Beyond clean structure, every landing page or redesign needs a clear **human point of view** and **at least one product-native interactive moment** a visitor can touch in 3 seconds — never default to the same tabbed hero widget box on every page. Use `references/craft.md` for collective spatial placement ideas, active whitespace, calm typography, and bento rules.
- **Visual Substance & Media Stage:** Never float plain text/code boxes on an empty void. Frame product UI inside atmospheric backdrop plates, layered visuals, or interactive diagrams (HTML nodes + SVG connectors so text never clips). Load `references/media.md` for existing assets, bespoke `generate_image` plates, or procedural fallbacks.
- **Hard Bans (Always Active):** Zero `01`/`02`/`03` numbering on sections/nav/cards; zero small eyebrow/version text stacked above `<h1>`/`<h2>`; zero pill-tag soup inside cards or fake gray-pill partner "logos"; reserve monospace strictly for actual code/CLI commands; zero `Built for…`/`Engineered for…`/`zero bloat` clichés; zero `border-l-4` stripes; zero fake proof; **zero spec or repo leakage** (never render URS/SRS requirement IDs, doc references, wireframe notes, meta-instructions, dev state-preview bars, or internal `.md`/`.mjs`/config names in user-facing UI copy).
- **Components, Icons & Alignment:** Component Ladder: existing project part → installed UI library (never hand-roll `Select`, `Dialog`, `Popover`, `DropdownMenu`, `Tooltip`) → native HTML → custom part sharing the exact same tokens & geometry. Default to **Iconoir** for icons unless the project uses another library. Keep paired CTA buttons aligned in height/proportion, intentional grid alignment across offset tracks, pinned splits, or breakouts, and generous breathing room.
- **Outcome-First Copy & Complete States:** Every visible string must pass the **Shipped-Product Test** (a real non-technical user gets the value in 5 seconds, with zero internal jargon or spec notes). Ship populated, empty, loading, error, hover/active, disabled, `:focus-visible`, zero overflow at `1280px` & `375px`, `>= 44px` mobile targets, and `prefers-reduced-motion`.

## 3. MANDATORY Under-the-Rack Guard (Run Before Showing User)
```bash
node <path-to-this-skill>/scripts/audit.mjs <target-dir>
```
**Do NOT present work until `audit.mjs` exits `0` (0 FAILs)** and every WARN is fixed or justified.

## 4. Adversarial Screenshot Roast (Honesty Rule)
- Capture and inspect screenshots at **1280px** and **375px** — **including open mobile menus/drawers** (catch CTA contrast overrides) and zero 404s/console errors.
- **Senior Designer Roast & Self-Reflection (Mandatory):** Run the **Creative Director Self-Reflection** in `references/critique.md` (Value, Spec Firewall, Swap, Sibling/Rhythm, Bento Substance, Modernity, plus a `Distill` + `Bolder` pass). Explicitly name **3 real weaknesses** in your own screenshots — **fix them**, re-run `audit.mjs`, and re-screenshot.
- **Honesty Rule:** If no browser tool exists, state plainly that visual inspection was not performed.

## On-Demand References
- `references/craft.md` — Wireframe-Before-Paint, spatial placement, active whitespace, calm typography, anti-LLM copy.
- `references/media.md` — 4-Tier Visual Media Ladder, bespoke `generate_image` plates, Stage + Frame composition.
- `references/content.md` — Content blueprints by project archetype + 3-Question Cut Test.
- `references/inspiration.md` — Live reference inspection & 6-layer DNA extraction.
- `references/components.md` — Component Ladder, UI libraries (shadcn/Radix/MUI), custom + library mix.
- `references/dashboard.md` — Persona-driven workspace topologies, signal discipline, app craft, and mandatory states.
- `references/anti-slop.md` — Full visual, structural, and copy slop ban list.
- `references/states.md` — Interactive states, mobile drawer nav, forms, tables, optional safe load/scroll motion.
- `references/critique.md` — Creative Director roast & self-reflection + redesign flow.
- `references/mobile.md` — Native mobile overlay (SwiftUI, Flutter, Jetpack Compose).
