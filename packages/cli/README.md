# recanica

Add the Recanica working method to any project.

```bash
npx recanica init
```

Detects the stack, installs the CLI and its guards, and writes a short `AGENTS.md` (plus `CLAUDE.md` importing it), `recanica.config.json`, Claude Code hooks, a pre-commit hook, CI and the two page skills. No reference kit, tokens, components or themes are installed; the project's brief, parts and decision log stay the source of truth.

```bash
npx recanica init --stack flutter --yes   # skip detection / confirmation
npx recanica init --dry-run               # show what would change
npx recanica start                        # the next step, every time
npx recanica rules                        # design rules for any LLM
npx recanica mcp                          # MCP setup for AI tools
```

## Guard the work

```bash
npx recanica check src          # objective blockers fail; advice is reported
npx recanica check src --all    # include every advisory finding
npx recanica slop src           # copy and generated-UI defaults
npx recanica slop --text "…"    # check one piece of copy
npx recanica decisions brief    # decisions in force
npx recanica decisions new --title "…"
npx recanica audit <url>        # rendered pages, needs playwright
npx recanica review <url>       # rework plan with page structures, needs playwright
```

Every page follows the same order: brief, project-owned parts, look at 1280px and 375px, check, record the decision. The old UI kit is archived outside this product.
