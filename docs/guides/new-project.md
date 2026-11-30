# Starting a new project with Recanica

The same order every time, for people and AI tools. Don't share the Recanica repo and ask the AI to "study" it: it learns the look and writes its own components. Install Recanica instead, and let the guards hold the line.

## 1. Create the app

Use the stack's own starter (`npx create-next-app@latest`, `npm create vite@latest`, `flutter create`, …), or copy one from [templates](../../templates). Commit once so the guards have a baseline.

## 2. Install Recanica

```bash
npx recanica init --yes
```

This installs the parts for the stack and writes:

| File | What it does |
|---|---|
| `AGENTS.md`, `CLAUDE.md` | The rules every AI tool reads, kept short |
| `recanica.config.json` | How strict the checks are; kickoff answers; accepted exceptions |
| `.claude/settings.json` | SessionStart hook (`recanica start`) and Stop hook (`recanica guard`): Claude can't finish a turn while the files it changed break the rules |
| `.githooks/pre-commit` | Must-fix findings stop the commit, for any tool or person |
| `.github/workflows/recanica.yml` | The same checks in CI |
| `.claude/skills/` | The kickoff and page skills |

Connect the MCP server so the AI can look up rules, components and page types:

```bash
claude mcp add recanica -- npx -y @recanica/mcp
```

## 3. Kickoff

```bash
npx recanica kickoff
```

The start-of-project questions: who it's for, your role (owner, or guest in someone else's build), how strict, which surfaces, what "done" means. The answers are saved in `recanica.config.json` and `docs/ui/KICKOFF.md`. No pages before this.

## 4. Hand it to the AI

Open the project in Claude Code (or any AI tool) and start with this:

> This project uses Recanica. Run `npx recanica start` and follow what it says. Build every page from the installed Recanica parts, never your own versions, and nothing copied from the Recanica repo. For each page, write the brief first (the recanica-page skill), build it, then look at it at 375 and 1280px. Before you finish, `npx recanica check` and `npx recanica slop` must pass.

You don't need to repeat it: the SessionStart hook runs `recanica start` in every new session, and the Stop hook checks every turn.

## 5. While building

- `npx recanica decisions brief`: the UI decisions in force. Record new ones with `npx recanica decisions new --title "…"`.
- `npx recanica slop --list`: the AI-slop list and what to do instead ([docs/SLOP.md](../SLOP.md)).
- `npx recanica audit http://localhost:3000`: the rendered page at 375 / 900 / 1280px (dead links, overflow, wrapped labels, too many badges).
- A deliberate exception gets `recanica-ignore: <reason>` on the line, so the reason shows in review.

## Staying consistent

- **Every AI session** starts with `recanica start`, which also says when a newer Recanica is out.
- **Every AI turn** ends with `recanica guard`: the changed files are checked, and when the dev server is running the changed pages are opened at 375 and 1280px too. Set `"devUrl": "http://localhost:3000"` in `recanica.config.json` if your server isn't on the usual port. Needs Playwright in the project (`npm i -D playwright && npx playwright install chromium`).
- **Every commit and push**: the pre-commit hook and CI.
- **New Recanica version**: `npx recanica upgrade` updates the packages and refreshes `AGENTS.md`, skills and hooks. Your own config is kept.
- **Once a week, or in CI**: `npx recanica report --url http://localhost:3000` gives the project's status (on track, needs attention, off track) and what to fix next.

## Mobile

Flutter, SwiftUI and Compose get the tokens and theme today (`init` detects them). Mobile components, patterns and mobile slop checks are the next piece of work; see [docs/research/2026-11-30-ai-slop-and-mobile.md](../research/2026-11-30-ai-slop-and-mobile.md).
