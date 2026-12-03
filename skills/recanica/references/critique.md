# Screenshot-First Critique & Redesign

## 1. Capture
Use any available browser tool (Playwright, headless Chrome, Chrome MCP, browser subagent):
- Desktop `1280×800` (above-the-fold + full page)
- Mobile `375×812` (above-the-fold + full page)
- **Honesty Rule:** If no browser tool is available, state plainly that visual inspection was not performed and ask the user to inspect. Never fake sign-off from code.

## 2. Creative Director Roast & Self-Reflection (Mandatory After Screenshots)
Inspect the pixels honestly and answer every question below — **fix failures before showing the user**:

1. **Above-the-fold & 5-Second Value:** Does a non-technical buyer immediately see what they *get* and the primary action, with zero `.md`/code/internal jargon?
2. **Spec-to-UI Firewall:** Did any URS/SRS requirement IDs, doc references, scenario notes, wireframe guides, awkward spec subtitles, or dev state-switchers leak onto the screen?
3. **Originality & Anti-Cloning Check:** If asked for a new brand, style, or better direction for an existing product, does the visual design genuinely break away into an original palette, hero, and layout — or did it accidentally clone the target site's existing look or copy motifs from a skill file? (Accidental cloning is a roast failure.)
4. **Grayscale Wireframe & Placement Test:** Mentally strip away colors, fonts, and imagery. Did the hero default to centered or 50/50 left-right again? Is the whitespace flat and monotonous? Do multi-mockups share the same grayscale box wireframe? Does the layout solve the product's IA in a fresh, clear way within great UX — without overdoing it?
5. **Logo-Swap & First-Default Check:** Check *every* surface (hero, nav, carousels, detail views, forms, footer) — did any surface relapse into its generic AI first default, or do original brand cues hold it together with a candid human voice?
6. **Section Rhythm & Active Whitespace:** Do consecutive sections vary container grammar, height, and density instead of stacking identical padded corridors?
7. **Bento & Visual Substance:** Are bento cells lazy `icon + head + sub` fillers, or do they mix live UI/motion, photography, oversized stats, and crisp visual artifacts?
8. **Authored Palette & Dashboard/Mobile IA:** Does the palette feel deliberately authored (rich tinted darks, tactile daylight, or clean monochrome — never unstyled Tailwind `slate-*`/generic blue-CTA mud)? On dashboards and mobile homes, does the IA break boilerplate defaults cleanly?
9. **Modernity, Pixel Craft & Mobile (`1280px` & `375px`):** Calm, readable typography, clean alignment, crisp contrast (including open mobile drawers), `>= 44px` tap targets, and zero horizontal overflow?
10. **`Distill` + `Bolder` Second Pass:** Where can I delete 30%+ of unnecessary card borders/chrome (**Distill**) and push one spatial contrast further (**Bolder**)?

Fix the top 3 real weaknesses, re-run `audit.mjs`, and re-screenshot until clean.

## 3. Redesigning an Existing Page
1. Screenshot current page at `1280px` & `375px`.
2. Diagnose top 3–5 real problems visible in the pixels.
3. Propose **Keep / Change / Cut** per section.
4. Lock `DESIGN.md` (≤ 30 lines), rebuild cleanly, then re-screenshot before vs. after.
