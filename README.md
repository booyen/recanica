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

Copy [`skills/recanica`](skills/recanica) into your agent's skills directory (e.g. `.claude/skills/recanica`, `.cursor/skills/recanica`, or `~/.gemini/antigravity/skills/recanica`). Run self-tests anytime with `node --test skills/recanica/scripts/*.test.mjs`.

---

## Example Prompts

Copy-paste these directly into your agent after installing:

```text
Use recanica to build a landing page for this repo. Decide what real content belongs from the codebase and skip generic SaaS fluff.
```

```text
Use recanica to design our fleet dispatch console. VISUAL_DENSITY 6, WARMTH 5. Include empty, loading, error, and mobile drawer states.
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
│   ├── audit.mjs                 # Zero-dep guard (slop, a11y/unlabeled inputs, focus, punctuation, --json)
│   ├── design-check.mjs          # DESIGN.md validator & --init scaffold (≤30 lines, dials 1–10)
│   ├── mockup-frame.mjs          # Canonical Next.js-style floating preview frame (Desktop/375px Mobile)
│   ├── mockup-export.mjs         # Preview server + PDF/PNG saving via installed Chrome (--serve)
│   ├── media-check.mjs           # Cut-off art, untidy card text, plain hi-fi sections at 375–2560px
│   ├── reason-check.mjs          # Things on the page with no reason to be there
│   ├── flow-check.mjs            # Sections kept from lo-fi to hi-fi, CTA labels and links
│   ├── visual-gate.mjs           # Optional zero-dep Playwright helper (1280/375, overflow, geometry, drawer AA)
│   └── *.test.mjs                # Zero-dep node --test suite for scripts
└── references/
    ├── apps.md                   # Persona/80%-loop workspaces, signal discipline & mobile UI ergonomics
    ├── content.md                # Outside-in content blueprints, Spec-to-UI Firewall & copy bans
    ├── craft.md                  # Spatial idea pools, optical typesetting, bento craft & 4-tier media
    ├── critique.md               # Desktop (1280px) & mobile (375px) roast, visual hygiene, Honesty Rule & learning from feedback
    ├── illustration.md           # Photo vs. illustration decision, one visual family, responsive edges
    ├── inspiration.md            # Live reference inspection & Mode A/B anti-cloning DNA extraction
    ├── systems.md                # Component Ladder (Radix/shadcn), shared tokens, 5 states & motion
    └── wireframing.md            # Low-fi / mid-fi / hi-fi prototype levels & handoff checklist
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
