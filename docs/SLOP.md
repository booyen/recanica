# The AI-slop list

The defaults generated UI falls back to, and what to do instead. `recanica check`, `slop` and `guard` catch the *code* findings on every change. `recanica audit` and `recanica review` catch the *page* findings on a rendered URL. The review findings need a person and the page brief.

A deliberate exception gets `recanica-ignore: <reason>` on the line, so the reason is in the diff. Visual values stay with the project: the surface defaults below are advice, and the project can choose one deliberately with a recorded reason. `recanica verify` reports DONE only when no unaccepted `should` finding remains; accept one with a rule, path and reason in `recanica.config.json` "allow".

## Copy

| Slop | Instead | Caught |
|---|---|---|
| Hype words: seamless, unlock, elevate, leverage, empower, supercharge, next-gen | Say what happens, with a real noun or number | code, fails | <!-- copy-lint-ignore: the banned words are the subject of the rule -->
| Round-number proof: 10,000+ users, 100% satisfaction | A number with a source, or nothing | code, warns | <!-- copy-lint-ignore: the slop is the subject of the rule -->
| Assistant voice: "Great question", "I hope this helps", "In conclusion" | Answer the question | code, warns | <!-- copy-lint-ignore: the slop is the subject of the rule -->
| Vague buttons: Learn more, Read more, Try now | Name the action: Create invoice, See pricing | code, warns | <!-- copy-lint-ignore: the slop is the subject of the rule -->
| Placeholder text left in a page | Write the real sentence, or mark the page as a sample | code, fails |
| Testimonials and company names from a template | Real, local sample data labelled as sample | code, warns |

## Interaction and structure

| Slop | Instead | Caught |
|---|---|---|
| Three identical cards because a grid had three slots | Keep only the sections the brief calls for | code, warns |
| Filling every optional slot: eyebrows, badges, icons, tags | Remove what carries no information | page, review |
| A hero sized to the viewport height (`h-screen`, `100vh`) | `min-h-dvh`, or let the content set the height | code, warns |
| One title, then ten equal headings | One focal point; real hierarchy from meaning | page |
| The main action below the fold | Put the action where the brief says the reader decides | page |
| Sideways-scrolling menus and cut-off labels | Let labels wrap or give the column room | rendered, fails |
| Links that go nowhere | A real destination, or a button for an action | rendered, fails |

## Surfaces and defaults

| Slop | Instead | Caught |
|---|---|---|
| Pure black surfaces and text (`#000`, `bg-black`) | The project's darkest token: charcoal, zinc-950, an off-black | code, warns |
| Purple-to-blue gradients, gradient text, rainbow borders | A gradient only when the brand direction calls for it; check contrast | code, warns |
| Glass cards, glows, blur blobs behind the hero | One depth model in the project's tokens, applied consistently | code, warns |

## Evidence

A finding is useful only when it says what was measured and what to change. `recanica review` scores a page from measured findings, then asks the human to agree what to keep, change or remove before code is rewritten. Scores cannot tell whether people finish their task; watch real users do the main action when the change is large.
