# Recanica guides

Recanica is a skill-first UI engineering method. The optional component kit is available for these stacks:

| Stack | Guide | What you get |
|---|---|---|
| Next.js + Tailwind v4 | [setup-nextjs.md](setup-nextjs.md) | Tokens and optional React components, patterns & blocks |
| Vite / React + Tailwind v4 | [setup-vite-react.md](setup-vite-react.md) | Same as above |
| Tailwind v3 (any framework) | [setup-tailwind-v3.md](setup-tailwind-v3.md) | Tokens via preset; build your own components |
| Plain HTML / WordPress / Laravel / Django / Rails | [setup-html.md](setup-html.md) | `@recanica/css` with `rc-*` classes |
| Vue / Nuxt, Svelte / SvelteKit, Astro, Angular | [../STACKS.md](../STACKS.md) | `@recanica/css` wired by `recanica init`; `rc-*` parts in your templates |
| Stack not decided yet | [../STACKS.md](../STACKS.md) | Start CSS-first (`templates/vite-html`); nothing to rewrite later |
| Flutter | [setup-flutter.md](setup-flutter.md) | `recanicaTheme()` + color/space/type constants |
| SwiftUI (iOS) | [setup-swiftui.md](setup-swiftui.md) | `Recanica.Colors`, radius, spacing, type |
| Jetpack Compose (Android) | [setup-compose.md](setup-compose.md) | `recanicaColorScheme()` + constants |
| Figma | [setup-figma.md](setup-figma.md) | Variables via Tokens Studio |
| AI tools (Claude Code, Cursor, …) | [ai.md](ai.md) | MCP server, rules file, prompts, llms.txt |
| A new project (any stack) | [new-project.md](new-project.md) | The order every time: create, `init`, kickoff, hand to the AI, build with the guards on |
| An existing site (any stack) | [migrate-existing.md](migrate-existing.md) | Adopting Recanica on a live product: mapping, checks, page-by-page rework |

Fastest path for any web project:

```bash
npx recanica init
```

The CLI detects your stack, installs the parts you choose, wires the CSS and writes an `AGENTS.md` with the project's rules.
Then run `npx recanica kickoff`: the start-of-project questionnaire.
