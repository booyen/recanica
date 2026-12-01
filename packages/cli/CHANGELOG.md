# recanica

## 0.2.0

### Minor Changes

- fe8c991: Recanica 2.x is method-only. The CLI installs no reference packages, the MCP server serves only rules, start, checks, kickoff questions, copy checks and setup, and every guide is brief-first with project-owned parts. The old UI kit is archived outside this product.
- 8813781: Kickoff in plain words. It starts with "Who's building this?" and skips team questions for someone building alone. Every question has fixed options, so AI tools no longer invent people or teams. Questions use no jargon. A bigger team defaults to very strict; building alone defaults to "Me" as the page reviewer.
- 4632441: Add `recanica verify`, the finish gate: one command runs the source check, the copy check, the decision lint and the rendered audit, writes `docs/ui/VERIFY.md`, and prints DONE only when every stage passes. `recanica start` shows the last record. `recanica audit` now crawls the whole site by default (`--no-crawl` for one URL). The slop list gains three defaults measured by the checks: pure black surfaces, viewport-height heroes and equal card rows.

### Patch Changes

- Updated dependencies [fe8c991]
- Updated dependencies [8813781]
- Updated dependencies [4632441]
  - @recanica/mcp@0.2.0
