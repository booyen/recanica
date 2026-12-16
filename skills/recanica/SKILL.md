---
name: recanica
description: Taste + Discipline UI skill combining domain-fit creative direction, optical typography, under-the-rack automated guards, and adversarial screenshot critique.
metadata:
  version: 3.19.0
---

# Recanica v3 — Creativity + Guard

Recanica balances **strict quality guards** on universal defects (a11y, contrast, overflow, states, honesty, AI filler) with **flexible, domain-anchored creativity** (never stamping rigid layouts across mismatched industries).

## 0. Up to Date?
Once per conversation, before other work: `node <path-to-this-skill>/scripts/update-check.mjs`. If it prints `UPDATE`, tell the user both version numbers and **ask**. Run the command it prints only after a clear yes, then tell them to start a new chat (this one keeps the old skill). No answer, a no, or offline: carry on with this version.

**Infer the audience yourself, before any design.** Do not ask the user who the page is for: work it out from the brief, the site's copy, the offer, prices, location and language (`references/audience.md`). Post an `Audience / Decision / Questions / Evidence` block in chat, write it at the top of `DESIGN.md`, and go on; the user corrects it if wrong. Every concept, section and device must trace to those ranked questions, and `design-check.mjs` FAILs a `DESIGN.md` without them. Ask only if the evidence points two ways and the choice changes the page. Only if there is almost nothing to infer from (no brief, no site, no offer), ask for the offer and the action in one line.

## Fixed, Guided, Free
Every rule here is one of three kinds. Know which before applying it:
- **Fixed** (scripts `FAIL`): provable defects. Accessibility, contrast, overflow, text flush against a band edge, broken links or images, cut-off art, missing states, invented facts, lost sections. Waived only where the script itself allows it.
- **Guided** (scripts `WARN`; any number or range in a reference): a good starting point. Break it when the product is better for it, say why, and mark it (`data-allow="rule"` or `recanica-allow`).
- **Free** (no check, ever): layout, palette, type, illustration subject and style, interaction idea. Examples in references show *how to decide*, never *what to draw*.

Adding a rule? If a person could reasonably disagree on taste, it is not Fixed.

## Craft Dials (1–10)
Set each from the brief or `DESIGN.md`, with the fact that decided it. They say *how much*, never which look:
- `DESIGN_VARIANCE`: 1 one steady layout · 10 changes often
- `VISUAL_DENSITY`: 1 little on screen · 10 a lot
- `MOTION_INTENSITY`: 1 none but feedback · 10 movement carries the message
- `WARMTH`: 1 formal · 10 friendly
- `FIDELITY` (`hifi`): `wireframe` monochrome sitemap, flows & section jobs · `midfi` grayscale real copy & states · `hifi` full visual craft in the final palette, which may be monochrome (`references/wireframing.md`)

## 1. Domain Fit, Stack & Real Content (Before Code)
- **Precedence Rule:** Explicit user requests & brand traits always override advisory visual defaults — execute them with craft and AA contrast. Accessibility, contrast, zero overflow, complete states, honesty, and the spec-to-UI firewall never yield.
- **Audience before everything:** `references/audience.md` runs first. Concepts differ in look, never in skipping the reader’s questions.
- **Domain & brand gravity FIRST:** Lock the industry/brand tier before layout choices. For new directions on existing sites, inspect live facts **only** — leave the old palette and motifs behind (`references/inspiration.md`).
- **Say your visual lead and why:** whichever lead you pick (photo, illustration, mixed, interface, type), state it with the fact that decided it and show it to the user with the look proposal. Never drop photos silently, and use free open-licence photos by default, generated ones only if asked, never ruling photos out for lack of any (`references/art-direction.md` §0).
- **Direction before taste:** A direction the user names (“image heavy”, “portal”, “no illustration”) replaces your own. Otherwise pick the **page kind** (focused, portal, story, tool: `content.md` §4) and the **visual lead** (photo, illustration, mixed, interface, type: `illustration.md` §1) from facts in the brief. No option is the default, and a clever idea is not a fact. A company or institution homepage serves all its audiences at once (investors, press, careers, partners, the public); never trim it to one reader. Two or more directions of such a page differ in **art direction and emphasis** (type, colour, shape, layout, how much photography, what leads), each still a complete homepage. Directions for genuinely different products or readers may differ by reader (`references/existing.md` §4).
- **A structure of its own, before the look:** The visitor’s questions decide what goes in; `references/content.md` §4 turns them into a **structure identifier** (`KEY → MOVE → END`) that fits this organisation. Never go from questions straight to stacked sections.
- **Identify the site first:** before research or styling, decide what type of site this is (corporate, editorial, product, shop, portfolio, campaign, portal, tool…), its 3–5 main themes and its visitors, confirm in one line with the user, and write an `Identity:` block in `DESIGN.md` (`references/identity.md`); ask for the motion option (none, subtle, expressive) in the same message. Reveal effects are a starting default by site type (corporate: none), not a limit; use CSS and `IntersectionObserver`, no library unless expressive (`references/systems.md` §5). The type sets the conventions; explore style inside it.
- **Reference board, scaled to the job:** for a new site or several directions, collect about 8 real sites across sectors and countries, wireframe each, and tell the user; a small page needs 2–3, a tweak none. Each mockup names its own reference pair, and review tools stay neutral (`references/reference-board.md`). Shrinking or skipping is fine with a one-line reason.
- **Study the field, then write an art direction:** before the look proposal, look at 3–5 real current sites for this reader and job, name the field’s default, and decide axis by axis where to follow it and where to depart, with the reader’s gain (`references/art-direction.md`). There are no preset styles; the direction is derived fresh from the study. **Before researching or opening a browser, tell the user what you will look at and why, and ask.** No browser, or a no? Say the direction is unstudied.
- **A new look for every project:** Before styling, write a five-line look proposal: **(1)** what this visitor is trying to decide, **(2)** what gets in their way today, **(3)** what this business's world is physically made of (if nothing, say so: plain grounds and type are a full answer, and invented material such as glow, orbs or gradients needs a fact like any other choice), **(4)** three possible looks that differ in visual lead **and** in art direction (which axes depart from the field), **(5)** the one chosen and why the other two lost. Work only from the brief, the real content and the subject. **Never open, reuse or react against earlier projects' mockups**; if the result would suit another client unchanged, start again at 3. Show the proposal with the design.
- **Your own earlier rounds are an old look too:** after “start fresh”, “something different”, “no bias” or “it looks the same”, treat the previous round as the old site in **Fresh** mode. Save it with `fresh-check.mjs --save`, start from an empty stylesheet, and do not open the old files.
- **Default `LOGO` Rule:** Render plain typographic **`LOGO`** text in mockups unless the user explicitly provides or names a logo — **never copy or recreate a referring website’s logo**.
- **Check past corrections:** Read any `Learned` lines in this project’s `DESIGN.md`. They name problems to avoid, never a look to repeat. Today’s request wins over them.
- **Joining an existing project? Choose Keep, Improve or Fresh first** (`references/existing.md`). In **Fresh**, old fonts, colours, component styling and section order are what to leave behind, and `scripts/fresh-check.mjs` must not say `too-close`. This overrides every “reuse” rule except for behaviour.
- **Check the repo first:** Inspect `package.json`, Tailwind v3/v4, global CSS, installed UI/icon libraries, and light/dark theme tokens. Keep any `DESIGN.md` **≤ 30 lines** (scaffold/verify via `scripts/design-check.mjs`).
- **No-Sibling Multi-Mockups & Canonical Frame:** Propose **2–3+ distinct directions within the domain**, each a complete page that differs in art direction and emphasis (by reader only when the readers truly differ, `references/existing.md` §4), never one page in two colours. Wrap multi-mockup folders with `node <path-to-this-skill>/scripts/mockup-frame.mjs <dir>` for a consistent, low-distraction floating switcher (Desktop & `375px` Mobile icons) — **one menu for the whole project**: site, dashboard, app and experiments all go in that folder or a subfolder, never a second preview or port, and preview it with `scripts/mockup-export.mjs <dir> --serve` so its PDF/PNG saving works.
- **Brand assets only:** if the project supplies a logo, a fixed palette or named fonts, use them (note them in `BRAND.md`). They may also inspire motifs and shapes. Everything else about the brand is free; these are mockups (`references/brand.md`).
- **Hierarchy:** state a `Scale:` line (3–6 sizes, 2–3 weights, steps of 1.25× or more), let the heading lead, one focal point and one primary action per screen, cards with a key fact that stands out (`references/hierarchy.md`). `visual-gate.mjs` fails a flat or scattered scale.
- **Facts, headline and conversion:** write a `FACTS.md` (given / site / missing, never invented), set one `Goal`, and make the headline answer the reader’s first question in their words (`references/marketing.md`). Scale or skip with a one-line reason.
- **Real Content (Outside-In):** Load `references/content.md`. Translate facts into **user pain → user value**; cut unproven sections. **Everything on screen needs a reason** (§6). Plan sections and CTAs from the visitor’s questions **before** layout (§4–5).

## 2. Visual Craft, Optical Typography & Engineering Systems
- **Optical Typesetting, Breathing Room & Rail Alignment:** Choose fonts and weights from the brand and reader, then apply `<= 3`-line hero `<h1>` fit on desktop, `2.5×–4×` macro/micro spacing, `48–68ch` inner prose measure (never narrow a centered `.container`), size-agnostic shared rail & side-by-side axis alignment (`references/craft.md`), `tabular-nums`, true quotes/dashes/minus (`—`, `–`, `−`).
- **Images & Illustration:** Before adding any picture, load `references/illustration.md`: decide lead → job → medium → subject → style → fit, keep one visual family across the site, and choose how every edge ends (bleed, contained, fade or framed).
- **Apps & Workspaces:** Derive app chrome from the operator's 80% loop and bottom-thumb mobile ergonomics (`references/apps.md`) not from a template.
- **Hard Bans:** Zero `01`/`02` numbering; zero eyebrows stacked above `<h1>`/`<h2>`; zero pill-tag soup or fake partner logos; monospace only for code/telemetry; zero `Built for…`/`zero bloat` clichés; **zero spec or repo leakage** (URS/SRS IDs, `.md`/`.mjs` filenames, wireframe notes, or dev state-bars in UI copy; section-job notes are allowed only at `FIDELITY: wireframe`).
- **Component & State Contract:** Follow `references/systems.md` — reuse existing parts or installed libraries (`Radix`/`shadcn`/`MUI` — never hand-roll `Dialog`/`Select`/`Tabs`/`Switch`), ship all 5 states (populated, empty, loading, error + retry, action feedback), `:focus-visible`, zero overflow at `1280px` & `375px`, `>= 44px` tap targets, and `prefers-reduced-motion`.

## 3. MANDATORY QC (Run Before Showing User)
```bash
node <path-to-this-skill>/scripts/qc.mjs <target-dir>            # the one QC run: intake, source checks, rendered gate; writes <dir>/qc/qc-evidence.json
node <path-to-this-skill>/scripts/qc.mjs <target-dir> --verify   # must PASS before you present
```
`qc.mjs` runs `design-check` (audience, goal, facts, scale), `audit`, `media-check`, `flow-check`, `fact-check`, `marketing-check`, `brand-check` and `visual-gate` (375 and 1280 screenshots, measurements, stacked defaults, section crops) in that order, then gives each finding a **layer** (defects, access, hierarchy, content, originality, brand) and a **severity** (blocker, major, minor). Options: `--before <old-look.json>` compares with an earlier look (Fresh mode, several directions; `fresh-check.mjs --fixed …` for what the user set), `--localize` saves linked images locally. Other scripts (`reason-check.mjs --list`, `seam-shots.mjs`, `habit-check.mjs`) can still be run alone.

**Do not present until `qc.mjs --verify` prints `DEFECTS PASS` and `QUALITY PASS`.** Blockers are fixed (or waived in the page with a written reason). Majors are fixed or acknowledged with a written reason. "No browser" is `qc-not-run`, a blocker: fix it or get the user's explicit OK to waive (`--waive`). Passing the measurements means *no defects found*, never *good design*: section 4 is the quality half.

## 4. Quality Review (Required, with Evidence)
- Open **every screenshot** in `<target>/qc/` (fold and full page at 375 and 1280, the open phone menu, every section crop). Judge crops, faces cut off, heroes that feel empty, the seams between sections (`scripts/seam-shots.mjs`).
- **Score every section** (`references/qc.md`): add `rubric` entries `{section, answers, hierarchy, fresh, fit, cite, note}`, each 0–2 against the written anchors in the evidence (`rubricGuide`), `cite` naming the screenshot or measurement. Then score the three weakest again, blind, into `rubric2`. A weak section (any 0, or under 6) is fixed or justified in writing. Write at least **3 critique items** `{weakness, status: fixed|justified, note}`. Fix, re-run `qc.mjs` (a re-run resets scores), then `--verify`.
- Run the 10-point **Creative Director Roast** (`references/critique.md`), fix the top 3 real weaknesses, re-run. No browser tool? Say plainly that visual inspection was not performed.
- **Attach the screenshots verify lists, show the person the worst three sections, and report every `OVERRIDDEN` and `ACKNOWLEDGED` line** (each has a written reason of 15+ characters).

## 5. Learn From Feedback (Rarely)
Fix what the user corrected. **Then save nothing**, unless it passes all three tests in `references/critique.md` §4. Never change the skill without evidence from two unrelated projects and the user’s yes.

## On-Demand References
- `references/existing.md` — Joining a project midway: keep, improve or start fresh; directions that cannot overlap.
- `references/craft.md` — Placement and balance, choosing colour and type from facts, typesetting, media.
- `references/illustration.md` — Photo, illustration, mixed, interface or type: how to decide, one-family consistency, responsive edges.
- `references/wireframing.md` — Low-fi / mid-fi / hi-fi levels, sitemap & flow panel, handoff checklist.
- `references/content.md` — Outside-in copy, section plan, CTA plan, Spec-to-UI Firewall, archetype blueprints, 3-Question Cut Test, copy bans.
- `references/audience.md` — Infer who the page is for, what they decide and ask, with evidence, before any design.
- `references/qc.md` — The one QC run: layers, severities, defects and quality halves, rendered-page rules, section rubric, overrides with written reasons.
- `references/hierarchy.md` — Type scale, heading steps, one focal point and primary action, scannable cards, spacing rhythm, squint test.
- `references/slop.md` — Common AI-made defaults (colour, type, layout, imagery, motion, copy), why each is a tell, and what to do instead.
- `references/brand.md` — Use supplied brand assets (logo, fixed palette, named fonts); everything else free.
- `references/marketing.md` — Fact sheet, first-screen headline, voice, honest proof and urgency, one goal, persuasion order, objections, SEO basics, tracking slots.
- `references/reference-board.md` — Scale a board of real references to the job, a reference pair per page, neutral tool UI, photo fallback, habit check.
- `references/identity.md` — Identify the site type, themes and visitors first; the conventions each type keeps; how later steps use it.
- `references/art-direction.md` — Study the field: what 3–5 real sites do on each axis, the field’s default, and your own written direction. No presets.
- `references/inspiration.md` — Mode A (*Style Reference*) vs. Mode B (*New Direction*) site inspection & DNA extraction.
- `references/systems.md` — Component Ladder, shared tokens, all 5 interactive states, forms, mobile drawer nav, safe motion.
- `references/apps.md` — Persona/80%-loop workspace topologies, signal discipline, and native/responsive mobile ergonomics.
- `references/critique.md` — 10-point Creative Director Roast, visual hygiene guard, pixel checks, redesign flow, and learning from feedback.
