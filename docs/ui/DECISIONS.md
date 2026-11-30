# UI and UX decisions

The decisions this project's UI is built on, and the traps it has already fallen into.
Read it before UI work (`npx recanica decisions brief`). Add to it as you go:

- **Made a UI/UX decision?** Add a `D-` entry: what, why (reader, content, evidence or constraint), what you rejected, and its guard.
- **Caught a mistake?** Add a `T-` entry for the *class* of mistake, fix it in the shared part, and give it a mechanical guard
  (`rule:`, `pattern:` or `test:`). A pattern guard makes `recanica check` fail if it happens again.
- **Changing your mind?** Don't edit the old entry: add a new one with `Supersedes: D-###` and set the old one to `superseded by D-###`.

`npx recanica decisions lint` checks this file in CI. Format: see `recanica decisions --help`.

## D-001 · Homepage uses a full-width console frame
- Date: 2026-11-30
- Status: active
- Area: layout
- Decision: The Recanica site homepage owns a full-width shell. Outer sections use the site's widest container and gutters; data and proof sections span that container; prose blocks keep a readable measure.
- Why: The previous homepage copied optional kit sections with 768px hero and 576px description caps, leaving wide viewports mostly empty and contradicting the site rule not to use the kit as a default.
- Rejected: Keeping the kit hero, bento and CTA caps; removing all width controls and losing readable text measures.
- Guard: review; pattern:/max-w-(3xl|content)\b/ in apps/docs/app/page.tsx
