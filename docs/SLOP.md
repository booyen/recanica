# The AI-slop list

The defaults generated UI falls back to, and what to do instead. `recanica check`, `slop` and `guard` catch the *code* findings on every change (the Claude Code Stop hook and the pre-commit hook run them). `recanica audit` catches the *page* findings on the rendered page. The *review* findings need a person.

A deliberate exception gets `recanica-ignore: <reason>` on the line, so the reason is in the diff.

Visual style is not on this list. Colour, type, shape and spacing belong to the project; this list covers copy, interaction and reproducible layout problems.

## Copy

| Slop | Instead | Caught |
|---|---|---|
| AI phrasing: seamless, unlock, elevate, leverage, empower, the power of, not just X it's Y, whether you're | Say what happens, with a number or a real noun. Check your words: `npx recanica slop --text "…"`. | code, fails |
| The same vague buttons everywhere: Learn more, Get started, Read more, Try now | Name the action: Create invoice, See pricing, Book a demo. | code |
| Round-number proof: 10,000+ users, 99.9% uptime, 100% satisfaction, testimonials with no name | Use a real number with its source, a named customer, or nothing. | code |
| Placeholders left in: Lorem ipsum, John Doe, Acme, (555) numbers, "Coming soon", "Vite + React" | Realistic data from the project's locale, or remove the block. | code, fails |
| Throat-clearing: "Welcome to our platform", "We're excited to…" | Start with what the reader came for. | code, fails |
| A label above a heading that repeats the heading | Delete it. Keep a short label only when it adds a fact the heading doesn't (a date, a status, where you are). | code |
| Numbers used as decoration: 01, 02, 03 on sections or cards | Number a real sequence people follow, starting at 1. | code |
| Title Case On Every Heading And Button | Sentence case. Capitals only for names. | code |
| Status, request or report framing on a page that isn't a report (PMO language, "requested by", progress summaries) | Write for the reader and the job the page does. Process belongs in the tracker. | review |

## Controls and links

| Slop | Instead | Caught |
|---|---|---|
| Things that look clickable but do nothing: `href="#"`, buttons with no handler, fake search boxes | Build it or remove it. The page audit fails dead links. | page, fails |
| Filter controls that don't show the current state or work with a keyboard | Use a control with a visible selected state and keyboard support. Check it with the keyboard. | review |
| Badges used for categories or metadata that never changes | Use plain text; keep status markers for state that actually changes. | code |
| Icon-only controls with no accessible name | Add an `aria-label` and a tooltip on desktop. | page, fails |
| Errors shown away from the field that caused them | Put the error under its field and link the message to the input. | review |
| Several equal "primary" actions on a task page | Make the main action clear; make the rest secondary. | review |

## Layout and responsiveness

| Slop | Instead | Caught |
|---|---|---|
| Everything on one page: every section, table, form and setting stacked in one scroll | One page, one job. Move detail and rare tasks to their own views. | review |
| Three or four identical cards in a row, repeated section after section | Choose the shape the content needs: a list, a table, a comparison, one strong example. | review |
| A box around every paragraph, boxes inside boxes | Group with spacing when spacing communicates the grouping better than another border. | review |
| Long text centred, or a reading column with no width limit | Left-align text people read and set a sensible measure for the column. | review |
| Content that overflows, overlaps or becomes unreadable when space runs out | Change the structure and check it at 375px and in a narrow container. | page, fails |
| Motion or looping decoration that explains nothing | Animate only what changed; honour `prefers-reduced-motion`. | code, review |
| Colour or effects that make text harder to read | Check contrast for text and controls; keep status colours tied to status. | page, review |
