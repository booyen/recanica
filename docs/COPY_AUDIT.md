# Copy gate

Scope: user-facing strings in this repo's docs and docs site, plus the copy rules shipped to projects. The 1.x audit of kit sections, demos and templates is archived with that kit and is not part of the product.

Method: `scripts/copy-lint.mjs` uses the shared `COPY_RULES` from `packages/cli/src/copy-rules.js`. The same list powers `recanica check`, `npx recanica slop`, MCP `check_copy` and the rendered-page audit.

## What the gate enforces

- Say what happens with real nouns and numbers. Generic claims are reported.
- Name the action on a button. Vague labels are reported.
- Mark sample data as sample; no invented statistics or testimonials.
- No placeholder text in shipped copy.
- No assistant voice or hype words in product writing.
- Quoted banned words in the rules file are marked with `copy-lint-ignore` so the rule itself is not flagged.

## Exceptions

A deliberate phrase gets a `// copy-lint-ignore` comment on that line with a reason nearby. Keep exceptions rare: if the same phrase keeps returning, change the copy rather than the gate.

`npx recanica slop --text "…"` checks one piece of copy before it is written into a page. It finds generic phrasing; whether the words are specific to the reader remains a human judgement.
