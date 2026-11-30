---
name: recanica-kickoff
description: Optional helper at the start of a new project, design system, or major redesign. Captures a short project-owned brief in plain words (purpose, readers, main action, brand direction, stack, scope, done condition), records decisions with `npx recanica kickoff`, and lists shared parts the project actually needs. Use when direction is undecided or the user asks for kickoff; do not run it as a ceremony. Trigger on "new project", "start a project", "set up the design system", "kickoff", "redesign the whole app".
---

# Recanica kickoff

Projects drift into inconsistency when the style is chosen but the *decisions* aren't: every page then re-decides spacing,
headers, sections and emphasis, and every re-decision is a new chance for the same mistake. This optional helper captures only
the decisions that change the next step, with the human, and turns them into config and a decision log. Use it when direction
is undecided or the user asks for kickoff. The project owns the visual identity; Recanica keeps decisions explicit and reusable.

## 1. Capture the brief (optional helper, when direction is undecided)

1. Get them: `npx recanica kickoff --questions` (or MCP `get_kickoff_questions`). Each has plain wording, a one-line why and fixed options.
2. Ask **in those exact words**, one group at a time, starting with "Who's building this?". Offer **exactly the options given**,
   using your multiple-choice tool where you have one. Skip a question whose "ask only if" doesn't hold:
   someone building alone isn't asked about approvers or relaxed areas.
3. **Never invent options, people, teams or roles**, and never guess names from the codebase, git history or the client's
   name. If an option says "type …", the person types it. Never answer for the person.
4. Don't add jargon to the questions (globs, tokens, flexibility, owner/guest). The words are written for someone who isn't a developer.
5. If the person isn't available, use the defaults, list the ids you assumed under `"_assumed"` in the answers, and say so in
   the first line of your reply. Assumed answers are marked in KICKOFF.md until someone confirms them.
6. Save the answers as JSON keyed by question id, using each option's value (e.g. `kickoff-answers.json`, not committed), and run
   `npx recanica kickoff --answers kickoff-answers.json`.

That writes:
- `recanica.config.json`: `project` (who's building it, role, how strict, stack, surfaces), `scope` when it's someone else's project, `zones` for relaxed areas.
- `docs/ui/KICKOFF.md`: the answers, readable.
- `docs/ui/DECISIONS.md`: D-001… for role, how strict and stack. Re-running with a changed answer supersedes the old entry.
- `docs/ui/PROPOSALS.md` when it's someone else's project.

Behind the plain answers:
- **"I'm doing the design part of someone else's project"** makes the project a *guest*: Recanica's checks only block inside the
  folders they named; elsewhere you propose instead of changing.
- **"Not decided yet"** for the stack is a good answer. Don't default to Next.js because it has the most examples: it means
  CSS-first (see docs/STACKS.md), which carries over to any stack.
- **How strict:** Balanced = guided, Very strict = locked (suggested for a bigger team), Relaxed = open. Colour, type and
  shape are always the project's decisions; strictness controls which findings block work.
- **Who checks a page:** "Me" is the right answer for someone building alone with AI: the AI builds, the person judges.

## 2. Then set up the shared parts (project decisions)

After the questionnaire, agree which repeated things this project needs as shared parts. These are the project's decisions,
not a fixed kit: record them with `npx recanica decisions new` and tell the person what you did.

### Everything is a shared part

A design system is decisions made once and reused:
- Reuse parts for repeated UI. **When something appears twice** (on two pages, or twice on one page), make it a shared
  part: a status chip, a filters bar, a record header, a timeline or a member card can all be parts once they repeat.
- Before the first page, list the repeated things you can see (from the purpose, the page list, existing screens and
  mockups) and decide which need a shared part. If you use the optional kit, build on its parts (React and its `rc-*` twin).
  Record the list as one decision: `npx recanica decisions new --title "Shared parts"`.
- Show the person the list as information, not a pick-list: "These repeat, so they're shared parts: …". Ask only when you
  can't tell whether two things are the same thing (is a member card the same part as an invoice card?).
- A repeat found later becomes a part then, and every copy is replaced with it. A missing part is added to the system,
  not improvised on a page.
- `recanica check` reports repeated hand-built markup and structure findings from day one.

### Parts to define

Decide these before the first page where practical. Names in parentheses are from the optional kit; other stacks can use
their own parts or the `rc-*` twins in `packages/ui/parts.json`:
- **Rhythm by role** (tokens): inset · group · flow · stack · section.
- **Page structure**: page column (`Page`), header (`PageHeader`), sections (`Section`, `Heading`), stacks (`Stack`).
- **Sites**: section shell (`WebSection`), section title (`WebSectionTitle`), hero headline (`WebHeroTitle`).
- **Tables**: data table and reference table, with what each column holds decided by the author (`keys="label" | "code"`).
- **Emphasis by role**: main content in foreground, supporting text quieter.
- **Width per column**: reading, content or full.

### What content will each part hold?

For every shared part, list its content extremes: shortest and longest text, single words, prose vs code/IDs, numbers
(and the largest), empty, 1 vs 1,000 items, other languages. These decide the part's defaults and become its stress tests
(component QA at 240px, 400px and full width).

### What does "right" look like?

The kickoff already asked for apps or websites the person likes and doesn't. If they said "later", ask that one question
again before the first page (it's theirs to answer), and add the answer to `docs/ui/KICKOFF.md`. The "why" is what transfers.

### What happens when a bug is found?

Default, agreed up front:
1. Name the *class* of problem, not just the instance.
2. Fix it in the shared part or token, never on one page.
3. Add a permanent test (component QA content case or audit rule) that fails on the old behaviour.
4. Record it as a trap: `npx recanica decisions new --trap --title "<class of mistake>"`, with Seen as, Cause, Decision and a
   mechanical guard (`rule:`, `pattern:/…/ in <glob>` or `test:`). A pattern guard makes `recanica check` fail if it comes back.

## 3. Then

1. Build the shared parts in the project's own system, with the content cases above.
2. Start pages when the direction is clear; use the `recanica-page` skill as a guide.
3. Re-run `npx recanica kickoff` when a recorded answer changes, or update the brief directly.
