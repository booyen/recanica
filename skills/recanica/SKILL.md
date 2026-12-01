---
name: recanica
description: Taste + Discipline UI skill for building or redesigning web and mobile interfaces with craft dials, real content, complete states, and screenshot critique.
---

# Recanica v3 — Taste + Discipline

Build interfaces that look intentional, say something real, work in every state, and pass visual inspection.

## Craft Dials (1–10)
Override from `DESIGN.md` or user prompt; otherwise use defaults:
- `DESIGN_VARIANCE` (`6`): 1–3 symmetric grid · 4–7 purposeful asymmetry · 8–10 bold editorial
- `VISUAL_DENSITY` (`5`): 1–3 spacious editorial · 4–7 balanced product · 8–10 dense tool/console
- `MOTION_INTENSITY` (`4`): 1–3 hover/focus only · 4–7 crisp transitions · 8–10 expressive choreography
- `WARMTH` (`5`): 1–3 crisp monochrome/instrument · 4–7 tactile neutrals + 1 accent · 8–10 warm editorial

## 1. Lock Direction & Content (Before Code)
- Read `DESIGN.md` if present and obey it. Keep any `DESIGN.md` you create/update **≤ 30 lines** (purpose, dials, palette/fonts, shared parts, left-out items) to save context tokens.
- If the user names a reference site (e.g. Polar.sh, Linear), load `references/inspiration.md`.
- For new projects or landing pages, load `references/content.md`. Mine real facts from the repo or ask ≤ 3 sharp questions. Cut any section that lacks real proof.
- State a 5-line brief before coding: purpose & reader, section order + primary action, dial values + palette/type, and what is intentionally omitted.

## 2. Build With Craft (Web-First)
- **Type:** Strong display-to-body scale contrast, intentional font pairing, tight display tracking (`-0.02em` to `-0.04em`), `55–72ch` prose measure, `tabular-nums` on numbers.
- **Layout:** Vary section structures to fit content (no stacked identical 3-card grids). Container owns gutters and shared alignment edges. Group by proximity before adding borders or shadows.
- **Surfaces & Color:** 3-tier surface hierarchy (canvas → elevated surface → hairline border) + **one** disciplined accent. Avoid pure `#000`/`#fff` glare unless intentional.
- **Components & Reuse:** Follow the Component Ladder: existing project part → installed UI library (never hand-roll `Select`, `Dialog`, `Popover`, `DropdownMenu`, `Tooltip`) → native HTML → custom part sharing the exact same tokens & control geometry. Extract once a pattern repeats twice.
- **Honest Copy:** Concrete nouns and verb CTAs. Zero hype words, fake logos, invented metrics, or fake testimonials. Mark missing human proof as `[NEED REAL: ...]`.

## 3. Complete Interactive States
- Handle **populated, empty, loading, error, hover/active, disabled, and `:focus-visible`** states.
- Semantic HTML: `<button>` for actions, real `<a href>` for navigation, `<label>` on every field.
- Zero horizontal page overflow at **1280px** and **375px**; `>= 44px` mobile touch targets; respect `prefers-reduced-motion`.

## 4. Screenshot-First Visual Critique (Honesty Rule)
- Capture and inspect actual screenshots at **1280px** and **375px** using any available browser tool (Playwright, headless Chrome, Chrome MCP, browser subagent).
- Fix visual, layout, contrast, monotony, or brief-fidelity defects and re-screenshot.
- **Honesty Rule:** If no browser/screenshot tool exists in your environment, say so plainly and ask the user to inspect. Never claim visual sign-off from code alone.

## On-Demand References (Token Budget: Load ONLY 1–2 Matching the Task)
Do NOT preload all files. Read a reference ONLY when its trigger applies:
- `references/content.md` — **Trigger:** new project, landing page, or deciding what sections/copy belong.
- `references/inspiration.md` — **Trigger:** user named a reference site or visual style to emulate.
- `references/components.md` — **Trigger:** using a UI library (shadcn, Radix, MUI), design systems, or mixing custom + library components.
- `references/anti-slop.md` — **Trigger:** marketing page, dashboard polish, or copy/aesthetic audit.
- `references/states.md` — **Trigger:** interactive forms, tables, modals, or complex motion.
- `references/critique.md` — **Trigger:** running visual critique or redesigning an existing page.
- `references/mobile.md` — **Trigger:** SwiftUI, Flutter, or Jetpack Compose.
