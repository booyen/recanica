# Recanica

**A project-owned UI working method.** Recanica helps people and AI tools record interface decisions, build with the project's own parts, and check the rendered result. It ships no required kit, palette, type scale, spacing scale, component set or house look. The old UI kit is archived outside this product.

> Using Recanica in another project, or an AI tool asked to study this repo? Start in your own project:
>
> ```bash
> npx recanica start
> ```
>
> It reads the project and reports the next step. Do not copy code from this repo as a default.

## What is here

| Path | Purpose |
|---|---|
| [`packages/cli`](packages/cli) | `recanica` CLI: start, init, kickoff, rules, checks, decisions, audits and review |
| [`packages/mcp`](packages/mcp) | `@recanica/mcp`: rules, start and checks, kickoff questions, copy checks and setup for AI tools |
| [`apps/docs`](apps/docs) | Self-contained docs site; its visual decisions are site-owned |
| [`docs/ai`](docs/ai) | Rules template, skills and brief template; the source for generated AI context |
| [`docs/guides`](docs/guides) | Method-first guides: new projects, AI tools, existing sites |
| [`docs/ui/DECISIONS.md`](docs/ui/DECISIONS.md) | Decisions and traps for this repo, with guards |

## The method

1. Write a short brief: purpose, reader, the one action that matters, brand direction, stack, scope and done condition.
2. Build in the project's own system. Reuse a part; if one is missing, add one shared part and use it where it applies.
3. The rendered check runs at 1280px and 375px, and in a narrow container if it can be embedded. A person still approves the visual result; a CLI audit only measures defects.
4. Run `npx recanica verify --url <url>`: source, copy, decisions and every rendered page in one gate. Fix findings or record a reason; it reports DONE only when all pass.
5. Record non-obvious decisions and caught mistakes in `docs/ui/DECISIONS.md` with a guard.

Checks are predicates with evidence, not taste. Explicit user intent wins. Warnings never block; a blocker needs a reproducible problem and a concrete fix.

## AI tools

```bash
npx recanica rules
claude mcp add recanica -- npx -y @recanica/mcp
```

The MCP server exposes `get_rules`, `get_start`, `get_checks`, `get_kickoff_questions`, `check_copy` and `get_setup`, plus the `apply-recanica` and `recanica-page` prompts. Its snapshot is built from this repo's rules, skills, kickoff questions and copy rules.

## Develop

```bash
pnpm install
pnpm dev             # docs site at http://localhost:3100
pnpm build && pnpm typecheck
pnpm test            # CLI fixtures and MCP smoke test
pnpm lint:copy       # AI phrasing, filler and placeholder text
pnpm lint:decisions  # decision-log shape and guards
pnpm lint:design     # recanica check on the docs site only
pnpm changeset       # record a release note for CLI/MCP changes
```

See [CONTRIBUTING.md](CONTRIBUTING.md), [AGENTS.md](AGENTS.md) and [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).
