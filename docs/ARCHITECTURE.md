# Recanica: architecture and approach

Recanica is a method-only UI working system. It helps a project record interface decisions, build with its own parts, and check the rendered result. The project owns its brand, stack, components, layout and visual language. Two visually opposite projects can both satisfy Recanica.

The 1.x UI kit is archived outside this product. Nothing here ships a required palette, font, radius, spacing scale, button shape, page anatomy, section library or component set.

## One source for rules

| Source | Used by |
|---|---|
| `docs/ai/rules.template.md` | CLI `npx recanica rules`, MCP `get_rules`, docs AI page and generated context |
| `docs/ai/skills/**` | Files copied by `recanica init`; MCP `recanica-page` and `apply-recanica` prompts |
| `packages/cli/src/*` | Source-level and rendered checks, decision log, kickoff and review |
| `packages/mcp/scripts/build-data.mjs` | Self-contained snapshot: version, built time, site URL, rules, kickoff questions, copy rules, skills |

The snapshot deliberately contains no tokens, components, patterns, recipes, anatomy, catalog or guides. A published CLI and MCP server work without network access and without a product kit.

## The working loop

```
brief → decisions in force → project-owned parts → rendered view → checks → record
```

1. **Brief:** purpose, reader, main action, brand direction, stack, scope and done condition. Only ask what changes the next decision.
2. **Decisions:** `docs/ui/DECISIONS.md` holds decisions (`D-`) and traps (`T-`) with guards. A changed mind adds a superseding entry.
3. **Parts:** reuse the project's part; if one is missing, add one shared part in the project's system.
4. **Rendered view:** look at 1280px and 375px, and in a narrow container where it applies.
5. **Checks:** `recanica check`, `recanica audit`, `recanica review` and `recanica slop` report evidence and concrete fixes.
6. **Record:** keep non-obvious decisions and handoff notes where the next person or agent will find them.

## Boundaries

- The CLI installs only `recanica` itself, plus config, skills, hooks and CI. It does not install `@recanica/ui`, `@recanica/tokens` or `@recanica/css`.
- The MCP server exposes exactly six tools: `get_rules`, `get_start`, `get_checks`, `get_kickoff_questions`, `check_copy`, `get_setup`.
- The docs site is a Recanica project with its own config and visual decisions. The core repo does not supply its theme.
- Checks block on reproducible defects with a fix. Advisory findings stay advice and can be accepted with a recorded reason.

See [GOVERNANCE.md](GOVERNANCE.md), [STACKS.md](STACKS.md) and the [governance decisions](../ui/DECISIONS.md).
