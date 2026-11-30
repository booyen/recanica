# Any stack: the method stays independent of the framework

Recanica does not pick a framework for a project. It works the same way on the web, on mobile and on desktop: brief first, project-owned parts, rendered checks, recorded decisions.

The 1.x kit had React components, CSS parts and token adapters. That kit is archived outside this product. Nothing in 2.x requires a particular rendering library, class naming scheme, token package or theme.

## The principle

- The project owns colour, type, spacing, shape, motion, icon style and composition.
- Recanica supplies checks and questions, not values or parts.
- Native platform behaviour comes first; the stack's own libraries handle what the platform does not.
- A repeated element becomes a shared part in the project's system. It is named after what it is, not where it appears.

## Stack hints

`npx recanica init` and MCP `get_start` / `get_setup` give short hints. They point at the project's own files; they install no visual system.

| Stack | Hint |
|---|---|
| Next.js | Global styles and the chosen font live in the app directory; tokens and parts stay project-owned. |
| Vite / React | Global CSS lives in the entry stylesheet; the project defines its own values. |
| Tailwind v3 | The project's Tailwind theme is the source of truth; Recanica supplies no preset. |
| HTML, PHP, Python, Ruby | Define semantic values in the project's own CSS; use native HTML for interaction. |
| Vue, Svelte, Astro, Angular | Import the project's global CSS at the app entry or root layout; values stay project-owned. |
| Flutter | Use the project's theme and typography. |
| SwiftUI | Use the project's theme and fonts. |
| Jetpack Compose | Use the project's color scheme and typography. |

"Not decided yet" is a valid stack answer. Pick the stack for the product, then apply the method. Do not choose a framework because another repo has more example code.

## What is checked on every stack

Readable text, visible focus, named controls, real links, overflow at small and large widths, grouping, one primary action, plain copy, and consistency within the project. Colour, type, radius and spacing are checked only against the project's own decisions.

See the [architecture](ARCHITECTURE.md) and the [new-project guide](guides/new-project.md).
