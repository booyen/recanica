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
4. **Grayscale Wireframe & Placement Test:** Strip color and fonts mentally — did the layout collapse into centered hero, 50/50 split, `Sidebar + 4 KPI + Table`, or identical `Top Card + List` twins?
5. **Surface & Visual Hygiene:** Zero purple-neon glow blobs, zero muddy Tailwind `slate-900/800` + `#3b82f6` card soup, zero pure `#000000`/`#ffffff` glare, zero `border-l-4` stripe clutter, zero glassmorphism over noisy visuals, zero emoji icons?
6. **Section Rhythm & Active Whitespace:** Do consecutive sections alternate container grammar, density, and framing instead of stacking padded box clones?
7. **Bento & Media Substance:** Do visuals sit cleanly in calibrated Stage + Frame plates with real product/domain substance — zero uniform `icon + heading + subtitle` filler grids?
8. **Dashboard & Mobile IA Fit:** Does app chrome match the persona's 80% loop with concise signal discipline and bottom-thumb ergonomics on mobile?
9. **Optical Typesetting, Alignment & Mobile (`1280px` & `375px`):** Check display weight/tracking polarity, comfortable `48–68ch` prose measure, `tabular-nums` alignment, true curly quotes/dashes/minus (`—`, `–`, `−`), AA contrast (including open mobile menu CTAs in both light and dark modes), `>= 44px` tap targets, and zero horizontal overflow.
10. **`Distill` + `Bolder` Pass:** Cut ~30% of unneeded borders/chrome (**Distill**) and push one spatial contrast further (**Bolder**).

Fix the **top 3 real weaknesses**, re-run `audit.mjs`, and re-screenshot until clean.

## 3. Redesigning an Existing Page
1. Screenshot current page at `1280px` & `375px`.
2. Diagnose top 3–5 real flaws visible in the pixels.
3. Lock **Keep / Change / Cut** per section into a concise `DESIGN.md` (`<= 30` lines).
4. Rebuild cleanly, run `audit.mjs`, and inspect before vs. after pixels.
