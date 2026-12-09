# Joining an Existing Project

An existing codebase pulls every agent back to the look it already has: its fonts, colours, components and headings are right there to copy. So decide **how much may change** before reading any styling.

## 1. Choose the mode
Use the user’s words. If they are unclear, ask this one question: *“Keep the look, improve it, or start fresh?”*

| Mode | They say | Look | Content and structure | Code that works |
|---|---|---|---|---|
| **Keep** | “add a page”, “fix”, “match the rest” | Same | New parts only | Reuse |
| **Improve** | “polish”, “make it better”, “audit” | Same family, better made | Reorder and cut | Reuse |
| **Fresh** | “redesign”, “new direction”, “it looks the same”, “surprise me” | **New** | **New** | Keep behaviour, replace appearance |

“Nothing changed” or “looks the same” after your work means **Fresh**, even if they first asked for less.

## 2. Keep and Improve
Read `DESIGN.md`, the theme file and two representative pages, then match them. For Improve, screenshot first, name the three weakest things, and change the cause of each. Recolouring is not improving.

## 3. Fresh
1. **Save the old look:** `node <skill>/scripts/fresh-check.mjs <source-dir> --save old-look.json`, plus a screenshot.
2. **Keep only this:** facts, prices, legal text, real photos, routes, data, forms, logins, tests, analytics and accessibility. Also the logo and any brand rule the user says is fixed. **Everything visual is on the table**, including theme tokens, component styling, the old `DESIGN.md` look and its `Learned` lines. “Reuse existing components” now means their behaviour, not their appearance.
3. **Write the old page’s recipe in five lines:** who it speaks to, what it opens with, the order of its sections, its kind of pictures, its type and colour. None of the five may return by habit; each that stays needs a reason from the user.
4. **Set directions that cannot overlap** (next section), and let the user pick from opening screens before you build the rest.
5. **Build beside the old version** (a new route, folder or branch), so nothing is lost and both can be compared. Never delete the old one until they say so.
6. **Prove it:** `node <skill>/scripts/fresh-check.mjs old-look.json <new-dir>`. A `too-close` warning means go back to 4. Then put both screenshots side by side; if a stranger would call it the same site, it is.

Working apps: redesign one whole flow, run the existing tests, then go on. Never mix old and new inside one flow.

## 4. Directions that cannot overlap
Asking several agents for “something different” gives the same idea several times: they share one first instinct. Differences must be **assigned, starting with content**.

1. Write the page everyone would make (the **obvious page**). At most one direction may use it.
2. Fill this table. **No two rows may share an answer in any column the user left free.** A column the user fixed (“standard sans”, “dark”, the brand colour) is the same in every row: write *fixed by user* and pass it to `fresh-check.mjs --fixed`. Never make up a lost difference with colour or an unusual font; put it into the free columns. For a company homepage *Speaks to* is “all audiences” in every row, so the difference starts with *Opens by*, *Leaves out* and the lead.

| Direction | Speaks to | Opens by | Leaves out | Page kind | Visual lead | Type and ground |
|---|---|---|---|---|---|---|
| 1 | | | | | | |
| 2 | | | | | | |
| 3 | | | | | | |

3. Each direction runs its own field study for its own reader (`art-direction.md`), so the studies differ before the pages do. Where readers truly differ, start with **Speaks to**: a different reader brings different facts. Where one page serves all audiences, start with what it **opens by** and what it carries most; every direction still has the full set of sections. Changing only the last column makes a new coat of paint.
4. Build the opening screen of each, each from an empty stylesheet (never copy one direction’s CSS into the next), then run `fresh-check.mjs` on them together.
5. **Headline test:** read only the headings of each. If two could swap pages, redo one.
