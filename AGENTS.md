# Recanica: start here

Read this first, whoever you are and however you got here: a GitHub link, "study this repo", "use this as a reference", "follow Recanica", a clone, a submodule or the docs site. They all start at the same point.

## You were sent here to use Recanica in another project

Recanica is installed, not studied. Don't read this repo to learn the style and then write your own components: that is the failure this file exists to stop. Go back to **your** project and run:

```bash
npx recanica start
```

It looks at the project and tells you the next step, every time:

1. **Not set up yet:** `npx recanica init`. It installs the parts for the stack, writes the project's `AGENTS.md`, and turns on the guards: a Claude Code Stop hook, a pre-commit hook and CI. Inside a bigger build, add `--role guest --owns "src/ui/**"`.
2. **No kickoff yet:** ask the human the kickoff questions (`npx recanica kickoff --questions`), then record them with `npx recanica kickoff --answers <file>`. No pages before this.
3. **Set up:** build pages from the installed parts, following the decisions it prints and the project's `AGENTS.md`.

Keeping up: `npx recanica upgrade` when `start` says a newer Recanica is out, and `npx recanica report` for the project's status.

Then, for any AI tool: `claude mcp add recanica -- npx -y @recanica/mcp` gives you the rules, components, patterns and page anatomy on demand.

Rules for the work itself:

- **Use the installed parts.** `@recanica/ui` (React) or the `rc-*` classes from `@recanica/css` (any other stack). Never copy components, CSS or pages out of this repo or the docs, and never write your own version of a part that exists. A missing part is added to Recanica, not improvised in the project.
- **Show only what the reader needs.** No badge, pill, label, eyebrow or button that doesn't carry information or an action. A design system page, a product page or a dashboard is not a status report: no request, PMO or progress framing unless the page really is a report.
- **Spacing comes from the container** and the rhythm tokens. No pixel values, no margins on blocks.
- **Calm:** no gradients, glass, glows, emoji icons or hard-coded colours. One brand colour (`--brand`). Light and regular type.
- **No AI slop.** The full list, with what to do instead, is [docs/SLOP.md](docs/SLOP.md) (`npx recanica slop --list`). The guards check it on every change: no eyebrows, no 01/02/03 or § numbering, no pills in headings or table headers, Tabs or Select instead of pill filters, no one-sided borders on cards, alerts or dialogs, details on their own page or in a Dialog.
- **Plain copy.** No AI phrasing. Check your own words: `npx recanica slop --text "…"`.
- **Done means the guards pass:** `npx recanica check` and `npx recanica slop` on the files you changed, and the page looked at in a browser at 375 and 1280px.

If `npx recanica` can't be found, Recanica hasn't been published to npm yet. Stop and tell the human; don't fall back to copying code from this repo.

## You are working on Recanica itself

This is the framework's own repo (pnpm monorepo: `packages/tokens`, `ui`, `css`, `mcp`, `cli`, and the docs site in `apps/docs`). Read [CONTRIBUTING.md](CONTRIBUTING.md) and [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md). The rules live in `docs/ai/rules.template.md`; how they're enforced is in [docs/GOVERNANCE.md](docs/GOVERNANCE.md). Before you finish: `pnpm lint:design && pnpm lint:copy && pnpm test`.

Anything that changes how a project adopts Recanica (`init`, `start`, `guard`, the generated `AGENTS.md`) must keep this file's first section true.
