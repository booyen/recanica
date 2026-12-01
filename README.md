# Recanica v3

**Taste + Discipline for AI-built interfaces.** A single, zero-dependency skill that pairs opinionated visual craft (tunable dials, content architecture, reference translation, anti-slop) with brief-first structure, complete interactive states, and honest screenshot-first visual self-critique.

No CLI. No MCP server. No config ceremony. No UI kit.

---

## Install

### Agent Skills CLI (Claude Code, Cursor, Codex, Antigravity, Windsurf)

```bash
npx skills add booyen/recanica
```

### Manual install

Copy [`skills/recanica`](skills/recanica) into your agent's skills directory (for example `.claude/skills/recanica`, `.cursor/skills/recanica`, or `~/.gemini/antigravity/skills/recanica`).

---

## What is inside

```text
skills/recanica/
├── SKILL.md                      # Core 4-step Taste + Discipline operating loop
└── references/
    ├── content.md                # Decide real content by project archetype + 3-Question Cut Test
    ├── inspiration.md            # Translate reference sites (e.g. Polar.sh) into structural DNA without cloning
    ├── anti-slop.md              # Concrete visual, structural, and copy ban list + replacements
    ├── states.md                 # Empty, loading, error, focus, responsive, and motion craft
    ├── critique.md               # Desktop (1280px) & mobile (375px) screenshot critique + Honesty Rule
    └── mobile.md                 # Native mobile overlay (SwiftUI, Flutter, Jetpack Compose)
```

---

## How it works

1. **Lock direction & real content first** — Read `DESIGN.md` if present, or state a concise 6-line brief with 4 tunable craft dials (`DESIGN_VARIANCE`, `VISUAL_DENSITY`, `MOTION_INTENSITY`, `WARMTH`) and real content derived from the project, not a generic SaaS template.
2. **Build with craft** — Strong typographic hierarchy, varied section composition, calm 3-tier surfaces, one disciplined accent, real copy, and project-owned reuse.
3. **Ship every state** — Populated, empty, loading, error, hover/active, keyboard focus, and zero-overflow responsive layouts at `1280px` and `375px`.
4. **Critique the rendered pixels** — Capture and inspect actual screenshots at `1280px` and `375px`. If no browser tool is available, say so honestly instead of faking visual sign-off.

---

## Tuning the dials

Override any dial (`1–10`) in your prompt or your project's optional `DESIGN.md`:

- `DESIGN_VARIANCE` (default `6`) — grid-calm (`1–3`) to purposeful asymmetry (`4–7`) to bold editorial (`8–10`)
- `VISUAL_DENSITY` (default `5`) — spacious editorial (`1–3`) to balanced product (`4–7`) to dense console (`8–10`)
- `MOTION_INTENSITY` (default `4`) — subtle state feedback (`1–3`) to crisp choreography (`4–7`) to expressive motion (`8–10`)
- `WARMTH` (default `5`) — crisp technical monochrome (`1–3`) to tactile neutrals (`4–7`) to warm editorial (`8–10`)

---

## Versions & branches

- `main` — Recanica v3 (pure skill-first repo)
- `website` — Static-friendly single promotional landing page, built with Recanica v3
- `archive/v2` (tag `v2-archive`) — Archived v2 CLI, MCP server, and multi-page docs
- [`booyen/recanica-kit`](https://github.com/booyen/recanica-kit) — Archived 1.x component kit

MIT License.
