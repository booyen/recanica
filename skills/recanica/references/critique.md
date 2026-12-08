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
The scripts find faults; only people judge taste. Keep their judgement so nobody has to repeat it.

| How far it reaches | Sounds like | What to do |
|---|---|---|
| **This page** | “Move that button”, “wrong photo” | Fix it. Save nothing. |
| **This project** | “We don’t use drawings”, “keep it calm”, or the same fix asked for twice | Fix it, look for it on the project’s other pages, save a `Learned` line. |
| **Every project** | “All your sites look the same”, “that check missed this” | Fix it here, save a `Learned` line, then suggest the skill change. |

- **Find the cause, not the instance.** “This button looks odd” may mean it has no reason to be there. Check which by asking what else on the page has the same problem. Never invent a reason the user didn’t give: write “because the user asked”.
- **Praise counts.** Save *why* something worked, never the layout itself, or the next page becomes a copy.
- **Write it in `DESIGN.md`**, under `## Learned`, five lines at most: `- Learned: photos lead, because buyers want to see real homes`. New feedback replaces an old line it contradicts. Merge similar lines; keep the 30-line cap. Leave out private or personal details.
- **Suggest a skill change only if it would help an unrelated business.** Test it on two: a hospital and a music festival. If it would make either worse, it is this client’s taste and stays in this project. Put it to the user as one sentence, with its kind (Fixed, Guided or Free). Never edit the skill without a yes, and never carry one project’s `Learned` lines into another.
- **Close the loop.** Before showing new work, read each `Learned` line against the screenshot. A repeated mistake is a Fixed defect, however nice the page looks.
