# Why instructions were missed, and what changed

Written 19 Nov 2026. Updated 30 Nov 2026 for Recanica 2.x: examples tied to the archived kit have been removed, and the lesson is stated at method level.

## What went wrong

1. A principle was applied once, then ignored on the next page.
2. A page became one long scroll of unrelated sections.
3. Labels were glued to the sections they described.
4. Navigation led with counts of parts rather than the reason the site exists.
5. Dead links remained after the request to remove them.
6. The written rules described the principle, but the workflow did not carry it into a brief or a check.

## Root causes

**Instructions were treated as tasks, not principles.** "Spacing in small spaces" was fixed where it was pointed and turned into an audit rule. When a new page came up, the default pattern returned. The principle was in a rules file, but not in the brief or in the mechanical checks.

**Structure came from the material at hand.** When the available material was a set of parts, the page became a display of those parts. The reader's questions were never written down, so there was no order to disagree with.

**Evidence was not required before judgment.** A change could be called done without looking at the rendered page at phone and desktop widths, and without checking the links.

**A lesson lived only in prose.** Without a decision entry and a guard, the same mistake needed someone to remember it.

## What changed in the method

- Every page gets a brief before code: purpose, reader, questions in order, structure, what was left out, alternatives rejected.
- The `recanica-page` skill shows the brief for agreement before building, then requires a look at 1280px and 375px.
- `recanica review` measures busyness and produces a keep / change / remove plan; it suggests plain page structures, not a part catalog.
- `recanica decisions new --trap` records a caught mistake class with a `rule:`, `pattern:` or `test:` guard.
- D-004 keeps the archived kit out of the core site and generated AI context; D-005 makes the docs site site-owned.

## Lesson

A rule that only lives in a document will be rediscovered as a habit. Put it in the brief, the check or the decision log, then verify the rendered page.
