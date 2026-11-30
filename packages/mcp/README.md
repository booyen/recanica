# @recanica/mcp

MCP server that gives AI coding tools the Recanica working method: rules, start and checks, kickoff questions, copy checks and setup. It serves no kit, token formats, components, patterns or recipes.

```bash
claude mcp add recanica -- npx -y @recanica/mcp
```

```json
{ "mcpServers": { "recanica": { "command": "npx", "args": ["-y", "@recanica/mcp"] } } }
```

| Tool | Returns |
|---|---|
| `get_rules` | The working rules from `docs/ai/rules.template.md` |
| `get_start` | First steps and a stack-neutral hint |
| `get_checks` | What each CLI check does and how to record an accepted deviation |
| `get_kickoff_questions` | Plain-language project brief questions with fixed options |
| `check_copy` | Generic phrasing and placeholder text in a piece of copy |
| `get_setup` | How to add the method without installing reference packages |

Prompts: `apply-recanica` (brief-first rework) and `recanica-page` (page brief and rendered checks).

The snapshot is built from this repo with `pnpm --filter @recanica/mcp build`; no network access is needed at runtime.
