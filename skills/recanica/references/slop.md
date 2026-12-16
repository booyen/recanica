# AI slop: the common defaults, and what to do instead

“Slop” is a default nobody chose: the first thing a model reaches for, repeated across thousands of pages until readers recognise it. A default is not wrong in itself; **using it without a reason is**. Check each one against the brief, the brand and the studied references. If it is supported, keep it and name it in `DESIGN.md` (`Habits: gradient text (brand logo uses it)`). Otherwise take the alternative. `scripts/habit-check.mjs` warns on the ones marked ⚑; nothing here fails a build. Already banned elsewhere: `01/02` numbering, eyebrows over headlines, pill-tag soup, fake logos, hype words, thick left stripes, monospace for “tech”, invented proof.

## Colour and surface
- ⚑ **Violet-to-blue gradients** (the Tailwind indigo default). Why: a stand-in for a palette. Instead: colours from the subject, the brand, or one deliberate accent.
- ⚑ **Gradient text** on headings and numbers. Why: decoration, hurts legibility. Instead: one solid colour; let size and weight carry emphasis.
- ⚑ **Glassmorphism everywhere** (blurred translucent panels). Why: weak contrast, generic. Instead: solid surfaces; glass only where a layer truly sits over content.
- ⚑ **Dark mode with glowing neon or cyan accents.** Why: the “AI dashboard” look, chosen as a crutch. Instead: pick dark or light for the reader, with a restrained accent and no halos.
- ⚑ **A coloured bar on the edge of rounded cards.** Instead: spacing, weight, or a full 1px border.
- **Pure `#000` on `#fff`** with no palette behind it. Instead: tinted off-black and off-white neutrals chosen with the brand.
- **Grey text on a coloured ground.** Why: washed out (the visual gate measures contrast). Instead: a darker shade of the ground’s own hue.
- **One radius and one soft shadow on everything.** Instead: a few tokens used by role (what lifts, what sits flat).

## Type
- ⚑ **The default font** (Inter, Roboto, Arial, system-ui, and now Space Grotesk, Geist, Poppins) with no pairing. Instead: a deliberate pair for these words and readers, or say why the default fits.
- ⚑ **Uppercase for every label, nav item and small heading.** Instead: one use for it, or none; use weight and size.
- **Generic headline copy** (“Scale without limits”, “Your all-in-one platform”). Instead: the reader’s first question answered in their words (`marketing.md` §2).

## Layout
- **Three (or six) identical cards with an icon on top**, the same height, spacing and structure. Why: nothing is prioritised. Instead: vary size by importance, let some content sit without a box, or use a different structure (table, list, timeline).
- **Cards inside cards, cards around everything.** Instead: spacing and dividers; cards only for discrete, comparable things.
- **Everything centred.** Instead: left-aligned text and an asymmetric composition with one clear focus.
- **Same spacing everywhere.** Instead: a scale with larger gaps between sections than within them.
- **The stock hero** (big headline, subtitle, two buttons, a blob or stock picture). Instead: a first screen built around this page’s one message and its real picture.
- **Hero metrics**: a huge number with a small label, plus a stat row (“99.9% uptime”). Why: a dashboard template, often invented. Instead: a real figure in a sentence, with its source and date, or none.
- **Every button primary.** Instead: one primary per view; the rest quieter.
- **Modals for things that could be inline.** Instead: expanding rows, side panels, separate pages.
- **Hiding functions on phones.** Instead: adapt the layout; keep the task possible.

## Pictures and icons
- **Plastic imagery**: 3D blobs, abstract shapes, generated “diverse team” torsos, shipped illustration packs. Instead: real photos (`art-direction.md` §0), or one drawn family chosen for this subject (`illustration.md`).
- **Thin-line icons in coloured circles above every heading.** Instead: icons only where they speed scanning, from one set; else none.
- ⚑ **Emoji as icons or bullets.** Instead: real icons, or text.
- ⚑ **Generic alt text** (“image”, “team”, “happy customer”). Instead: say what this picture shows.
- **Decorative sparklines and donut charts** with no data behind them. Instead: remove, or chart real numbers.
- **The same hover zoom on every card.** Instead: a hover that fits the element’s role, or none.

## Motion and states
- ⚑ **Bounce and elastic easing.** Instead: a short smooth ease-out.
- ⚑ **Animating width, height, padding or margin.** Instead: transform and opacity.
- **Every section fades in the same way.** Instead: motion that answers an action or directs attention (`systems.md` §5).
- **Only the happy path designed.** Instead: empty, loading and error states with plain-language copy that says what happened and what to do.

## Copy
- ⚑ **Machine tics**: em dashes in most sentences, “not just X, it’s Y”, “No setup. No friction. Just results.”, “in today’s fast-paced world”, “the question no one asked”, “welcome to…”, filler like “actually”, “real”, “quietly”. Instead: plain sentences with specifics.
- **Heading and subheading that say the same thing.** Instead: the subline adds a new fact.
- **Hedging lists** of every benefit for everyone. Instead: say who it is for, and who it is not for.
- **Boilerplate meta and share image**, default alt text. Instead: write them for this page (`marketing.md` §9).
- **“Learn more” / “Get started” on every button.** Instead: verb plus thing (`content.md` §5).

## Using this list
It is a prompt for your self-critique (`critique.md` §2, item 5), not a blocklist: a studied reference or the client’s brand can justify any of these. What it forbids is unexamined reuse.
