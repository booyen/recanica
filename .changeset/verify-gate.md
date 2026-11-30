---
"recanica": minor
"@recanica/mcp": minor
---

Add `recanica verify`, the finish gate: one command runs the source check, the copy check, the decision lint and the rendered audit, writes `docs/ui/VERIFY.md`, and prints DONE only when every stage passes. `recanica start` shows the last record. `recanica audit` now crawls the whole site by default (`--no-crawl` for one URL). The slop list gains three defaults measured by the checks: pure black surfaces, viewport-height heroes and equal card rows.
