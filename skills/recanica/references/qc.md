# QC: one run that checks defects and quality

`node <skill>/scripts/qc.mjs <dir>` is the only QC command. It runs the same steps on every project: intake (`DESIGN.md`), source checks, the rendered gate, then merges everything into `<dir>/qc/qc-evidence.json`. Design and layout stay free; QC is where the rigour lives. **Both halves must pass: defects, and quality.**

| Layer | Half | Checks | Leans on |
|---|---|---|---|
| defects | defects | broken, cut off, overflow, unloaded, flush against an edge | WCAG 1.4.10 reflow |
| access | defects | contrast, tap targets, focus, labels, reduced motion | WCAG 1.4.3, 2.4.7, 2.5.8 |
| hierarchy | quality | type scale, focal point, main action, rhythm | Nielsen 4, 8 |
| content | quality | reader's questions, real actions, place, facts, hours, SEO basics | Nielsen 1, 2, 5 |
| originality | quality | stacked defaults, sameness between mockups | `slop.md` |
| brand | quality | supplied assets used | `brand.md` |
| process | both | evidence present, fresh, reviewed | |

Rules and their layer live in `scripts/qc-rules.mjs`. The same rule has the same layer whichever script finds it.

**Severity:** `blocker` (a script FAIL) stops the run and is fixed or waived in the page (`<!-- recanica-allow: rule (reason, 15+ characters) -->`). `major` (a script WARN) is fixed, or acknowledged in the evidence under `acknowledged: [{rule, file, reason}]` (reason 15+ characters). `minor` is reported only.

**Quality is not optional.** `qc.mjs --verify` prints `DEFECTS` and `QUALITY` separately. A page with no defects still fails quality until every section has a 0–2 score (answers, hierarchy, fresh, fit), weak sections are fixed or justified, 3+ critique items are written, and every major is fixed or acknowledged.

Use `--before old-look.json` to compare against an earlier look, `--localize` to download linked images, `--waive "<reason>"` only when the user agreed to skip a missing browser. **Regression fixtures:** `scripts/fixtures/*.html` holds a tiny page for every real bug we have met (stray opening hours, missing map, split price, competing buttons, flush heading, red-bar cards, stacked defaults…). Each names the rules that must fire (`expect`) and must not (`expect-not`); `fixtures.test.mjs` runs them through `qc.mjs`. When a new bug turns up, add its fixture first, then the rule.

The sections below describe the rendered-page rules.

The measured gates find defects. This step asks whether each section is *good for the reader*, and the gate makes the answer visible and hard to skip. Everything here can be overridden with a written reason the person sees; nothing is a silent block.

## 1. What `visual-gate.mjs` now fails
- **`habit-stack`:** three or more unexplained AI defaults on one page (warm beige ground, display serif, default font, gradients, glass, accent bars… `slop.md`). One or two are prompts; three means nobody chose the look. Name each in `DESIGN.md` (`Habits: … (source)`) when a brief, brand or studied reference supports it.
- **`action-is-link`:** the action a visitor came for (WhatsApp, call, directions, book, register) is a plain link. The main one is a filled button, the others outlined.
- **`location-no-visual`:** a place section (a branch, “find us”, “visit”) gives an address with no map, photo or pin of at least 120×80px.
- **`info-orphan`:** key information (an address, a price, hours, a phone number) breaks badly: one word left alone on the last line, or a name split across lines.
- **`grid-stray-text`:** under side-by-side columns (branches, plans), a line of text runs across the gap between them and stops in the middle of the last column, so it lines up with no column and not the full width. Put it inside the column it belongs to, make it full width, or give it a band of its own. Centred text is fine.
- Warning: **`hours-scope-unclear`:** opening hours sit outside the repeated blocks they might belong to. Say whether they cover all of them, or put them in each.

## 2. Override with a reason
Any rule can be overridden in the page: `<!-- recanica-allow: location-no-visual (a street view photo is booked for Friday) -->`. The reason must be at least 15 characters or the rule still fails. Every override and its reason is saved in the evidence and printed by `--verify` as `OVERRIDDEN …`; **show these to the person in your reply.**

## 3. Section rubric (self-critique, recorded)
The gate saves a crop of every section at 375px and 1280px and lists them under `pages[].sections` in `qc/qc-evidence.json`. Look at each crop, then add an entry to `rubric`:
```json
{ "section": "i-casa-momo#4", "answers": 1, "hierarchy": 1, "fresh": 2, "fit": 0, "note": "No picture of either branch; both look identical", "justified": "" }
```
Score each 0 to 2 (0 weak, 1 acceptable, 2 strong):
- **answers:** does it answer this reader’s question for the section (`audience.md`), in their words?
- **hierarchy:** does one thing lead, and can the key fact be found (`hierarchy.md`)?
- **fresh:** is it free of the defaults in `slop.md`, with choices a person made?
- **fit:** is it the right content for what the section is? A place has a map or photo and a way to pick the nearer one; a price is easy to find; a result has its date and source; people have faces or names; a schedule says which group it is for.
A section with any 0, or a total under 6, is **fixed and the gate re-run** (a re-run resets the rubric, so score the final state), or given a `justified` reason of 20+ characters. `--verify` fails if a section is unscored or a weak one has neither. It then prints the **worst three sections**; **show their screenshots to the person**, with any justified reasons.

## 4. What this cannot do
It cannot judge taste. It forces each section to be looked at, scored against the reader, and the weakest shown to the person, so a pass cannot hide a section nobody examined.
