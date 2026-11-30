# Using Recanica with AI tools

Recanica is written to be read by AI tools. Four ways in, from most to least integrated:

## 1. MCP server

Gives Claude Code, Claude Desktop, Cursor and other MCP clients the method and the page skills.

```bash
claude mcp add recanica -- npx -y @recanica/mcp
```

```json
{ "mcpServers": { "recanica": { "command": "npx", "args": ["-y", "@recanica/mcp"] } } }
```

| Tool | Use |
|---|---|
| `get_rules` | Read the working rules before writing UI |
| `get_start` | First steps with a stack-neutral hint |
| `get_checks` | What each check does and how to accept an advisory finding |
| `get_kickoff_questions` | Ask the brief questions in plain words, one group at a time |
| `check_copy` | Check a piece of copy before writing it |
| `get_setup` | Add the method to a project without installing packages |

Prompts: `apply-recanica` for a brief-first rework, and `recanica-page` for a page brief or an explanation of an existing page. The server serves no tokens, components, patterns, recipes or catalog.

## 2. Rules file in the project

```bash
npx recanica rules
```

The output comes from `docs/ai/rules.template.md`, the same source as the MCP server and the CLI's `AGENTS.md`. Put it where the tool reads project instructions; keep the generated `AGENTS.md` short.

## 3. Skills copied by init

`npx recanica init` writes `.claude/skills/recanica-page` and `.claude/skills/recanica-kickoff`. Use the page skill for any new page or redesign: brief first, project-owned parts, look at 1280px and 375px, check, record decisions.

## 4. CLI checks

```bash
npx recanica start
npx recanica check src
npx recanica audit http://localhost:3000
npx recanica review http://localhost:3000 --crawl
npx recanica slop --text "…"
```

An AI tool should not guess what done means. Run the checks, report the evidence, and record decisions in the project's log. An advisory can be kept with a reason; a blocking finding needs a fix.

See the [new-project guide](new-project.md).
