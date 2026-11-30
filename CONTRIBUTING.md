# Contributing

1. **Rules:** edit `docs/ai/rules.template.md`. It feeds the CLI's `npx recanica rules`, the MCP server and the docs AI page. After a change, rebuild the MCP snapshot with `pnpm --filter @recanica/mcp build`.
2. **Skills and briefs:** edit `docs/ai/skills/**`. The page kickoff and page skills ship to projects through `recanica init` and are served by the MCP prompts. A page skill must stay brief-first and project-owned.
3. **CLI and MCP:** keep the tool list method-only. `init` installs no Recanica package except the CLI; the MCP server serves no kit catalog, token formats, components, patterns or recipes.
4. **Decisions:** record non-obvious repo decisions in `docs/ui/DECISIONS.md` with a guard. `pnpm lint:decisions` checks the log.
5. **Docs site:** `apps/docs` is a Recanica project with its own config and visual decisions. Changes there stay site-owned; the core repo does not supply a shared theme.
6. **Before a PR:** `pnpm lint:design && pnpm lint:copy && pnpm lint:decisions && pnpm build && pnpm typecheck && pnpm test`. Look at UI changes at 1280px and 375px.
7. **Release:** add a changeset (`pnpm changeset`). Merging the "Version Packages" PR publishes `recanica` and `@recanica/mcp` (needs `NPM_TOKEN`).

The full rules are in `docs/ai/rules.template.md`; how they are enforced is in [docs/GOVERNANCE.md](docs/GOVERNANCE.md).
