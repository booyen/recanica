# Using Recanica with AI tools

Recanica is built to be read by LLMs. Four ways in, from most to least integrated:

## 1. MCP server (recommended)

Gives Claude Code, Claude Desktop, Cursor, Windsurf and others live access to rules, tokens, component source and patterns.

```bash
# Claude Code
claude mcp add recanica -- npx -y @recanica/mcp
```

```json
// Cursor / Claude Desktop / others: mcpServers
{ "recanica": { "command": "npx", "args": ["-y", "@recanica/mcp"] } }
```

Tools: `get_rules`, `get_tokens(format)`, `list_components`, `get_component(name)`, `list_patterns(kind, category)`, `get_pattern(name)`,
`get_recipe(page)`, `get_page_library`, `search(query)`, `get_setup(stack)`. Prompt: `apply-recanica`.

Typical requests that work well once the server is connected:
- "Build our pricing page with Recanica." → the agent calls `get_recipe`, then `get_pattern` for each section.
- "Add a team & roles page to the dashboard." → `get_page_library`, then the matching demo/pattern source.

## 2. Rules file in the project

`npx recanica init` writes `AGENTS.md` (read by Codex, Cursor, Claude Code via CLAUDE.md import, and others) containing the
project's rules and decisions. Every AI session in that repo then follows them.

## 3. Copy-paste prompts

The docs page `/docs/ai` has prompts for: apply Recanica to a project · rules only (any stack) · build a screen ·
audit UI · rules file. Each embeds the current rules and token reference; replace the token values with your project's own.

## 4. llms.txt

`/llms.txt` (index) and `/llms-full.txt` (everything in one file) on the docs site, for tools that fetch them.
