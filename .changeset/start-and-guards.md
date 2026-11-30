---
"recanica": minor
"@recanica/mcp": minor
"@recanica/ui": minor
---

One start point and automatic guards. `npx recanica start` tells every project and agent the next step (init, kickoff or build). `npx recanica guard` checks the files you changed; `init` now installs it as a Claude Code Stop hook, a SessionStart hook and a git pre-commit hook, and adds `recanica` as a dev dependency. The MCP server sends the start instructions when a tool connects. `@recanica/ui` is now published.
