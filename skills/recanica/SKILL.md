---
name: recanica
description: Taste + Discipline UI skill combining domain-fit creative direction, optical typography, under-the-rack automated guards, and adversarial screenshot critique.
---

# Recanica v3 — Creativity + Guard

Recanica balances **strict quality guards** on universal defects (a11y, contrast, overflow, states, honesty, AI filler) with **flexible, domain-anchored creativity** (never stamping rigid layouts across mismatched industries).

## Craft Dials (1–10)
Override from `DESIGN.md` or prompt; defaults:
- `DESIGN_VARIANCE` (`6`): 1–3 calm/institutional · 4–7 purposeful asymmetry · 8–10 bold editorial
- `VISUAL_DENSITY` (`5`): 1–3 spacious · 4–7 balanced product · 8–10 dense tool/console
- `MOTION_INTENSITY` (`4`): 1–3 hover/focus only · 4–7 crisp transitions · 8–10 expressive choreography
- `WARMTH` (`5`): 1–3 crisp monochrome/technical · 4–7 tactile neutrals + 1 accent · 8–10 warm editorial

## 1. Domain Fit, Stack & Real Content (Before Code)
- **Precedence Rule:** Explicit user requests & brand traits always override advisory visual defaults — execute them with craft and AA contrast. Accessibility, contrast, zero overflow, complete states, honesty, and the spec-to-UI firewall never yield.
- **Domain & brand gravity FIRST:** Lock the industry/brand tier before layout choices. For new directions on existing sites, inspect live facts **only** — leave the old palette and motifs behind (`references/inspiration.md`).
- **Check the repo first:** Inspect `package.json`, Tailwind v3/v4, global CSS, installed UI/icon libraries (`Iconoir` default), and light/dark theme tokens. Keep any `DESIGN.md` **≤ 30 lines** (scaffold/verify via `scripts/design-check.mjs`).
- **No-Sibling Multi-Mockups & Wireframe-Before-Paint:** Propose **2–3 distinct directions within the domain** diverging on spatial placement, Information Architecture, and medium (never centered/50-50 clones or light/dark twins). Lock spatial IA, active whitespace, optical typography (`Inter`/`DM Sans` welcome), 1–2 subtle brand cues, and 1 playable proof moment before styling.
- **Real Content (Outside-In):** Load `references/content.md`. Translate facts into **user pain → user value**; cut unproven sections.

## 2. Visual Craft, Optical Typography & Engineering Systems
- **Optical Typesetting & Media Craft:** Apply weight polarity (`300–500` light/medium displays or `600` bold on dark), tight `-0.03em` display tracking, `48–68ch` prose measure, `tabular-nums`, true quotes/dashes/minus (`—`, `–`, `−`), and Stage + Frame media plates (`references/craft.md`).
- **Apps & Workspaces:** Derive app chrome from the operator's 80% loop and bottom-thumb mobile ergonomics (`references/apps.md`) instead of boilerplate `Sidebar + 4 KPI + Table` clones.
- **Hard Bans:** Zero `01`/`02` numbering; zero eyebrows stacked above `<h1>`/`<h2>`; zero pill-tag soup or fake partner logos; monospace only for code/telemetry; zero `Built for…`/`zero bloat` clichés; zero `border-l-4` stripes; **zero spec or repo leakage** (URS/SRS IDs, `.md`/`.mjs` filenames, wireframe notes, or dev state-bars in UI copy).
- **Component & State Contract:** Follow `references/systems.md` — reuse existing parts or installed libraries (`Radix`/`shadcn`/`MUI` — never hand-roll `Dialog`/`Select`/`Tabs`/`Switch`), ship all 5 states (populated, empty, loading, error + retry, action feedback), `:focus-visible`, zero overflow at `1280px` & `375px`, `>= 44px` tap targets, and `prefers-reduced-motion`.

## 3. MANDATORY Under-the-Rack Guard (Run Before Showing User)
```bash
node <path-to-this-skill>/scripts/audit.mjs <target-dir>
node <path-to-this-skill>/scripts/design-check.mjs DESIGN.md   # when DESIGN.md exists
```
**Do NOT present work until `audit.mjs` exits `0` (0 FAILs)** and every WARN is resolved or justified.

## 4. Adversarial Screenshot Roast (Honesty Rule)
- Inspect real screenshots at **1280px** and **375px** (or run optional `scripts/visual-gate.mjs <url>` when Playwright is installed) — **including open mobile drawers** across Light/Dark themes and zero console/404 errors.
- Run the 10-point **Creative Director Roast** (`references/critique.md`), fix the **top 3 real weaknesses**, re-run `audit.mjs`, and re-screenshot. If no browser tool exists, state plainly that visual inspection was not performed.

## On-Demand References
- `references/craft.md` — Creative idea pools, optical typesetting, bento rules, and 4-Tier media Stage + Frame.
- `references/content.md` — Outside-in copy, Spec-to-UI Firewall, archetype blueprints, 3-Question Cut Test, copy bans.
- `references/inspiration.md` — Mode A (*Style Reference*) vs. Mode B (*New Direction*) site inspection & DNA extraction.
- `references/systems.md` — Component Ladder, shared tokens, all 5 interactive states, forms, mobile drawer nav, safe motion.
- `references/apps.md` — Persona/80%-loop workspace topologies, signal discipline, and native/responsive mobile ergonomics.
- `references/critique.md` — 10-point Creative Director Roast, visual hygiene guard, pixel checks, and redesign flow.
