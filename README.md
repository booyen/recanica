# Recanica

**A skill-first UI engineering method.** Recanica helps a project make its interface decisions, record them, and check the result. The look belongs to the project; the components, tokens, patterns and page recipes in this repo are optional reference material.

> **Using Recanica in a project, or an AI agent asked to "study", "follow" or "use this repo as a reference"?** Don't copy code from here. Read [AGENTS.md](AGENTS.md), then run this in your project. It tells you the next step every time:
>
> ```bash
> npx recanica start
> ```

| Package | What |
|---|---|
| [`@recanica/tokens`](packages/tokens) | W3C design tokens → CSS, Tailwind v3/v4, JS/TS, Flutter, SwiftUI, Compose, Figma |
| [`@recanica/ui`](packages/ui) | Optional React reference components (Radix + Tailwind v4) |
| [`@recanica/css`](packages/css) | Framework-free `rc-*` classes for plain HTML / PHP / Python / Ruby |
| [`@recanica/mcp`](packages/mcp) | MCP server: rules, tokens, reference components and patterns for AI tools |
| [`recanica`](packages/cli) | `npx recanica init`: detects your stack and sets up the project's rules and checks |

Also:
- the [docs site](apps/docs), with reference components, patterns, web sections and page recipes
- a **sample website** (`/site`)
- a **clickable dashboard demo** (`/demo`), with page types, a live UI kit, forms and a patterns gallery
- a customer portal
- [starter templates](templates) and [guides](docs/guides)
- [governance](docs/GOVERNANCE.md): kickoff, flexibility, guest scope, the decision log and the checks
- the [copy audit](docs/COPY_AUDIT.md)
- the [AI-slop list](docs/SLOP.md): copy and interaction defaults to avoid, and what to do instead

## Quick start

```bash
npx recanica start                             # always first: says the next step (init, kickoff or build)
npx recanica init                              # any project, any stack (add --role guest --owns "src/ui/**" inside a bigger build)
npx recanica kickoff                           # the start-of-project questions: role, scope, stack, flexibility, done
npx recanica check src                         # check the project's UI work (CI / pre-commit)
npx recanica slop src                          # copy check: vague phrasing and generated-UI defaults
npx recanica decisions brief                   # the UI/UX decisions and traps in force
claude mcp add recanica -- npx -y @recanica/mcp   # AI tools
```

Recanica isn't tied to a framework. Use the parts and tokens that fit the project, or apply the method with your own components. React is one adapter for the optional kit. See [docs/STACKS.md](docs/STACKS.md).

## Develop

```bash
pnpm install
pnpm dev            # docs at http://localhost:3100
pnpm build && pnpm typecheck
pnpm test           # CLI fixtures + MCP smoke
pnpm test:layout    # layout audit on every page (375 / 900 / 1280px)
pnpm test:visual    # screenshot regression
pnpm lint:copy      # AI-jargon / placeholder copy check
pnpm lint:design    # recanica check on our own code
pnpm tokens         # rebuild generated tokens after editing packages/tokens/tokens/*.json
```

See [CONTRIBUTING.md](CONTRIBUTING.md) and [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).
