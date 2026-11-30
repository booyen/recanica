# Adopting Recanica on an existing site

Recanica does not require a colour swap. This guide is the order
that worked on a live product (a browser studio + marketing site + server-rendered library):
a token layer across every page in one pass, then the checks, then page-by-page rework where the evidence shows a problem.

## 1. Bring Recanica in

Recanica is on npm (`recanica`, `@recanica/*`). In the project's root:

```bash
npx recanica init --yes
npx recanica start
```

- `init` detects the stack, installs `@recanica/*`, adds `recanica` as a dev dependency, wires the CSS,
  writes the Recanica section of `AGENTS.md` (the rest of the file is kept), `CLAUDE.md` and `recanica.config.json`,
  and turns on the guards: Claude Code Stop and SessionStart hooks, a git pre-commit hook and CI.
- **The UI is only part of the build** (someone else owns routing, data, the backend):
  `npx recanica init --yes --role guest --owns "src/ui/**,src/styles/**"`. Findings outside those paths are advice, never failures.
- `start` says what's still missing, usually the kickoff questions. Answer them once.
- AI tools: `claude mcp add recanica -- npx -y @recanica/mcp`.
- **React components need React 19.** On React 18, start with the framework-free `rc-*`
  classes and the tokens (`--stack html`), and upgrade React before swapping components.
- **Moving off the old git submodule** (`vendor/recanica`): run `init` as above, change imports and stylesheet
  paths to `@recanica/...`, then `git rm vendor/recanica`.

The guard checks only the files you change, so existing slop doesn't block you all at once: old pages get flagged as
you touch them. To see it all up front: `npx recanica check src` and `npx recanica slop src`
(the list is [docs/SLOP.md](../SLOP.md)). For the whole picture in one page: `npx recanica report --url http://localhost:3000`.

Already on Recanica and a new version is out? `npx recanica upgrade`, then `npx recanica report` to see what the new rules find.

## 2. Map the old variables (base layer)

Most existing sites have their own names (`--bg`, `--fg`, `--line`, `--muted` …). Point them
at the project's semantic tokens so the old rules keep working. If you use the optional kit, its names are one example:

```css
:root {
  --bg: var(--background);
  --fg: var(--foreground);
  --line: var(--border);
  --hair: var(--border);
}
```

Three traps:

- **Never define a variable from itself.** If the old name is the same as Recanica's
  (`--ring`, `--card`), delete the old line; `--ring: var(--ring)` is invalid and silently
  disables every rule that uses it (focus rings, card backgrounds). `recanica check` flags it.
- **Never reuse a semantic name with another meaning.** An old `--muted` that meant *grey
  text* collides with Recanica's `--muted` (a *background*). Rename the old one or use
  `--muted-foreground`.
- **Hard-coded greys and whites** inside rules (`#000`, `#fff`, `#1f1f1f`) need mapping
  one by one: dark fills to `--primary`, light fills to `--card`, text to `--foreground` /
  `--muted-foreground`, lines to `--border`. Text that sits on images or artwork stays white.

Also in the base layer: the project's font (`--font-sans`), type weights, shape and colour scheme in its own tokens, and the stylesheets linked in the page `<head>` (not as an `@import` chain) so the page never paints unstyled. Check contrast for text and controls after any palette change.

## 3. Record what is deliberate

Some colour is content, not interface: artwork, product imagery, or an accent the project
chose. Record it once, with a reason, so the checks report only real problems:

```json
{
  "allow": [
    { "rule": "gradient", "file": "src/art/**", "reason": "Gradient artwork is the product" },
    { "rule": "spec-color", "path": "/", "reason": "The hero's coloured words are artwork, not an interface token" }
  ],
  "ignore": ["**/*.test.ts", "src/data/palettes.ts"]
}
```

`file` globs apply to `recanica check` (source files); `path` globs apply to `audit` and
`review` (page URLs). Must-rules can't be allowed away.

## 4. Measure, then rework page by page

1. `recanica check src` for the code, `recanica review <url> --crawl` for every page at
   375 / 900 / 1280 px. Work from findings that have a concrete fix.
2. **Quick wins first**, across all pages at once: visible focus, the current page marked in
   the nav, vague words, text that is too small, tables that overflow on phones, reading width.
3. **Then rework** the weakest pages: mockup, owner review (keep / change / remove), rebuild
   from the project's parts. Narrow blocks either fill the column or centre as one unit;
   headings don't end on a lone word.
