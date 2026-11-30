---
name: recanica-kickoff
description: Optional helper at the start of a new project, design system or major redesign. Captures a short project-owned brief in plain words, records decisions with `npx recanica kickoff`, and sets the project's own definition of done. Use when direction is undecided or the user asks for kickoff; do not run it as a ceremony. Trigger on "new project", "start a project", "set up the design system", "kickoff", "redesign the whole app".
---

# Recanica kickoff

Projects drift when the look is chosen but the decisions are not: every page then re-decides structure, density and emphasis, and each re-decision is a chance to repeat the same mistake. This optional helper captures only what changes the next step, with the human, and turns it into config and a decision log. The project owns its visual identity; Recanica keeps the decisions explicit and checked.

## 1. Capture the brief (when direction is undecided)

1. Get the questions: `npx recanica kickoff --questions` (or MCP `get_kickoff_questions`). Each has plain wording, a one-line why and fixed options.
2. Ask in those words, one group at a time, starting with "Who's building this?". Offer exactly the options given. Skip a question whose "ask only if" does not hold: someone building alone is not asked about approvers or relaxed areas.
3. Never invent options, people, teams or roles, and never guess names from the codebase, git history or the client's name. If an option says "type …", the person types it.
4. Do not add jargon to the questions. They are written for someone who is not a developer.
5. If the person is not available, use the defaults, list the assumed question ids under `"_assumed"` in the answers, and say so in the first line of the reply.
6. Save the answers as JSON keyed by question id and run `npx recanica kickoff --answers kickoff-answers.json`.

That writes:

- `recanica.config.json`: the project block, scope and zones when the UI is one part of a bigger build.
- `docs/ui/KICKOFF.md`: the answers in readable form.
- `docs/ui/DECISIONS.md`: the first decisions for role, strictness and stack. A changed answer supersedes the old entry.
- `docs/ui/PROPOSALS.md` when the UI work is a guest in someone else's project.

Behind the plain answers: "I'm doing the design part of someone else's project" limits blocking checks to the folders the person named. "Not decided yet" for the stack is a valid answer; the method is CSS-first and carries across stacks. Strictness controls which findings block; colour, type and shape stay project decisions. "Me" as the page reviewer is right for someone building alone with AI.

## 2. Decide the shared parts in the project's system

From the purpose, page list and existing screens, identify what repeats. Decide which repeated elements become shared parts, record that as one decision (`npx recanica decisions new --title "Shared parts"`), and tell the person what was chosen. Ask only when it is unclear whether two things are the same part. A repeat found later becomes a part then, and each copy is replaced with it.

This is a project decision, not a selection from a kit or catalog. Do not introduce a second naming convention or a reference package; build the part in the project's own system.

For each shared part, note its content extremes: shortest and longest text, single words, prose versus identifiers, the largest number, empty and populated states, and other languages. These become the part's cases in review.

## 3. Set the definition of done

Agree that a page is done when:

- the brief says who it is for and what it is for;
- it has been looked at at **1280px and 375px**, and in a narrow container where it applies;
- `npx recanica verify --url <url>` reports DONE: source, copy, decision log and rendered pages all pass, or each accepted deviation has a written reason;
- non-obvious decisions and caught mistakes are in `docs/ui/DECISIONS.md` with guards.

Record this in `docs/ui/KICKOFF.md` and in config. If someone disliked or liked an example site, ask which part of the reasoning transfers and add the answer there.

## 4. When a mistake is found

1. Name the class of problem, not just the instance.
2. Fix it in the shared part, never on one page.
3. Add a permanent case or audit rule that fails on the old behaviour.
4. Record a trap: `npx recanica decisions new --trap --title "<class of mistake>"`, with Seen as, Cause, Decision and a mechanical guard (`rule:`, `pattern:/…/ in <glob>` or `test:`).

## 5. Then

Build the shared parts, start pages when the direction is clear, and use the `recanica-page` skill for each page. Re-run `npx recanica kickoff` when a recorded answer changes, or update the brief directly.
