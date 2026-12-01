# Screenshot-First Critique & Redesign

## 1. Capture
Use any available browser tool (Playwright, headless Chrome, Chrome MCP, browser subagent):
- Desktop `1280×800` (above-the-fold + full page)
- Mobile `375×812` (above-the-fold + full page)
- **Honesty Rule:** If no browser tool is available, state plainly that visual inspection was not performed and ask the user to inspect. Never fake sign-off from code.

## 2. 7-Point Pixel Rubric
1. **Above-the-fold clarity:** Purpose, reader, and primary CTA obvious in 2 seconds.
2. **Hierarchy:** One unmistakable focal point; clear scale/weight separation.
3. **Anti-monotony:** Varied section structures, not repeated identical cards.
4. **Alignment & proximity:** Clean shared edges; tighter gaps inside groups than between sections.
5. **Contrast & legibility:** Crisp text, buttons, captions, and code blocks.
6. **Mobile (`375px`):** Zero horizontal overflow, no crushed columns or wrapped short buttons.
7. **Brief & Identity fidelity:** Matches `DESIGN.md` dials (and any reference DNA) without drifting to generic AI defaults.

Fix structural/visual defects and re-screenshot until clean.

## 3. Redesigning an Existing Page
1. Screenshot current page at `1280px` & `375px`.
2. Diagnose top 3–5 real problems visible in the pixels.
3. Propose **Keep / Change / Cut** per section.
4. Lock `DESIGN.md` (≤ 30 lines), rebuild cleanly, then re-screenshot before vs. after.
