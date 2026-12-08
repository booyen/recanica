# Screenshot-First Critique, Anti-Slop Guard & Redesign

## 1. Capture
Use any available browser tool (Playwright, headless Chrome, Chrome MCP, browser subagent, or optional `node <skill>/scripts/visual-gate.mjs <url>` when Playwright is installed):
- Desktop `1280×800` (above-the-fold + interactive views/modals)
- Mobile `375×812` (full flow + **open mobile navigation drawer**)
- **Honesty Rule:** If no browser tool is available, state plainly that visual inspection was not performed. Never fake pixel sign-off from source code.

## 2. Creative Director Roast & Mandatory Anti-Slop Audit
Inspect real screenshots honestly — **fix all visual, structural, and copy defects before showing the user**:

1. **Above-the-Fold & 5-Second Value:** Does a real customer immediately grasp the outcome and primary CTA without internal jargon?
2. **Spec-to-UI Firewall:** Zero URS/SRS IDs, scenario labels, wireframe notes, `.md`/code trivia, dev state-preview buttons, or fake proof metrics (`"10,000+ teams"`, gray fake logos)?
3. **Originality & Anti-Cloning:** Does a redesign break away into an original palette, hero, and medium when asked for a new brand/direction — rather than cloning the target site or copying motifs from skill docs?
4. **Grayscale Wireframe, Placement & Balance Test:** For each section, name what balances its heaviest part, and why each button sits where it does. Strip color and fonts mentally — did the layout collapse into centered hero, 50/50 split, `Sidebar + 4 KPI + Table`, or identical `Top Card + List` twins?
5. **Surface & Visual Hygiene:** Zero purple-neon glow blobs, zero muddy Tailwind `slate-900/800` + `#3b82f6` card soup, zero pure `#000000`/`#ffffff` glare, zero `border-l-4` stripe clutter, zero glassmorphism over noisy visuals, zero emoji icons?
6. **Section Rhythm, Breathing Room & Headline Budget:** Check **35–50% above-the-fold open canvas** (`VISUAL_DENSITY 1–5`), **2.5×–4× macro/micro spacing separation** between unrelated groups, **hero `<h1>` `<= 3` lines on desktop (`1280px`)** (no 4–5 line narrow towers), and alternating container grammar across consecutive sections.
7. **Bento & Media Substance:** Do visuals sit cleanly in calibrated Stage + Frame plates with real product/domain substance — zero uniform `icon + heading + subtitle` filler grids?
8. **Dashboard & Mobile IA Fit:** Does app chrome match the persona's 80% loop with concise signal discipline and bottom-thumb ergonomics on mobile?
9. **Optical Typesetting, Rail Alignment & Mobile (`1280px` & `375px`):** Trace the vertical left rail from **header logo → hero `<h1>` → section heads → cards** (flagging accidental off-rail floating shifts from narrowed centered containers or unanchored column offsets) and inspect **side-by-side vertical axis** (no `align-items: end` vertical voids). Verify display weight/tracking polarity, `48–68ch` prose measure, `tabular-nums`, true curly quotes/dashes/minus (`—`, `–`, `−`), AA contrast (including open mobile menu CTAs in both light and dark modes), `>= 44px` tap targets, and zero horizontal overflow.
10. **`Distill` + `Bolder` Pass:** Cut unneeded borders/chrome (**Distill**) and push one contrast further (**Bolder**). Never thin a portal’s content just to look calm.

**Text, CTA and section tests:** Squint at every text block (`craft.md` §3, Neat Text Blocks). Cover each button and ask what the visitor wants next: does the label match (`content.md` §5)? Read only the section headings in order: do they answer a visitor’s questions with no repeats (`content.md` §4)?

**Bias test:** Name five choices (lead visual, density, page kind, interaction, colour). For each, point to the fact in the brief behind it. “It worked last time”, “it is more original” and “I can draw it” are habits: choose again.

**Structure test (focused pages):** Cover the colours, pictures and names. Could you still tell whose page this is from how it is arranged? Run swap, shuffle and remove-the-key (`content.md` §4).

**Reason test:** Point at anything on the screenshot. Why is it there, why there, why that size? “Without this, the visitor could not ___.” (`content.md` §6). Cover it with your hand: if nothing is lost, cut it.

**Hi-fi upgrade test:** Put each hi-fi section beside its mid-fi. If only colour and font changed, it is an undressed wireframe: give the idea a visual form or a different layout. Locked structure means the same content and order, not the same table.

Fix the **top 3 real weaknesses**, re-run `audit.mjs`, and re-screenshot until clean.

## 3. Redesigning an Existing Page
1. Screenshot current page at `1280px` & `375px`.
2. Diagnose top 3–5 real flaws visible in the pixels.
3. Lock **Keep / Change / Cut** per section into a concise `DESIGN.md` (`<= 30` lines).
4. Rebuild cleanly, run `audit.mjs`, and inspect before vs. after pixels.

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
