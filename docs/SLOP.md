# The AI-slop list

The defaults generated UI falls back to, and what Recanica does instead. `recanica check`, `slop` and `guard` catch the ones marked *code* on every change (the Claude Code Stop hook and the pre-commit hook run them). `recanica audit` catches the *page* ones on the rendered page. The *review* ones need a person.

A deliberate exception gets `recanica-ignore: <reason>` on the line, so the reason is in the diff.

## Headers and labels

| Slop | Instead | Caught |
|---|---|---|
| Small text above a heading (an eyebrow: “Features”, “Pricing”, “Overview”) | Delete it. The heading already says it. Keep one only when it adds a fact the heading doesn't (a date, a status, where you are), at most once per page. | code |
| Numbers as decoration: 01, 02, 03 on sections, cards, features or calls to action | Drop the numbers. Number only a real sequence people follow (steps of a process), start at 1, not 01, and use the Steps part. | code, fails |
| Legal-style section signs in headings and subtitles: §3, § 4 | Use the heading itself. People don't navigate a product page by section number. | code, fails |
| Pills and labels inside headings and table headers (“New”, “Beta”, “Pro”, counts) | Remove it. A heading names the thing; a table header names the column. Put real status in the row it belongs to. | code, fails |
| Pills on everything: categories, metadata and labels all drawn as badges | A badge is only for status that changes (Paid, Overdue). Categories and metadata are plain muted text. The page audit also counts them on screen (limit 8). | code |
| Title Case On Every Heading And Button | Sentence case. Capitals only for names. | code |

## Layout and navigation

| Slop | Instead | Caught |
|---|---|---|
| A row of pills used to filter a table or list | Use Tabs for two to five views, a Select or filter menu for more, ToggleGroup for on/off filters. They show the current state and work with the keyboard. | code |
| Everything on one page: every section, table, form and setting stacked in one scroll | One page, one job. Move details to a details page, a focused task to a Dialog or Sheet, related views into Tabs. | code |
| Everything centred: hero, headings, body text and buttons | Left-align text people read. Centre only a short hero or an empty state. | code |
| The default hero: big centred headline, one-line subtitle, two equal buttons (“Get started”, “Learn more”), a blob behind | Lead with what the product does for this reader, one primary action, and real proof (a screenshot, a number with a source). | review |
| Three or four identical cards in a row (icon, title, two lines), repeated section after section | Use the shape the content needs: a list, a table, a comparison, one strong example. Cards only for things people pick or open. | review |
| A card around every paragraph, cards inside cards | Stack surfaces in layer order (background → panel → card). Text sits on the surface; it doesn't need its own box. | page |

## Surfaces and colour

| Slop | Instead | Caught |
|---|---|---|
| A coloured or thick stripe on one side of a card, alert, pop-up, modal or guide | No one-sided borders. Surfaces get the hairline border all round; status is said in words and an icon, colour only on the status itself. | code, fails |
| An icon in a tinted circle or square above every heading or feature | Use the icon inline at 16px in currentColor, or no icon. An icon earns its place when it helps someone find something. | code |
| Gradients: purple-to-blue heroes and buttons, gradient text, rainbow borders | Flat surfaces and one brand colour, used once where it matters. | code |
| Glass cards, glows, neon accents on black, blur blobs behind the hero | Depth from stacked surfaces and hairline borders. Shadows only on floating layers (menus, dialogs, toasts). | code |
| Emoji as icons, bullets or heading prefixes (🚀 ✨ 💡), and the sparkle icon for anything AI | A lucide icon for the action, or nothing. | code |
| Decorative sparklines and mini charts with made-up data; a status dot on every row | Show a chart only with real data and a question it answers. Status dots only where status changes. | review |

## Motion

| Slop | Instead | Caught |
|---|---|---|
| transition-all on everything | Animate only the property that changes (colors, opacity, transform), 150 to 300ms. | code |
| Everything fades or slides up as you scroll | Content is just there. Motion explains a change someone made. | code |
| Every card and image zooms on hover | A hover state changes colour or border. Zoom only where the image itself is the thing being inspected. | code |
| Bouncing arrows, pulsing dots, spinning rings that mean nothing | Looping motion only for loading (Skeleton, Spinner). | code |

## Copy and content

| Slop | Instead | Caught |
|---|---|---|
| AI phrasing: seamless, unlock, elevate, leverage, empower, the power of, not just X it's Y, whether you're | Say what happens, with a number or a real noun. Check your words: npx recanica slop --text "…". | code, fails |
| The same vague buttons everywhere: Learn more, Get started, Read more, Try now | Name the action: Create invoice, See pricing, Book a demo. | code |
| Round-number proof: 10,000+ users, 99.9% uptime, 100% satisfaction, testimonials with no name | Use a real number with its source, a named customer, or nothing. | code |
| Placeholders left in: Lorem ipsum, John Doe, Acme, (555) numbers, “Coming soon”, “Vite + React” | Realistic local data (names, MYR amounts, real places) or remove the block. | code, fails |
| Throat-clearing: “Welcome to our platform”, “We're excited to…” | Start with what the reader came for. | code, fails |
| Status, request or report framing on a page that isn't a report (PMO language, “requested by”, progress summaries on a design system page) | Write the page for its reader and its job. Process belongs in the tracker. | review |
| Things that look clickable but do nothing: href="#", buttons with no handler, fake search boxes | Build it or remove it. The page audit fails dead links. | page, fails |

