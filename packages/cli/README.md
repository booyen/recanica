# recanica

Add the Recanica working method to any project.

```bash
npx recanica init
```

Detects Next.js, Vite/React, Tailwind v3, plain HTML, Flutter, SwiftUI and Jetpack Compose. Installs or copies optional
reference outputs, wires your global CSS when asked, and writes a short `AGENTS.md` (+ `CLAUDE.md` importing it) describing
the working method. Your project's brief, tokens, components and decision log remain the source of truth.

```bash
npx recanica init --stack flutter --yes   # skip detection / confirmation
npx recanica init --dry-run               # show what would change
npx recanica add data-table               # copy a pattern or block into your app
npx recanica tokens swiftui --out Theme/RecanicaTokens.swift
npx recanica rules                        # design rules for any LLM
npx recanica mcp                          # MCP setup for AI tools
```

## Guard the work

```bash
npx recanica check src          # objective blockers fail; style and copy advice is reported
npx recanica check src --all    # include every advisory finding
npx recanica check --json
```

There is no required palette, font, weight, radius, spacing scale or component shape. A check only blocks when it can show
a reproducible defect and a concrete fix. Add it to CI or a pre-commit hook. Override advice with a `recanica-ignore: <reason>`
comment on the line, or list paths in `recanica.config.json`:

```json
{ "ignore": ["emails/**"], "rules": { "arbitrary-radius": "off" } }
```

## Audit the rendered site

```bash
npm i -D playwright && npx playwright install chromium
npx recanica audit http://localhost:3000 --crawl              # every reachable page at 375/900/1280px
npx recanica audit https://staging.example --paths /,/pricing --json
```

Same evidence-based rules as Recanica's own CI:
- **Layout:** overflow, overlap, wrapped labels, table edges, surface padding.
- **Project consistency:** the same component, variant and state rendered differently on one page is reported, not prescribed.
- **Copy:** placeholder text blocks; generic phrasing is advice.
- **Accessibility:** names, labels, target size, dead links, visible focus.

## Rework an existing project (not just reskin)

```bash
npx recanica review http://localhost:3000 --crawl   # writes recanica-review.md
```

For every page the review lists what makes it busy, with the Recanica fix for each item:
- competing primary buttons
- too many text sizes, colours or borders
- nested cards
- a crowded first screen
- wide tables, long unsectioned forms, long nav
- tiny text, or a missing title

It also suggests the Recanica pattern to rebuild the page as, and leaves a keep / change / remove table to agree **before** changing code.
