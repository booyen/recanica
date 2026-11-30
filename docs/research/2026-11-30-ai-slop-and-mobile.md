# Research note: AI slop and stack neutrality

2026-11-30. Why: projects kept falling back to generated copy and generated UI structure even after reading the rules. This note records the inputs behind the current checks and the reason the method stays stack-neutral.

Most sources are practitioner posts, not studies. Treat them as heuristics. Platform documentation from Apple, Google and the W3C is authoritative for accessibility and native behaviour. One academic study of 120 interfaces from AI UI tools found the largest gaps were functional: missing states and behaviour, not visual polish.

## Two kinds of slop

- **Common:** visible at a glance and quick to fix. Mostly catchable by pattern with `recanica check`, `slop` and `review`.
- **Deep:** the page looks fine but is built around the wrong decisions. Needs the page brief, measured review and a person. A regular expression finds only part of it.

## Website

Common findings: small text used as section labels, round-number proof, vague buttons, repeated cards, generic claims, dead links and decorative effects that cover the main action. These are in [SLOP.md](../SLOP.md) with the fix for each.

Deep findings: sections stacked because that was the default, width decided per element instead of per column, data shape shown instead of the reader's questions, and a main action placed after everything else. `recanica review` measures what it can; the brief and the user agreement cover the rest.

## Mobile and other stacks

The same responsibilities hold on every platform: readable text, visible focus, named controls, real destinations, states for empty and error cases, and content that fits at small and large widths. What changes is the platform's own behaviour and layout primitives.

The method does not define a mobile design system. It asks the project to decide its own values and parts, then verify them. A token package or component set for a new stack would be a product decision outside this core repo, not an implicit step in Recanica.

## Consequence for 2.x

Keep the core small: rules, skills, CLI, MCP, checks, proof and a self-contained docs site. Serve no catalog, patterns, recipes or token formats from the MCP server. Let the docs site own its look, and let each project own its UI.
