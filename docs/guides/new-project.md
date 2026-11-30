# Starting a new project with Recanica

The same order every time, for people and AI tools. Recanica is a method: use the project's own system, record decisions, and check the result.

## 1. Create the app

Use the stack's own starter (`npx create-next-app@latest`, `npm create vite@latest`, `flutter create`, or the equivalent). Commit once so the checks have a baseline. There is no Recanica template to copy.

## 2. Add the method

```bash
npx recanica start
```

On a project that is not set up yet, `start` points to:

```bash
npx recanica init
```

`init` detects the stack and writes:

| File | What it does |
|---|---|
| `AGENTS.md`, `CLAUDE.md` | Short working rules for every AI tool |
| `.claude/skills/recanica-page`, `.claude/skills/recanica-kickoff` | Page and kickoff skills |
| `recanica.config.json` | Rule levels, scope and accepted exceptions |
| `.claude/settings.json` | SessionStart (`recanica start`) and Stop (`recanica guard`) hooks |
| `.githooks/pre-commit` or `.husky/pre-commit` | Must-fix findings stop a commit |
| `.github/workflows/recanica.yml` | The same checks in CI |

It installs only `recanica` itself. No token package, component set, theme, CSS file or template is added. Inside a bigger build, use `npx recanica init --role guest --owns "src/ui/**"` so findings outside the UI scope stay advisory.

## 3. Capture the brief

Ask only what changes the next decision: purpose, readers, the main action, brand direction, stack, scope and done condition. `npx recanica kickoff` is an optional helper; it writes config, a readable record and the first decisions.

## 4. Build in the project's system

Before the first page, name the repeated elements and decide which become shared parts. Record that as a decision. Reuse a part; if one is missing, add one shared part and use it where it applies. Name parts after what they are. Visual values come from the project's brief and tokens, not from Recanica.

## 5. Do the work page by page

For each page: write the brief from `docs/pages/<route>.md`, show it, agree it, then build. Look at the rendered page at 1280px and 375px, and in a narrow container where it applies. Check against the brief before moving on.

## 6. Check and record

```bash
npx recanica check <files>
npx recanica audit <url>
npx recanica slop <files>
npx recanica decisions brief
```

Fix must-findings. Accept a should-finding only with a written reason in `recanica.config.json` "allow". Record new decisions and traps with `npx recanica decisions new`; give each a guard so it can be checked later.

See the [AI guide](ai.md) and [adopting an existing site](migrate-existing.md).
