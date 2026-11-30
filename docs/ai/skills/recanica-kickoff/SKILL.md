---
name: recanica-kickoff
description: Use at the start of any new project, design system, or major redesign that uses Recanica — before the first page is built. Runs the start-of-project questions with the person, in plain words with fixed options (who's building it, what it is, how it's built, how strict, when a page is done), records it with `npx recanica kickoff` (config, docs/ui/KICKOFF.md, the first entries of the decision log), then settles which shared parts exist before any page. Trigger on "new project", "start a project", "set up the design system", "kickoff", "redesign the whole app".
---

# Recanica kickoff

Projects drift into inconsistency when the look is defined but the *decisions* aren't: every page then re-decides spacing,
headers, sections and emphasis, and every re-decision is a new chance for the same mistake. This skill makes those decisions
once, at the start, with the human, and turns them into config, a decision log and shared parts before any page exists.

## 1. Ask the start-of-project questions (required, before any page)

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
- **How strict:** Balanced = guided, Very strict = locked (suggested for a bigger team), Relaxed = open. Colours and type are
  fixed in every mode.
- **Who checks a page:** "Me" is the right answer for someone building alone with AI: the AI builds, the person judges.

## 2. Then set up the shared parts (rules, not questions)

Everything after the questionnaire is how a design system works, not a choice for the person. **Don't turn any of it into a
question or a pick-list.** Apply it, record it with `npx recanica decisions new`, and tell the person what you did.

### Everything is a shared part

A design system is decisions made once and reused:
- Pages are built only from shared parts. **Anything that appears twice** (on two pages, or twice on one page) **is a shared
  part.** There is no list to choose from and nothing is left out: a status chip, a filters bar, a record header, a timeline,
  a member card are all parts the moment they repeat.
- Before the first page, list every repeated thing you can see (from the purpose, the page list, existing screens and
  mockups) and build each one as a shared part on top of Recanica's parts (React and its `rc-*` twin). Record the list as one
  decision: `npx recanica decisions new --title "Shared parts"`.
- Show the person the list as information, not a choice: "These repeat, so they're shared parts: …". Ask only when you
  can't tell whether two things are the same thing (is a member card the same part as an invoice card?).
- A repeat found later becomes a part then, and every copy is replaced with it. A missing part is added to the system,
  never improvised on a page.
- `recanica check` enforces this from day one (`hand-built` and `structure` are must; repeated class strings are reported).

### The parts every project has

Built before the first page (React names shown; other stacks use the `rc-*` twins from `packages/ui/parts.json`):
- **Rhythm by role** (tokens): inset · group · flow · stack · section.
- **Page structure**: page column (`Page`), header (`PageHeader`), sections (`Section`, `Heading`), stacks (`Stack`).
- **Sites**: section shell (`WebSection`), section title (`WebSectionTitle`), hero headline (`WebHeroTitle`).
- **Tables**: data table and reference table, with what each column holds decided by the author (`keys="label" | "code"`).
- **Emphasis by role**: main content in foreground, supporting text muted.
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

1. Build the shared parts (on Recanica's parts), with the content cases above.
2. Only then start pages, each with the `recanica-page` skill.
3. Re-run `npx recanica kickoff` whenever an answer changes (new stack, the UI work becomes a guest, flexibility changes).
