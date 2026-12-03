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
3. **Logo-Swap & Human POV:** If you swapped the logo and name, could this belong to a competitor? Does it have a candid human voice and product-native interaction (not a forced hero tab-box clone)?
4. **Sibling & Section Rhythm:** Do multi-mockups look like light/dark twins of the same template? Do two consecutive sections repeat the same layout or bordered-box texture?
5. **Bento & Visual Substance:** Are bento cells lazy `icon + head + sub` fillers, or do they mix real visual weight (live UI/subtle motion, photography/imagery, oversized `tabular-nums` stat, concise copy)?
6. **Modernity & Domain Fit:** Does the typography and look feel contemporary for *this* industry (never outdated classic-serif editorial cosplay or off-brand gimmicks)?
7. **Pixel Craft & Mobile (`1280px` & `375px`):** Shared vertical edges, crisp contrast (including open mobile drawers), `>= 44px` tap targets, and zero horizontal overflow?
8. **`Distill` + `Bolder` Second Pass:** Where can I delete 30%+ of unnecessary card borders/chrome (**Distill**) and push one typographic, photographic, or spatial contrast further (**Bolder**)?

Fix the top 3 real weaknesses, re-run `audit.mjs`, and re-screenshot until clean.

## 3. Redesigning an Existing Page
1. Screenshot current page at `1280px` & `375px`.
2. Diagnose top 3–5 real problems visible in the pixels.
3. Propose **Keep / Change / Cut** per section.
4. Lock `DESIGN.md` (≤ 30 lines), rebuild cleanly, then re-screenshot before vs. after.
