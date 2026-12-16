# Recanica v3

**Taste + Discipline for AI-built interfaces.** A single, zero-dependency, token-lean skill that pairs visual craft (tunable dials, content architecture, reference translation, anti-slop) with brief-first structure, complete interactive states, and honest screenshot-first visual self-critique.

No CLI. No MCP server. No config ceremony. No UI kit.

---

## Install

### Agent Skills CLI (Claude Code, Cursor, Codex, Antigravity, Windsurf)

```bash
npx skills add booyen/recanica
```

Add `-g` to install it once for every project on your computer, and `-y` to skip the questions.

### Staying up to date

From version 3.4.0, the skill checks once per conversation whether a newer version is published. If there is one, your agent tells you both version numbers and **asks before updating**. Nothing is downloaded without your yes. After an update, start a new chat. Offline, it carries on with the version you have.

Check by hand at any time:

```bash
node <path-to-recanica>/scripts/update-check.mjs
```

Copies installed before 3.4.0 cannot check: run the install command once more.

### Manual install

Copy [`skills/recanica`](skills/recanica) into your agent's skills directory (e.g. `.claude/skills/recanica`, `.cursor/skills/recanica`, or `~/.gemini/antigravity/skills/recanica`). Run self-tests anytime with `node --test skills/recanica/scripts/*.test.mjs`.

---

## How to get the best from it

**The skill follows your words.** In a project that already has a design, a vague request (“improve this page”) keeps the old look. Say how far it may go.

### 1. Say which of these you want

| You want | Say | What happens |
|---|---|---|
| A new site | “build” | Starts from your content and reader |
| More of the same | **Keep** | Matches the current design |
| The same design, better made | **Improve** | Fixes the weakest parts |
| Something new | **Fresh** | Keeps your facts and working code, replaces the look, content order and structure |

### 2. Tell it three things
- **Who the page is for**, one reader if you can. This changes the result more than any style word.
- **What they should do** next.
- **What must not change**: logo, brand colour, prices, legal text, login.

### 3. Pick from opening screens
Ask for three directions and choose before it builds the rest. It is the quickest way to avoid another version of the same idea.

## Starting a new project

You don't need to set any numbers. Give it the brief, and it works out the rest and tells you why.

| Tell it | Example | Why it matters |
|---|---|---|
| **Who it is for** (required) | “Condo managers in Klang Valley” | Changes the content, pictures and layout more than anything else |
| **What they should do** (required) | “Book a demo” | Decides the buttons and what each section leads to |
| **Real facts** | A website, brochure or price list | It won't invent numbers or reviews |
| **What must stay** | Logo, brand colour, legal text | Everything else is free |
| **How many directions** | “Three, each for a different reader” | Gives you real choices, not three of the same idea |
| **How finished** | `wireframe`, `midfi` or `hifi` | `hifi` is the default; use `wireframe` first on a big site to agree on pages before style |
| **A look you want** (optional) | “Image heavy”, “a portal”, “no illustration” | Leave it out if you want ideas; say it if you already know |

**Dials** (`DESIGN_VARIANCE`, `VISUAL_DENSITY`, `MOTION_INTENSITY`, `WARMTH`): leave them out. It sets them from your brief. Use one only when it gets one wrong, for example `VISUAL_DENSITY 8` when a portal feels too empty.

If you leave out who it's for or what they should do, the skill shows you this starter in chat to fill in:

```text
Use recanica on a new homepage for [company]. It's for [reader], who should [action]. Facts: [link or paste]. Keep [logo, colour]. Show me three opening screens, each for a different reader, then build the one I pick.
```

## Copy-paste prompts

**Start fresh in an existing project**

```text
Use recanica in Fresh mode on our homepage. Save the old look first. Keep our facts, routes, forms and logo; nothing else has to stay. Show me three opening screens, each for a different reader, then run fresh-check to prove they differ from the old site and from each other. Build in a new folder and don't delete anything.
```

**Join a project halfway, and keep its design**

```text
Use recanica in Keep mode. Read DESIGN.md and two existing pages, tell me the rules you found, then add a pricing page that matches.
```

**Improve what is there**

```text
Use recanica in Improve mode. Screenshot our dashboard on desktop and phone, name its three weakest things, and fix the cause of each.
```

**Build something new**

```text
Use recanica to build a site for a family bakery in Penang. It's for people ordering a birthday cake on their phone. Work out the content first.
```

## “It looks the same as before”

1. **Get the latest version.** Run the install command again in that project, then start a new chat. An old chat keeps the old skill.
2. **Check it is being used.** Start with “Use recanica” and ask “which Recanica mode are you in?” It should answer Keep, Improve or Fresh.
3. **Say Fresh, and name a reader.** “Make it modern” gives the AI's usual answer.
4. **Move the old design notes aside.** Look rules in `DESIGN.md`, `CLAUDE.md`, `AGENTS.md` or `.cursorrules` will pull it back. Say which no longer apply.
5. **Measure it:**

```bash
node <path-to-recanica>/scripts/fresh-check.mjs src --save old-look.json
```

Then, after the redesign:

```bash
node <path-to-recanica>/scripts/fresh-check.mjs old-look.json src-new
```

It compares fonts, colours, headings, the opening picture and section order, and warns when the new design is too close. It is a hint, not a judge of taste. Two good designs can still come from the same AI habits, so your eye decides.

---

## Token-Lean Architecture

`SKILL.md` stays under 100 lines and loads **at most 1–2** on-demand references per task, keeping your agent's context window fast and clean:

```text
skills/recanica/
├── SKILL.md                      # Core Creativity + Guard loop, 4 craft dials, ≤30-line DESIGN.md cap
├── scripts/
│   ├── audit.mjs                 # Zero-dep guard (slop, a11y/unlabeled inputs, focus, punctuation, --json)
│   ├── habit-check.mjs           # warns on common AI defaults (see references/slop.md)
│   ├── fact-check.mjs            # warns on prices, phones, dates, counts no fact sheet contains
│   ├── brand-check.mjs           # with BRAND.md: warns if a supplied logo or fixed font is unused
│   ├── marketing-check.mjs       # warns on SEO basics and untracked primary actions
│   ├── design-check.mjs          # DESIGN.md validator & --init scaffold (≤30 lines, dials 1–10)
│   ├── mockup-frame.mjs          # Canonical Next.js-style floating preview frame (Desktop/375px Mobile)
│   ├── mockup-export.mjs         # Preview server + PDF/PNG saving via installed Chrome (--serve)
│   ├── media-check.mjs           # Cut-off art and untidy card text at 375–2560px
│   ├── fresh-check.mjs           # Is the new design really different from the old one?
│   ├── reason-check.mjs          # Things on the page with no reason to be there
│   ├── flow-check.mjs            # Sections kept from lo-fi to hi-fi, CTA labels and links
│   ├── update-check.mjs          # Is a newer version published? (asks before updating)
│   ├── qc.mjs                    # THE QC run: intake + source checks + rendered gate, one evidence file, layers × severities, --verify (defects AND quality)
│   ├── fixtures/                 # one small page per bug we have met, with expected rules; fixtures.test.mjs runs them through qc.mjs
│   ├── qc-rules.mjs              # every rule's layer and severity, one list
│   ├── visual-gate.mjs           # REQUIRED render gate: 375/1280 screenshots, contrast, header, logo, images; qc-evidence.json, section crops + rubric, quality fails; --verify, --localize
│   └── *.test.mjs                # Zero-dep node --test suite for scripts
└── references/
    ├── apps.md                   # Persona/80%-loop workspaces, signal discipline & mobile UI ergonomics
    ├── content.md                # Outside-in content blueprints, Spec-to-UI Firewall & copy bans
    ├── craft.md                  # Placement, balance, colour and type chosen from facts, media
    ├── critique.md               # Desktop (1280px) & mobile (375px) roast, visual hygiene, Honesty Rule & learning from feedback
    ├── existing.md               # Joining a project midway: keep, improve or start fresh
    ├── illustration.md           # Photo vs. illustration decision, one visual family, responsive edges
    ├── inspiration.md            # Live reference inspection & Mode A/B anti-cloning DNA extraction
    ├── systems.md                # Component Ladder (Radix/shadcn), shared tokens, 5 states & motion
    └── wireframing.md            # Low-fi / mid-fi / hi-fi prototype levels & handoff checklist
```

---

## Tuning the Dials

You rarely need these: the skill sets them from your brief. Override any dial (`1–10`) in your prompt or your project's optional `DESIGN.md` (capped at ≤ 30 lines):

- `DESIGN_VARIANCE` — one steady layout (`1`) to one that changes often (`10`)
- `VISUAL_DENSITY` — little on screen (`1`) to a lot (`10`)
- `MOTION_INTENSITY` — almost still (`1`) to movement carries the message (`10`)
- `WARMTH` — formal (`1`) to friendly (`10`)

They say *how much*, never which look. Left out, the skill sets them from your brief.

---

## Branches & Archive

- `main` — Recanica v3 (pure skill-first repo)
- `website` — Static-friendly single promotional landing page, built with Recanica v3
- `archive/v2` (tag `v2-archive`) — Archived v2 CLI, MCP server, and multi-page docs
- [`booyen/recanica-kit`](https://github.com/booyen/recanica-kit) — Archived 1.x component kit

MIT License.
