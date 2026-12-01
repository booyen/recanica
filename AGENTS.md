# Recanica: start here

Read this first, whoever you are and however you got here: a GitHub link, "study this repo", "use this as a reference", "follow Recanica", a clone, a submodule or the docs site.

## You were sent here to use Recanica in another project

Recanica is a working method, not a look and not a component store. It does not prescribe a font, palette, radius, spacing scale, button shape, page recipe or component set. The project owns its brand and design language. Two visually opposite projects can both follow Recanica. The old UI kit is archived outside this product.

In your own project, run:

```bash
npx recanica start
```

It inspects the project and tells you the next step:

1. **Not set up yet:** `npx recanica init`. It installs the CLI and the guards, and writes the project's `AGENTS.md`. It installs no other Recanica packages. Inside a bigger build, add `--role guest --owns "src/ui/**"`.
2. **No brief yet:** capture a short project-owned brief: purpose, readers, main action, brand direction, stack, scope and done condition. Recanica does not require a fixed questionnaire.
3. **Set up:** work in the project's own system. Use its parts; if one is missing, add one shared part. Do not copy components, CSS or pages from this repo.

Keeping up: `npx recanica upgrade` when `start` reports a newer version, and `npx recanica report` for status. The MCP server is optional: `claude mcp add recanica -- npx -y @recanica/mcp`.

Rules for the work itself:

- **User intent and the project brief win.** Tokens, components and decision logs are the project's source of truth.
- **Reuse the project's parts.** If a part is missing, add one part in the project's system. Do not copy code out of this repo as a house style.
- **Evidence before judgment.** A check blocks only with a reproducible problem and a concrete fix. Warnings are advice; override them with a recorded reason.
- **Check what matters:** readable text, visible focus, links, overflow, responsive behaviour, naming, reuse, and consistency within the project.
- **Brief before build.** For any page, write the purpose, reader, questions in order and what was left out. The rendered check runs at 1280px and 375px; approval of the look belongs to a person viewing the page.
- **Plain copy.** Say what happens. Check generic phrasing with `npx recanica slop --text "…"` when useful.
- **Done means verified:** `npx recanica verify --url <url>` reports DONE only when the source, copy, decision log and rendered pages all pass; then a handoff entry in `TODO.md`. If you cannot view the rendered page yourself, say so: a passing audit is evidence about measurable defects, not visual sign-off.

If `npx recanica` cannot be found, install or publish the package first. Do not fall back to copying this repo's code as a house style.

## You are working on Recanica itself

This is the method's own repo: a pnpm monorepo with `packages/cli`, `packages/mcp` and the docs site in `apps/docs`. Read [CONTRIBUTING.md](CONTRIBUTING.md) and [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md). The working rules live in `docs/ai/rules.template.md`; how they are enforced is in [docs/GOVERNANCE.md](docs/GOVERNANCE.md). Before you finish: `pnpm lint:design && pnpm lint:copy && pnpm lint:decisions && pnpm test`.

Anything that changes how a project adopts Recanica (`init`, `start`, `guard`, the generated `AGENTS.md`) must keep this file's first section true.
