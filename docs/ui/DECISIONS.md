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
- Guard: pattern:/max-w-(3xl|content)\b/ in app/page.tsx

## D-002 · The catalog is an optional appendix
- Date: 2026-11-30
- Status: superseded by D-004
- Area: content
- Decision: Components, patterns, blocks, web sections and demos are reachable as optional reference. They are not the homepage story, the primary navigation label or the site's proof of value. The centre is the method, the release proof and the limits.
- Why: After the subtraction pass the site still led with catalog counts and a Library menu, so readers met the optional kit before they met the working method. That is the contradiction this rewrite removes.
- Rejected: Deleting the reference catalog; keeping catalog counts in the hero; making Demos the first destination.
- Guard: pattern:/(components|patterns|blocks)\.length/ in apps/docs/app/page.tsx; review

## T-001 · Catalog-first navigation
- Date: 2026-11-30
- Status: superseded by D-004
- Area: ux
- Seen as: A primary menu called Library and a homepage that opened with 68 components, 19 patterns and 3 blocks.
- Cause: The old docs site was built to sell a component kit, so the optional reference stayed in the primary IA after the method changed.
- Decision: Rename the menu to Optional reference, move method and proof before it, and generate the proof from two opposite projects.
- Guard: pattern:/label: \"Library\"/ in apps/docs/components/docs/site-header.tsx

## D-003 · The appendix stays out of primary navigation
- Date: 2026-11-30
- Status: superseded by D-004
- Supersedes: D-002
- Area: ux
- Decision: The site has one Appendix entry for the preserved kit and demos. Method and Proof are the only top-level destinations; no Library, Optional reference or Demos menu returns.
- Why: Keep the preserved material available without making the site read like a component store. Readers meet the method and its proof first.
- Rejected: Deleting the kit from the repo; top-level catalog and demo menus.
- Guard: pattern:/label: \"(Library|Optional reference|Reference demos)\"/ in apps/docs/components/docs/site-header.tsx; review

## D-004 · The old kit is archived outside the core repo
- Date: 2026-11-30
- Status: active
- Supersedes: D-002, D-003, T-001
- Area: process
- Decision: Recanica `main` contains the skill, CLI/MCP, method docs, proof and a self-contained docs site. Components, patterns, blocks, tokens, templates, demos, catalog data, registry demos and page recipes move to `booyen/recanica-kit`. Nothing in the core site or generated AI context presents that kit as part of the product.
- Why: The user explicitly rejected an in-repo optional appendix. Keeping a large kit in `main` makes the site read like a component store and contradicts the skill-first direction. Explicit user intent outranks the earlier spec assumption.
- Rejected: Keeping an Appendix menu; keeping the kit as generated optional reference in the core repo; linking the core docs to a required theme.
- Guard: pattern:/@recanica\/(ui|tokens|css)|catalog\.json|registry\/|examples\/|\/demo(\/|$)|\/site\// in app/** components/** lib/**; pattern:/"@recanica\/(ui|tokens|css)"/ in package.json

## D-005 · The docs site restarts as a Recanica project
- Date: 2026-11-30
- Status: active
- Area: process
- Decision: The docs site is a new Recanica project with a site-owned `apps/docs/recanica.config.json` and a short site brief. It follows the method with its own parts and visual decisions; the core repo supplies no shared theme.
- Why: The 2.x core repo keeps the method, CLI/MCP, proof and a self-contained docs site. Site structure and visual values belong to the site, not to Recanica.
- Rejected: Treating the site as a kit showcase; copying visual values from the archived kit; keeping a core-owned theme.
- Guard: review
