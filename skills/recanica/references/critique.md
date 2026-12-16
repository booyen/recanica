# Screenshot-First Critique, Anti-Slop Guard & Redesign

## 1. Capture
Run `node <skill>/scripts/qc.mjs <dir>` (required; it runs `visual-gate.mjs`; it uses the installed Chrome, Chromium or Playwright's download, and saves the screenshots and evidence). Then score each section (`qc.md`). Other tools (Chrome MCP, a browser subagent) may add more views:
- Desktop `1280×800` (above-the-fold + interactive views/modals)
- Mobile `375×812` (full flow + **open mobile navigation drawer**)
- **Honesty Rule:** No browser is a FAIL (`qc-not-run`), not a skip. Only the user can waive it, and then say plainly in the reply that nothing was rendered. Never fake pixel sign-off from source code.

## 2. Creative Director Roast & Mandatory Anti-Slop Audit
Inspect real screenshots honestly — **fix all visual, structural, and copy defects before showing the user**:

1. **Above-the-Fold & 5-Second Value:** Does a real customer immediately grasp the outcome and primary CTA without internal jargon?
2. **Spec-to-UI Firewall:** Zero URS/SRS IDs, scenario labels, wireframe notes, `.md`/code trivia, dev state-preview buttons, or fake proof metrics (`"10,000+ teams"`, gray fake logos)?
3. **Originality & Anti-Cloning:** Does a redesign change what was asked to change, with a reason for what stayed?
4. **Grayscale Wireframe, Placement & Balance Test:** For each section, name what balances its heaviest part, and why each button sits where it does. Strip color and fonts mentally — can you say why this content has this layout? “It is the usual one” and “it is unusual” both fail.
5. **Surface & Visual Hygiene:** Are the colours, surfaces and effects chosen for this brand, or left over from a framework or an AI habit (see `slop.md`: a coloured bar on rounded cards, violet gradients, glass, glow, three identical icon cards, stock hero)? Is everything readable?
6. **Section Rhythm, Breathing Room & Headline Budget:** Is there one clear focus on the first screen? Run the **squint test** (`hierarchy.md` §7): are the first three things you notice the headline, the key fact and the main action? Check **2.5×–4× macro/micro spacing separation** between unrelated groups, **hero `<h1>` `<= 3` lines on desktop (`1280px`)** (no 4–5 line narrow towers).
7. **Bento & Media Substance:** Does each picture show something real and needed? No uniform `icon + heading + subtitle` filler grids?
8. **Dashboard & Mobile IA Fit:** Does app chrome match the persona's 80% loop with concise signal discipline and bottom-thumb ergonomics on mobile?
9. **Optical Typesetting, Rail Alignment & Mobile (`1280px` & `375px`):** Trace the vertical left rail from **header logo → hero `<h1>` → section heads → cards** (flagging accidental off-rail floating shifts from narrowed centered containers or unanchored column offsets) and inspect **side-by-side vertical axis** (no `align-items: end` vertical voids). Verify display weight/tracking polarity, `48–68ch` prose measure, `tabular-nums`, true curly quotes/dashes/minus (`—`, `–`, `−`), AA contrast (including open mobile menu CTAs in both light and dark modes), `>= 44px` tap targets, and zero horizontal overflow.
10. **`Distill` + `Bolder` Pass:** Cut what is not needed (**Distill**); where the message is weak, make it clearer (**Bolder**: plainer words, stronger hierarchy, never more colour or effects). Never thin a portal’s content just to look calm.

**Text, CTA and section tests:** Squint at every text block (`craft.md` §3, Neat Text Blocks). Cover each button and ask what the visitor wants next: does the label match (`content.md` §5)? Read only the section headings in order: do they answer a visitor’s questions with no repeats (`content.md` §4)?

**Seam review (required before the user sees anything):** scripts measure; they cannot say whether something looks deliberate. Run `node scripts/seam-shots.mjs <page.html> --out <dir>`. It saves a full-page picture and a crop of every join (header, each boundary between blocks, each inset block) at 1280px and 375px. Open every crop and ask: *does this look deliberate?* A mismatched edge, an odd gap, a clipped corner, text touching an edge or two things almost aligned is a defect unless you can justify it in one line. Fix, re-run, then write the findings in your reply: each defect found and fixed, or “checked N seams at 1280 and 375, all deliberate”. A bare “looks fine” does not count. If no browser is available, say the review was not done. When the same anomaly is caught twice, promote it to a rule in `media-check.mjs`, as `join-mismatch` was.

**Join test:** where two painted blocks touch (a photo and the bar under it, a band and the next band), do their left and right edges and corner radii match? `media-check.mjs` reports `join-mismatch` when a block rests flush on a different-width one. Fix by giving both the same width and radius, or by leaving a gap.

**Identity test:** is there an `Identity:` block the user confirmed? Could a visitor name the site’s type in five seconds? Does the page follow that type’s conventions (`identity.md` §5), or has it borrowed another type’s look (a corporate page that reads as editorial, a poster or an investor microsite)? For several directions: is each one in range for the type (`identity.md` §6)?

**Direction test:** Name the sites you studied and the field’s default. Which axes did you depart on, what does the reader gain, and which did you follow, and why? “Clean and modern” is not a direction. An unstudied direction is labelled as such. Did the user say yes to the study before it started?

**Reader-jobs test (guidance):** a page for many audiences (a company homepage) must serve them all, with the lead used for the main impression only. for each reader, list the jobs they come for. Does the page serve only the first one, or treat the reader as a single label (“investors want numbers”)? Does every section trace to a ranked question in the `Audience` block, and is a guess marked `guess` in Evidence and told to the user?

**Lead spread (several directions):** list each direction’s lead and the reader job behind it. Same lead everywhere, or no photo although readers must see real places or people and photos can be had? Say why, or choose again.

**Bias test:** Name six choices (lead visual, density, page kind, interaction, colour, font). For each, point to the fact in the brief behind it. “It worked last time”, “it is more original” and “I can draw it” are habits: choose again.

**Structure test (focused pages):** Cover the colours, pictures and names. Could you still tell whose page this is from how it is arranged? Run swap, shuffle and remove-the-key (`content.md` §4).

**Reason test:** Point at anything on the screenshot. Why is it there, why there, why that size? “Without this, the visitor could not ___.” (`content.md` §6). Cover it with your hand: if nothing is lost, cut it.

**Hi-fi upgrade test:** Put each hi-fi section beside its mid-fi. Is it finished, or only coloured in? Better type, spacing or arrangement can finish it; a picture is only one way, and adding colour is not one. A monochrome hi-fi is finished when its type, spacing and material are.

Fix the **top 3 real weaknesses**, re-run `audit.mjs`, and re-screenshot until clean.

## 3. Redesigning an Existing Page
Follow `existing.md`: choose Keep, Improve or Fresh before opening any styling.

## 4. Learning From Feedback
Most feedback is a fix, not a lesson. Saving too much causes clutter and bias, so **the default is to save nothing**.

**Save a line only if all three are true:**
1. **The user said it.** You can quote their words. Your guess about their taste does not count, and neither does silence or praise: praise saved as a rule turns the next page into a copy.
2. **It is new.** The brief, `DESIGN.md` and this skill don’t already say it.
3. **It changes a later decision.** You can name one, on work not yet built, that would go differently.

**Save the problem, never the solution.** “Buyers couldn’t tell which homes were finished” leaves the next design free. “Use big photos” does not. If the user does set a look, that is direction: it goes in the `DESIGN.md` brief, not here.

`- Learned: visitors missed the price | said: “where is the cost?” | next: every unit page`

Three lines at most, under `## Learned`. Remove a line once its *next* is done or the user contradicts it. Quote only words about the design, never private details.

**Changing the skill** needs the same problem in two unrelated projects (a script fault you can reproduce needs one), plus the user’s yes. First look for an existing rule that *caused* it and suggest removing or loosening that; add a rule last. Say which good design the new rule would wrongly block. If you can’t think of one, you haven’t looked. Never carry one project’s `Learned` lines into another.
