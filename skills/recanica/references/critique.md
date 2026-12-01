# Screenshot-First Visual Critique & Redesign

A page that passes lint checks and typechecks can still look generic, unbalanced, or broken to a human eye. Treat rendered screenshots as the real source of truth.

---

## 1. Capture Protocol

Using whatever browser tool is available (Playwright, headless Chrome `--screenshot`, browser subagent, Chrome MCP):

1. Capture **Desktop** at `1280×800` (above-the-fold) + full-page scroll.
2. Capture **Mobile** at `375×812` (above-the-fold) + full-page scroll.
3. Inspect the actual images directly before reporting completion.

> **Honesty Rule:** If no browser or screenshot capability is available in your environment, say so plainly in your reply ("I could not render screenshots in this environment — please inspect at 1280px and 375px"). Never invent visual sign-off from reading code.

---

## 2. Visual Critique Rubric (Inspect the Pixels)

Grade the rendered screenshots honestly against these 7 checks:

1. **First-screen clarity (Above the fold):** Within 2 seconds, is it obvious what this is, who it's for, and what the primary action is?
2. **Focal point & hierarchy:** Is there one unmistakable visual anchor per screen, with clear scale/weight separation between headline, subhead, body, and metadata?
3. **Composition & anti-monotony:** Do sections vary in rhythm and layout to fit their content, or is it a monotonous stack of identical bordered boxes?
4. **Alignment & spacing rhythm:** Do content edges share clean vertical alignment lines? Is spacing tighter inside related groups than between sections?
5. **Contrast, legibility & states:** Is every label, muted caption, button, and code block crisp and easy to read in both desktop and mobile screenshots?
6. **Mobile (`375px`) integrity:** Zero horizontal overflow, no crushed columns, no awkward 2-line button labels, comfortable vertical rhythm.
7. **Brief & Identity fidelity:** Does the rendered page match the locked `DESIGN.md` dials (and any reference DNA like Polar.sh) without drifting back into generic AI defaults?

If any check feels weak, **fix the structure or layout** (not just a 2px margin tweak) and re-capture.

---

## 3. Redesigning an Existing Page

When asked to rework or critique an existing site:

1. **Screenshot the current page first** at `1280px` and `375px`.
2. **Diagnose honestly:** List the top 3–5 structural, content, and visual problems visible in the pixels (not nitpicks).
3. **Propose Keep / Change / Cut:** Name which sections stay, which get restructured, and which template fluff gets cut.
4. **Lock `DESIGN.md`** (dials, surface polarity, typography, accent, reference DNA if any).
5. **Rebuild cleanly** instead of piling patches on top of broken layout markup, then re-screenshot and compare before vs. after.
