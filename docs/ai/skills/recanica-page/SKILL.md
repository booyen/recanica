---
name: recanica-page
description: Use for any page in a Recanica project — building a new page, redesigning one, reworking an existing page, or explaining why a page is laid out the way it is. Produces a written page brief (purpose, reader, their questions in order, structure, what was left out, alternatives rejected) before building, checks the rendered page against it, and reports the reasoning with the result. Trigger on "new page", "redesign", "rework", "make this page", "why is this page like this", "what's the purpose of this page".
---

# Recanica page

A page is a set of decisions about a reader. Make them on paper first, check them on the rendered page, and say them out loud.
Layout decided in code from habit is how pages end up "technically correct, visually messy" (per-element width caps,
data shapes rendered as columns, sections stacked because that's the default). This skill exists to stop that.

## Modes

- **Build**: a new page, a redesign or a rework → steps 1–6.
- **Explain**: "why is this page like this?" about an existing page → step E.

## 1. Write the brief (before any code)

First run `npx recanica decisions brief`: the decisions in force and the traps this project already fell into. The brief
must not contradict them. If the page needs something different, say so in the brief and add a decision that supersedes the
old one (`npx recanica decisions new`); don't quietly do something else.

Copy `brief-template.md` to `docs/pages/<route>.md` (create the folder if needed) and fill it in. Keep it short; one screen.

- **Purpose**: one sentence. What is this page for?
- **Reader**: who arrives here, from where, and in what state of mind (first visit, daily use, in a hurry, comparing).
- **Their questions, in order**: what they need to know or do first, second, third. This order IS the page order.
- **Main action**: the one thing the page should get done. If there is none, say so (reference pages).
- **Page type → structure**: if the project uses the optional anatomy, pick a page type (MCP `get_page_anatomy`, docs `/docs/page-anatomy`, source `docs/ai/anatomy.json`). It suggests regions in reading order and a part for each. Fill what fits, skip what doesn't, and explain any new region in the brief.
- **Structure**: each section in order, with the question it answers and why it sits there.
- **Left out on purpose**: what a reader might expect that isn't here, and where it lives instead.
- **Alternatives rejected**: at least two other structures you considered, and why not (e.g. "grid of cards: uneven lengths leave holes", "one big table: lists in cells read badly, breaks on phones").
- **Width and adapting**: per section (reading column, full width or side panel), and what happens at 375px and in a narrow container.
- **Deviations**: any should-rule you are deliberately not following, with the reason (these go to `recanica.config.json` "allow").

Decide from the reader's questions, never from the shape of your data or what is quickest to code.

## 2. Show the brief and a mockup; agree it

Show the brief and a quick mockup (existing patterns, realistic content). Ask the user to mark each section keep / change / remove.
Don't build until it's agreed. Update the brief with what changed and why.

## 3. Build from the brief, parts first

Before writing markup, list every part the page needs (header, sections, surfaces, rows, controls, tables) and map each to an
existing part in the project. If one is missing, add or extend it first and record the decision.

Use the pattern named in the brief when the project has one. Fix shared parts, not one-off patches on the page.
Before reusing a part for different content, check its defaults fit that content (a table built for token names styles its
first column as small monospace; prose labels in it wrap and look like code). If they don't, make the part handle both.
Let the container own spacing and width so a part works in different contexts. Stack blocks in a `.flow` column
(or `gap-*`), put reading pages in `.reading`, and pick text emphasis by role (main = foreground, supporting = muted).
Don't space or size one block just to make a single page look right.

### Reuse: look up before you write

Reuse works when parts are easy to find. Rules:
1. **Look up before you write.** For each element on the page, find an existing part: `npx recanica rules`, MCP `list_components`, or the docs catalog. In the optional kit, the usual ones:
   - page structure: `Page`, `PageHeader`, `Section`, `Heading`, `Stack`
   - boxes and grids: `Surface`, `SurfaceGrid`
   - rows and options: `NavItem`, `ChoiceCard`
   - controls: `Button`, `Input`, `NativeSelect`, `Select`, `Field`
   - data: `Table`, `ReferenceTable`, `StatGroup`, `BarRow`
   - states: `Empty`, `Loader`
   - sites: `WebSection`, `WebSectionTitle`, `WebHeroTitle`
2. **Use it as it is.** Pass props and variants; don't override its spacing, shape, colour or type with classes on the page.
3. **If it doesn't fit, change the part.** Add a variant or prop, or add a new part. Don't copy its markup and adjust it in place.
4. **If you write the same thing twice, make it a part.** The second copy is the signal.
5. **Use accessible primitives** for focus and keyboard behaviour; don't hand-roll it.
6. **Use what's listed, or remove it.** A part nobody uses has untested defaults. Use it where it belongs, or drop it from the kit.

### Naming: one convention per project

If you use the optional kit, the same parts have two forms. Both read the tokens, so a change to the part changes every use.
- **React** (Next.js, Vite): use the components (`<Page>`, `<PageHeader>`, `<Section>`, `<Surface>`, `<NavItem>`, `<ChoiceCard>`, `<Button>`). Don't rewrite their classes on the page.
- **No React** (HTML, PHP, WordPress, Rails, Django): use the `@recanica/css` classes. They are named prefixed-BEM:
  - `rc-block` is a part: `rc-btn`, `rc-surface`, `rc-section`, `rc-page-header`, `rc-nav-item`
  - `rc-block__element` is a piece of it: `rc-section__title`, `rc-page-header__title`
  - `rc-block--modifier` is a variant: `rc-btn--brand`, `rc-surface--panel`, `rc-badge--success`
  - layout helpers: `rc-flow` (rhythm), `rc-reading` (width), `rc-stack`, `rc-container`
- **New part:** if you extend the kit, add it to both forms in the same commit, with the same anatomy (elements, modifiers, responsive behaviour), CSS first. Name it after what it *is* (`rc-surface`), not where it's used (`headermain`, `homepage-card`).
- **Copying a class string is not reuse.** If you need the same structure twice, make it a part.

## 4. Render it and look (required)

Open the page at **1280px and 375px** (and inside a narrow container if it can be embedded). Check against the brief:

- [ ] **Reader order**: what the brief says comes first, visibly comes first.
- [ ] **Alignment**: columns and content edges line up where the layout expects them to.
- [ ] **Grouping**: related things sit together; spacing communicates the grouping.
- [ ] **Main action**: the action the brief names is clear; secondary actions don't compete with it.
- [ ] **No overflow, overlap or unreadable labels**, including table label columns.
- [ ] **Emphasis matches importance**: main content reads as main, and headings are real landmarks.
- [ ] **Links and controls**: visible focus, accessible names and working destinations.

If any box is unchecked, fix the structure (not just the styling) and look again.

## 5. Measure

```bash
npx recanica review <url> --paths <route>   # findings to review against the brief
npx recanica audit <url> --paths <route>    # 0 must-fix
npx recanica check <files>                  # 0 must-fix
npx recanica slop <files>                   # 0 must-fix: no vague copy or placeholders
```

Before you write copy (headlines, empty states, buttons) run it past `npx recanica slop --text "…"` (or MCP `check_copy`).

Every reported finding is either fixed or recorded in `recanica.config.json` "allow" with its reason.

## 6. Record and report

Every UI/UX decision you made that a later page could get wrong goes in the log: `npx recanica decisions new --title "…"`
(what, why, rejected, guard). A mistake you caught and fixed goes in as a trap (`--trap`) with a mechanical guard.
In a guest project, anything you noticed outside your scope goes in `docs/ui/PROPOSALS.md`, at most three per task.


Reply with: the brief's purpose, reader and section order (3–6 lines), the alternatives you rejected and why, the check
findings, and the two screenshots. If the user asks "why is it like this?", the answer is already in `docs/pages/<route>.md`.

## E. Explain an existing page

1. Open the page at 1280px and 375px.
2. Reconstruct the brief honestly: purpose, reader, the questions each section answers, in order.
3. For each section say **why it is there and why there** — or say plainly that it isn't justified (habit, default, data shape).
4. List what's weak against the step-4 checklist and `npx recanica review`, and propose the fix with one alternative.
5. Write it to `docs/pages/<route>.md` with `Status: explained` so it can be agreed and reworked later.

Be honest about weak reasoning. "I stacked these because it was the default" is a useful answer; a made-up rationale is not.
