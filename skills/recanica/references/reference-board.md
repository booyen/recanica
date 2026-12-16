# Reference board: look at real sites before designing

Pages made without real references drift toward the agent’s own habits (the same ground, the same type, the same cards). A reference board puts real work in front of you first. It is a **default you scale to the job**, not a gate: no script fails for a small board, and skipping or shrinking it is fine when you say why in one line (`Field:` in `DESIGN.md`).

When the client has a brand, the brand sheet wins and references lend layout, structure and behaviour only (`brand.md` §2).

## 1. Scale it to the job
| Job | Board |
|---|---|
| New site, or several concept directions | **Full:** about 8 real, current sites from 3+ sectors and 2+ countries, including one local to the client’s market |
| One new page on a site that already has a look | **Small:** 2–3 sites that do this page’s job well |
| A tweak, a fix, a copy or spacing change | **None.** Say “no board: tweak” and go on |
| User supplied references or screenshots | Those count first; add only what is missing |
| No browser, or the user declined | Say the direction is unstudied (`art-direction.md` §1) |
Tell the user what you will open and ask first, as `art-direction.md` §1 already requires. Read and screenshot only; copy nothing.

## 2. Build it (full board)
- **Spread, not siblings.** Peers (same reader, same job), best-of-the-job from other sectors, and one or two from a different world. A local site shows what this market’s readers already expect.
- **Wireframe each in one line:** the section order as a `KEY → MOVE → END` chain, plus what it does best. Draw nothing from memory: a site you did not open is not on the board.
- **A lane of current layouts:** note how each hands one section to the next, how the first screen is built, how it behaves at `375px`. Layouts date quickly; do not reuse a lane from another round.
- **A pattern table:** rows are patterns you saw (split hero, sticky timetable, price strip), columns are the sites. Read it for what 6 of 8 do (the default) and what only one does.

## 3. Each page names its references
Each mockup or page lists **its own pair of references** (traits taken, not drawings, copy or order of sections) in `DESIGN.md` or the mockup’s notes, with the reader’s gain from each. Different mockups should draw on different pairs, so the set does not collapse into one look; two sharing a pair is a prompt to ask whether they differ at all, not a failure.

## 4. Tool UI is neutral
The board, the pattern table, the switcher and any review page are tools. They use `mockup-frame.mjs` and a plain neutral template (white or light grey, system type, one grey accent) and **never the client’s colours or type**, so the client’s palette is judged only inside the mockups.

## 5. Images while real photos are missing
Use credited open-licence photos (Unsplash, Pexels; `art-direction.md` §0), recorded in `DESIGN.md` and marked `replace with real photo`, or a `[NEED REAL: …]` slot. Do not fill a photo slot with drawn shapes. `audit.mjs` fails `drawn-photo-slot` for that; waive it only when illustration is the stated visual lead.

## 6. Habit check
`scripts/habit-check.mjs <dir>` warns when a page uses a pale warm ground or a serif headline that nothing supports. These are common agent habits, not faults. When the brief, the brand or the board supports one, add `Habits: warm ground (client palette); serif headlines (3 of 8 references)` to `DESIGN.md` and the warning goes quiet. It never fails a build.
