---
name: recanica-page
description: Use for any page in a Recanica project — building a new page, redesigning one, reworking an existing page, or explaining why a page is laid out as it is. Writes a page brief before code, builds with the project's own parts, checks the rendered page at 1280px and 375px, and reports the decisions. Trigger on "new page", "redesign", "rework", "make this page", "why is this page like this", "what's the purpose of this page".
---

# Recanica page

A page is a set of decisions about a reader. Write them down first, check them on the rendered page, and report the reasoning with the result.

Layout chosen from habit is how pages end up technically correct but hard to use: one long stack, sections that repeat each other, facts shaped like the data instead of the reader's questions. This skill stops that.

## Modes

- **Build**: a new page, a redesign or a rework → steps 1–6.
- **Explain**: "why is this page like this?" about an existing page → step E.

## 1. Write the brief before any code

First run `npx recanica decisions brief`: read the decisions in force and the traps this project already fell into. The brief must not contradict them. If the page needs something different, state it in the brief and add a decision that supersedes the old one (`npx recanica decisions new`); don't quietly do something else.

Copy `brief-template.md` to `docs/pages/<route>.md` (create the folder if needed) and fill in one screen:

- **Purpose**: one sentence.
- **Reader**: who arrives, from where, and in what state.
- **Their questions, in order**: this order is the page order.
- **Main action**: the one thing the page should get done, or "none: reference page".
- **Structure**: each section in order, the question it answers, and why it sits there.
- **Project-owned parts**: repeated elements on this page mapped to parts the project already has; name any new shared part.
- **Width and adapting**: per section, plus what happens at 375px and in a narrow container.
- **Left out on purpose**: what a reader might expect, and where it lives instead.
- **Alternatives rejected**: at least two other structures and the reason each was set aside.
- **Deviations**: should-rules being deliberately skipped, with reasons for `recanica.config.json` "allow".

Decide from the reader's questions, never from the shape of the data or what is quickest to code. Do not look up a kit, catalog or archived anatomy to choose the structure.

## 2. Show the brief and agree it

Show the brief and a quick mockup with realistic content. Ask the user to mark each section keep / change / remove. Do not build until it is agreed. Update the brief with what changed and why.

## 3. Build in the project's system

Before markup, name the repeated elements the page needs and map each to an existing part in the project. If a part is missing, add one shared part first, name it after what it is, and use it everywhere it applies. Fix the shared part, not a one-off patch on the page.

Let the container own spacing and width so the part works in different contexts. Check that a part's defaults handle the content extremes in the brief: short and long labels, prose and identifiers, empty states, and local number formats. Copying a block of markup twice is the signal to make a part.

Use native interactions where they fit, and the project's own components where they do not. A second naming convention or an imported reference kit adds a second system; do not introduce one.

## 4. Render it and look (required)

Open the page at **1280px and 375px**, and in a narrow container if it can be embedded. Check against the brief:

- [ ] Reader order: what the brief says comes first, visibly comes first.
- [ ] Alignment: content edges line up where the layout expects them to.
- [ ] Grouping: related things sit together; spacing shows the grouping.
- [ ] Main action: the action the brief names is clear; secondary actions do not compete.
- [ ] No overflow, overlap or unreadable labels, including table label columns.
- [ ] Emphasis matches importance; headings are real landmarks.
- [ ] Links and controls: visible focus, accessible names and real destinations.

If any box is unchecked, fix the structure, not just the styling, and look again.

## 5. Check

```bash
npx recanica review <url> --paths <route>   # findings to read against the brief
npx recanica audit <url> --paths <route>    # 0 must-fix
npx recanica check <files>                  # 0 must-fix
npx recanica slop <files>                   # 0 must-fix copy
```

Before writing copy, run it past `npx recanica slop --text "…"` (or MCP `check_copy`). Fix every finding or record a reason in `recanica.config.json` "allow".

## 6. Record and report

Every decision a later page could get wrong goes in the log: `npx recanica decisions new --title "…"` with decision, why, rejected alternative and guard. A caught mistake goes in as a trap (`--trap`) with a mechanical guard. In a guest project, put observations outside the agreed scope in `docs/ui/PROPOSALS.md`, at most three per task.

Reply with: the brief's purpose, reader and section order (3–6 lines), the alternatives rejected and why, the check findings, and the 1280px and 375px views. The reasoning lives in `docs/pages/<route>.md`.

## E. Explain an existing page

1. Open the page at 1280px and 375px.
2. Reconstruct the brief honestly: purpose, reader, the questions each section answers, in order.
3. For each section say why it is there and why there, or say plainly that it is there from habit.
4. List what is weak against the step-4 checklist and `npx recanica review`, and propose a fix with one alternative.
5. Write it to `docs/pages/<route>.md` with `Status: explained` so it can be agreed and reworked later.

Be honest about weak reasoning. "I stacked these because it was the default" is a useful answer; a made-up rationale is not.
