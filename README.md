# Recanica v3

**Taste + Discipline for AI-built interfaces.** A single, zero-dependency, token-lean skill that pairs opinionated visual craft (tunable dials, content architecture, reference translation, anti-slop) with brief-first structure, complete interactive states, and honest screenshot-first visual self-critique.

No CLI. No MCP server. No config ceremony. No UI kit.

---

## Install

### Agent Skills CLI (Claude Code, Cursor, Codex, Antigravity, Windsurf)

```bash
npx skills add booyen/recanica
```

### Manual install

Copy [`skills/recanica`](skills/recanica) into your agent's skills directory (e.g. `.claude/skills/recanica`, `.cursor/skills/recanica`, or `~/.gemini/antigravity/skills/recanica`).

---

## Example Prompts

Copy-paste these directly into your agent after installing:

```text
Use recanica to build a landing page for this repo. Decide what real content belongs from the codebase and skip generic SaaS fluff.
```

```text
Use recanica to design our billing dashboard. Inspired by Polar.sh, WARMTH 2, VISUAL_DENSITY 6. Include empty, loading, and error states.
```

```text
Use recanica to audit and redesign our homepage. Screenshot 1280px and 375px first, propose Keep / Change / Cut, then rebuild.
```

---

## Token-Lean Architecture

`SKILL.md` stays ~1,000 tokens and loads **at most 1–2** on-demand references per task, keeping your agent's context window fast and clean:

```text
skills/recanica/
├── SKILL.md                      # Core Creativity + Guard loop, 4 craft dials, ≤30-line DESIGN.md cap
├── scripts/
│   └── audit.mjs                 # Zero-dep under-the-rack guard (slop, a11y, focus, sameness)
└── references/
    ├── craft.md                  # 6 Layout Topologies, positive visual craft recipes, anti-LLM copy
    ├── media.md                  # 4-Tier Visual Media Ladder, bespoke backdrop plates, Stage + Frame
    ├── content.md                # Decide real content by project archetype + 3-Question Cut Test
    ├── inspiration.md            # Live reference inspection & 6-layer DNA extraction
    ├── components.md             # Component Ladder, UI libraries (shadcn/Radix/MUI), custom + library mix
    ├── dashboard.md              # App shells, KPI strips, data tables, detail drawers, dashboard states
    ├── anti-slop.md              # Concrete visual, structural, and copy ban list + fixes
    ├── states.md                 # Empty, loading, error, focus, responsive, optional load/scroll motion
    ├── critique.md               # Desktop (1280px) & mobile (375px) screenshot rubric + Honesty Rule
    └── mobile.md                 # Native mobile overlay (SwiftUI, Flutter, Jetpack Compose)
```

---

## Tuning the Dials

Override any dial (`1–10`) in your prompt or your project's optional `DESIGN.md` (capped at ≤ 30 lines):

- `DESIGN_VARIANCE` (default `6`) — symmetric grid (`1–3`) · purposeful asymmetry (`4–7`) · bold editorial (`8–10`)
- `VISUAL_DENSITY` (default `5`) — spacious editorial (`1–3`) · balanced product (`4–7`) · dense console (`8–10`)
- `MOTION_INTENSITY` (default `4`) — hover/focus only (`1–3`) · crisp choreography (`4–7`) · expressive motion (`8–10`)
- `WARMTH` (default `5`) — crisp monochrome (`1–3`) · tactile neutrals (`4–7`) · warm editorial (`8–10`)

---

## Branches & Archive

- `main` — Recanica v3 (pure skill-first repo)
- `website` — Static-friendly single promotional landing page, built with Recanica v3
- `archive/v2` (tag `v2-archive`) — Archived v2 CLI, MCP server, and multi-page docs
- [`booyen/recanica-kit`](https://github.com/booyen/recanica-kit) — Archived 1.x component kit

MIT License.
