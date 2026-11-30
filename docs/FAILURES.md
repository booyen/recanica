# Failure library

Each entry is a class of problem, not one bug. Fix it in the project's shared part or decision, add a check that fails on the old behaviour, then record it here. Before building a page, skim this list.

Inside a project, a caught mistake also goes in that project's decision log as a trap (`npx recanica decisions new --trap`) with a mechanical guard, so `recanica check` fails if it returns. A lesson written only in prose comes back.

| # | Class | Seen as | Cause | Fix | Guard |
|---|---|---|---|---|---|
| 1 | Instructions treated as tasks | A principle was applied once, then ignored on the next page | The rule lived in prose, not in the brief or a check | Put the rule in the brief, then add a predicate or decision entry | `rule:` or `pattern:` in `recanica check` |
| 2 | One long unbroken page | Unrelated sections stacked in one scroll | Sections were chosen from habit, not the reader's questions | Brief first; reorder, merge or remove sections | `npx recanica review` plus brief review |
| 3 | Labels glued to sections | Small labels sit tight against the block they describe | Container spacing was left to each block | Container owns spacing; group by proximity | `spacing-rhythm`, `cramped` |
| 4 | Narrow content beside full-width blocks | Text stops well short of a table or panel beside it | Width was decided per element | Decide width per column; give the column one measure | `two-right-edges`, `alignment` |
| 5 | Lost labels on small screens | A table or menu scrolls sideways and hides the important column | Whole surface scrolled instead of one region | Drop secondary columns first; scroll inside the table frame | `sideways-scroll`, `truncated-label` |
| 6 | Dead links | Many `href="#"` destinations remain after a page ships | Placeholder links were never replaced | Link to a real page, or use a button for an action | `dead-link` |
| 7 | Invented proof | Round-number claims or sample quotes look like facts | Sample data was written as product copy | Label samples and cite real numbers | `spec-copy`, copy lint |
| 8 | Catalog-first navigation | A site leads with counts of parts instead of its purpose | The site was built around a component store | Lead with method and proof; keep other material out of primary navigation | `review` and D-004 guard |
| 9 | Variable defined from itself | `--ring: var(--ring)` silently disables what uses it | A token was copied without checking its source | Define the variable from a real value | `self-reference` (must) |
| 10 | Second visual system | A project copies values and parts from another repo into its own UI | A reference repo was treated as a house style | Use the project's tokens and parts; record a new shared part | `hand-built`, `repeated-classes`, review |
