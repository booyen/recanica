# Keeping the work checked

Two jobs:

1. **Inside this repo:** nothing ships with broken types, failing tests, stale rules or unclear decisions.
2. **In projects that use Recanica:** the project's decisions stay visible, whether a person or an AI wrote the code.

Both use the same rules (`docs/ai/rules.template.md`). Visual values are project decisions and are not part of the fixed rules.

## CI

Every pull request runs these in `.github/workflows/ci.yml`:

| Check | Command | Catches |
|---|---|---|
| Build | `pnpm build` | Broken package builds or generated data |
| Types | `pnpm typecheck` | Type errors |
| Package tests | `pnpm test` | CLI fixture failures and MCP tool regressions |
| Copy lint | `pnpm lint:copy` | AI phrasing, filler and placeholder text |
| Decision log | `pnpm lint:decisions` | Missing fields, vague reasons, bad guards and dangling supersedes |
| Recanica check | `pnpm lint:design` | Objective defects and project-relative advice in `apps/docs` |

There are no token, part, layout-coverage, visual-regression or demo-coverage suites. Those belonged to the archived kit.

## Rule ownership

- `docs/ai/rules.template.md` is the source. Change it there, then rebuild the MCP snapshot with `pnpm --filter @recanica/mcp build`.
- `docs/ai/skills/**` supplies the page and kickoff workflows. They stay brief-first and project-owned.
- `docs/ui/DECISIONS.md` is this repo's log. `npx recanica decisions brief` reads the entries in force; `lint` checks the file.
- `recanica.config.json` in a project holds rule levels, scope and accepted exceptions.

## Levels and exceptions

- **must**: an objective defect with reproducible evidence and a concrete fix. It fails `recanica check`, the Stop hook and CI.
- **should**: advice from the method or the AI-slop list. It never blocks on its own.
- **Accepted deviation**: a rule, path and reason in `recanica.config.json` "allow", or `recanica-ignore: <reason>` on one line. The reason stays in the diff.
- **Conflict**: never silently choose between conflicting instructions. Ask, or record the decision that supersedes the old one.

Explicit user intent wins over advisory rules. A suppression of a blocking rule needs a recorded reason in the decision log.

## Releases

`recanica` and `@recanica/mcp` share one version. Changes to either package need a changeset. The Release workflow opens a "Version Packages" PR on `main`; merging it publishes both packages.
