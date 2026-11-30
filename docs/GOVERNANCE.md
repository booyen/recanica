# Keeping the work checked

Two separate jobs:

1. **Inside this repo**: nothing ships with broken layout, dead links or inconsistent reference parts.
2. **In projects that use Recanica**: the project's own decisions stay visible, whether a person or an AI wrote the code.

Both use the same rules (`docs/ai/rules.template.md`) and the same checks. The rules are written once and turned into checks. Visual values are not part of the fixed rules; the project owns them.

## 1. Inside this repo: the quality gate

Every pull request runs these in CI (`.github/workflows/ci.yml`). Each one catches a different kind of mistake.

| Check | Command | Catches |
|---|---|---|
| Tokens in sync | `pnpm tokens:check` | Generated CSS/Flutter/Swift/Compose tokens out of date with the JSON source |
| Token use | `pnpm lint:design` | Values that bypass the project's token layer (`recanica check`) |
| Copy lint | `pnpm lint:copy` | AI jargon, clichés, assistant voice, placeholder text (see `docs/COPY_AUDIT.md`) |
| Types and build | `pnpm typecheck && pnpm build` | Broken APIs, missing imports, pages that don't build |
| Package tests | `pnpm test` | CLI `init` and `check` on fixture projects for every stack; MCP server smoke test |
| Layout audit | `pnpm test:layout` | Every page at 375px, 900px and 1280px: page overflow, clipped text, stretched rows, runtime errors |
| Demo coverage | `pnpm test:audit` | A component, pattern, block or web section in the catalog that no demo shows |
| Consistency | `pnpm test:audit` | The same reference component rendered differently on one page; AI jargon in visible text |
| Component QA | `pnpm test:qa` | Every component at 240px, 400px and full width (`/qa/<slug>`): spills, overlap, labels that become unreadable, runtime errors, plus a screenshot per component |
| Accessibility audit | `pnpm test:audit` | Unnamed controls, tap targets under 24px (WCAG 2.5.8), unlabelled fields, duplicate ids |
| Link check | `pnpm test:audit` | Links that 404, and dead `#` links |
| Visual regression | `pnpm test:visual` | Unintended visual changes (screenshot diff) |

The layout audit is generated from `lib/catalog.json`, so a new component or page gets checked without anyone adding it to the test.

### What a reviewer still looks at

Automated checks catch rule breaks. They don't judge taste. Each PR description answers the checklist in `.github/pull_request_template.md`:

- **Narrow container:** did you view the change inside a narrow container (e.g. a 360px card), not just a narrow window?
- **Task:** is the main action clear, and is anything there that could be removed?
- **Copy:** are the words specific (numbers, real nouns), with no filler?
- **Docs:** if you added something to the kit, is it in the catalog, the docs, and a demo?

## 2. In other projects: keeping decisions visible

A project picks up Recanica with `npx recanica init`, then runs the kickoff questionnaire. That sets up these layers of checking.

**1. The rules travel with the code**

`init` writes the rules into `AGENTS.md`, and `CLAUDE.md` points to it. Every AI coding tool reads that file before writing UI. The rules include the **mockup-first workflow**:
1. Ask what the page is for.
2. Mock it up from existing patterns.
3. Review with the user: keep / change / remove.
4. Build.
5. Check.

The MCP server (`@recanica/mcp`) serves the same rules live, along with tokens, component source and page recipes.

**2. Tokens instead of values**

A project sets colours, radii, spacing and type in its own tokens. If it uses the optional kit, semantic names such as `bg-card` and `text-muted-foreground` let one change propagate; a literal such as `#1a1a1a` bypasses that layer, and `recanica check` flags it.

**3. `npx recanica check` and `npx recanica audit`**

`check` reads source code. `audit` loads the running site in a browser at 375/900/1280px and applies the same layout, consistency, copy and accessibility checks this repo uses (`npx recanica audit http://localhost:3000 --crawl`). Run both in CI.


The guard. Run it in CI or a pre-commit hook:

```bash
npx recanica check src            # exit 1 on errors
npx recanica check src --all      # include reported findings (vague copy, layout risks)
npx recanica check --json         # for tooling
```

| Rule | Level | Example it flags |
|---|---|---|
| `hard-coded-color` | error | a literal colour that bypasses the project's token layer |
| `self-reference` | error | `--ring: var(--ring)` |
| `copy` | error / warn | "seamless", "cutting-edge", "lorem ipsum" / "unlock", "robust" |

Visual values are not fixed rules. A project records its own choices in the decision log and config.
| `kickoff` | warn | a project with `recanica.config.json` but no kickoff recorded |
| `D-###` / `T-###` | warn / error | a pattern guard from the project's decision log (decisions report, traps fail) |

**4. `npx recanica slop`: the copy checker**

Copy tells (jargon, hype, assistant voice, placeholder data) and generic interaction defaults in one report. `--text "…"` (or stdin, or MCP `check_copy`) checks a
single piece of copy, so an agent can check its own words before writing them. It finds generic phrasing; it can't judge
whether copy is specific to the reader.

**5. The kickoff questionnaire and the project's settings**

`npx recanica kickoff` asks a person the start-of-project questions (agents: `--questions`, then `--answers file.json`) and
writes the answers into `recanica.config.json`:

```json
{
  "project": { "role": "guest", "flexibility": "guided", "stack": "unknown", "surfaces": ["app", "email"] },
  "scope": { "owns": ["src/components/**", "src/styles/**"] },
  "zones": [{ "files": "src/campaigns/**", "flexibility": "open", "reason": "Art-directed per launch" }]
}
```

| Setting | What it changes |
|---|---|
| `flexibility: locked` | Reuse and structure checks are must. Deviations need a decision-log entry. |
| `flexibility: guided` (default) | Reuse and structure checks are must; style findings are reported, allowable with a reason. |
| `flexibility: open` | Findings are reported, not enforced. The project owns composition and style. |
| always fixed | `self-reference` and reproducible accessibility, link and layout findings. |
| `zones` | The same presets for one area (a campaign folder looser than the app). |
| `scope.owns` (guest) | Findings inside these paths block the build; outside them they're advisory and listed for `docs/ui/PROPOSALS.md`. |
| `rules` | Per-rule level; beats everything above. |

**6. The decision log: `docs/ui/DECISIONS.md`**

`D-` entries are UI/UX decisions; `T-` entries are traps (mistakes already caught). Each has a guard: `rule:<id>`,
`pattern:/regex/ in <glob>`, `test:<path>` or `review`. Pattern guards run inside `recanica check`, so a trap fails the build
if it comes back. `recanica decisions lint` (CI) rejects entries without a reason or alternatives, vague reasons ("better
UX"), unknown rules, missing tests, traps guarded only by review, broken supersede chains and slop in the entries themselves.
`recanica decisions brief` prints what's in force for the start of a task; `recanica decisions new` appends an entry.

**Exceptions are explicit and reviewable**

- **On one line:** add a comment containing `recanica-ignore: <reason>`. Use it for things like `<meta name="theme-color">`, which must be a literal.
- **For a whole area:** list paths in `recanica.config.json`:

  ```json
  { "ignore": ["emails/**"], "rules": { "copy": "warn" } }
  ```

Email HTML is the usual case, because email clients don't support CSS variables. This repo's own `recanica.config.json` shows that exception.

### Each project keeps its own values

Recanica does not ship a visual identity. The project owns these decisions and records them:

- **Colour and theme:** set the palette, brand colour and default scheme in the project's tokens. Check contrast for text and controls.
- **Type:** set `--font-sans`, sizes and weights to fit the project's reading and interface needs.
- **Shape and spacing:** set radii, spacing and layout tokens; keep them consistent within the project.
- **Copy and locale:** write for the reader, with real nouns and numbers. Malaysian defaults (RM, SST, DD/MM/YYYY) can be swapped.
- **Rule toggles:** `recanica.config.json` can turn a rule off for that project. Because the change is in a committed file, it shows up in code review.

## Adding something to Recanica

See [CONTRIBUTING.md](../CONTRIBUTING.md). In short: one entry in `apps/docs/lib/catalog.json` feeds the docs, registry,
MCP server, `/llms.txt`, the layout audit and the coverage test, so a new item that has no demo fails CI.
