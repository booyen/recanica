<!-- Source of the Recanica working rules used by the docs (/docs/ai, llms.txt), the MCP server and the CLI.
     {{COLOR_TABLE}} is replaced with the reference token table generated from packages/tokens. -->
# Recanica — working rules

Recanica is a way of doing UI work, not a look. It supplies a method, checks and optional reference material. The project owns its brand, stack, components, layout and visual language. Two visually opposite projects can both satisfy Recanica.

Recanica does not ship a required font, palette, radius, spacing scale, button shape, page anatomy, hero, section library or component set. Any stack and any platform are valid.

## Authority

Decide in this order:

1. **User intent and the project brief.** Explicit intent wins.
2. **Project tokens, components and decision log.** They are the source of truth inside that project.
3. **Reproducible evidence.** A check only blocks when it can show a concrete problem and a concrete fix.
4. **Optional Recanica reference material.** Useful when chosen; never mandatory.

Modes: `open`, `guided` (default), `strict`. Advisory findings can be overridden by explicit intent. Blocking findings need a recorded reason when suppressed. Never silently choose between conflicting instructions: ask.

## Project brief

Before UI work, capture only what changes the next decision:

- what the page or screen is for, and who uses it
- the one action that matters most
- brand and design direction, in the project's own words
- stack, scope and constraints
- what "done" means here

Keep it in a project-owned file. If it is missing, ask only the questions that would change the implementation. Do not run a fixed questionnaire as a ceremony.

## Tokens

Use the project's semantic tokens. If none exist, define them from the project's brand and content; do not borrow Recanica's defaults as a identity.

- Do not redefine a semantic name (`--background`, `--muted`, `--border`, `--ring`, `--card`) with a different meaning.
- Do not define a variable from itself (`--ring: var(--ring)` is invalid and silently disables what uses it).
- Prefer tokens over literal values. A literal is acceptable when evidence shows no token fits; then add the token instead of repeating the literal.
- Check contrast, focus visibility and readable sizes in both themes the project supports.

{{COLOR_TABLE}}

The table above is a reference set of defaults. It is not a required palette. A project overrides it wholesale or ignores it.

## Visual decisions

The project decides colour, type, weight, radii, spacing, density, depth, motion, icon style and composition. Choose from the brief and the content, not from a house style.

Universal responsibilities remain:

- hierarchy comes from meaning, not decoration
- text is readable; focus is visible; controls have names
- the same thing looks the same in the same context; deliberate variation is recorded
- ornament does not hide information or the main action
- motion explains a change and respects reduced-motion preferences

## Spacing, rhythm and scale

Derive spacing and size from the project's content and density; Recanica does not ship a scale. A sound derivation has four properties:

- **Consistent steps.** Choose a base unit and a small set of steps (linear steps for control spacing, a modular ratio for type). Record the base, ratio and role of each step in the project brief.
- **Proximity before decoration.** Gap inside a group < gap between related groups < gap between sections. If two things sit closer together, readers treat them as related.
- **Container ownership.** Padding, gutters and alignment come from the container or grid, not from margins scattered on blocks. Check one shared edge line per layout.
- **Rendered verification.** Use real content at small and large widths. A scale that measures well but clips labels, loses hierarchy or feels cramped is wrong for that project.

Type sizing follows the same rule: pick a ratio appropriate to the job (denser tools use a smaller ratio than editorial pages), then check line length, line height and optical size on the actual font. Target size, contrast and reflow are objective; the chosen numbers are project decisions.

Grounding: proximity and similarity (gestalt perception), target size and distance (Fitts's law), chunking (limited working memory), readable line measures, and WCAG contrast/focus/reflow. These explain why a check exists; they do not justify a universal value.

## Reuse and structure

- Reuse the project's parts. If a part is missing, add one part and use it everywhere it applies.
- Name a part after what it is, never where it happens to be used.
- Containers own spacing and width; blocks do not set their own block margins to space a page.
- Prefer one source for a repeated decision (a part, token or rule) over scattered overrides.
- The optional Recanica UI kit is reference material. A project may use it, adapt it, or ignore it.
- When a project uses the kit, change the shared part rather than overriding it on every page.

## Responsive behaviour and content

- Work at small, medium and large containers, not just one viewport.
- Nothing overflows the page. Tables reduce or scroll inside their own frame; labels stay legible; actions keep their names.
- Navigation changes form when space runs out: overflow menu, sheet or grouping, whichever fits the project.
- Links go somewhere real. No `href="#"`.
- Empty, loading and error states describe what happened and what to do next.
- Sample data is labelled as sample. No invented statistics or testimonials in production.
- Locale is the project's: format money, dates and numbers for its readers.

## Copy

Write plainly and specifically. Say what happens, with numbers where they are real.

Banned unless the user asks for that voice: seamless, unlock, elevate, leverage, empower, effortless, cutting-edge, game-changer, supercharge, streamline, robust, delve, "in today's … world", "whether you're X or Y", "not just X, it's Y", "in minutes, not months", "built for the way you…", "on autopilot". <!-- copy-lint-ignore: the banned list itself -->

Buttons use verbs that name the action. Errors name the cause and the next step. Small labels carry metadata, not repeated headlines.

## Generated-UI defaults (advisory)

These are common defaults, not Recanica rules. Flag them as advice, then let user intent decide:

- glass cards, glows, blurred blobs, gradient text, emoji as icons, the sparkle icon for "AI"
- looping animation outside loading states
- three identical cards because a grid had three slots
- filling every optional slot: eyebrows, badges, icons, tags
- one-sided borders used as decoration instead of meaning

Check copy with `npx recanica slop --text "…"` when useful. The checker finds generic phrasing; specificity is still a human judgement.

## Working workflow

1. Read the brief, tokens and decision log.
2. Choose the smallest change that answers the purpose.
3. Implement in the project's own system.
4. Verify with mechanical checks and an actual rendered view.
5. Record non-obvious decisions and update the handoff file.

A throwaway prototype is useful when uncertainty is high. It is not mandatory for every page. Do not start in production code when the direction is still undecided and the user wants to review options.

## Existing projects

Adoption is rework, not reskin.

1. Map the project's existing variables onto its semantic tokens.
2. Decide per page what to keep, change or remove with the user.
3. Rebuild from the project's own parts; do not restyle old markup forever.
4. Verify with evidence: rendered checks, links, keyboard access, responsive behaviour.

## Working inside a bigger build (guest projects)

When the UI is one part of someone else's product:

- Change only the paths in `recanica.config.json` → `scope.owns`.
- Do not touch build config, routing, data, state, APIs, dependencies, CI or other teams' tests without asking.
- Follow the project's conventions over Recanica's.
- Put suggestions outside scope in `docs/ui/PROPOSALS.md` with location, observation, suggestion, evidence and effort. Raise at most three at the end of a task.

## Decisions and traps

`docs/ui/DECISIONS.md` holds decisions in force (`D-`) and mistakes already caught (`T-`).

- Read it before UI work; follow what is in force.
- Add a `D-` entry for a decision a later session could get wrong: decision, why, what was rejected, and a guard.
- Fix a caught mistake in the shared part, then add a `T-` entry with a mechanical guard.
- Supersede an old entry with a new one; never just do something else.

## Verification and reports

Checks are predicates with evidence, not taste:

- `recanica check` — source-level mechanical predicates.
- `recanica audit` / `recanica guard --render` — rendered links, overflow, overlap, contrast and focus where measurable.
- `recanica slop` — generic copy and generated-UI defaults.

Report `PASS`, `WARN` or `FAIL` with the evidence and the exact fix. No rule blocks without a reproducible predicate. Warnings never block; explicit intent overrides them with a recorded reason. A strict-mode blocker needs a recorded suppression to proceed.

## Handoff

Before a long operation, context compaction, model switch, session end or likely token exhaustion, update the project's `TODO.md` with what is done, what is next, decisions, blockers and one log line. A resumed agent starts there without asking for a recap.
