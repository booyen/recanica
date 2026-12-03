# Recanica v3 — Real-World Learnings Log

*(Lives at repo root outside `skills/recanica/` so installed agents never spend tokens loading it.)*

## 2026-12-01 · Harnica Mockup Tests (Rounds 1–4)

### What worked
- **Step 4 Adversarial Screenshot Roast (`1280px` + `375px`)** caught real layout bugs that static checks missed (CSS Grid `<pre>` blowout, clipped mobile nav, dead 200px bento voids, tiny unreadable horizontal SVGs on mobile).
- **`references/media.md` Stage + Frame backdrop plates** (monochrome ripples, frosted ribbed glass, brushed graphite) dramatically lifted visual quality over flat dark/light voids.

### What broke & how we fixed Recanica v3
1. **Flat "Text + `<pre>` Box" pages & 1 layout in 5 costumes** → Added 6 distinct Layout Topologies, positive CSS/SVG craft recipes, and `references/media.md` (4-tier media ladder + bespoke `generate_image` stage plates).
2. **Prose rules ignored (`01`/`02` numbering, eyebrows above `<h1>`, `Built for…`, `border-l-4`)** → Added zero-dep `scripts/audit.mjs` as a mandatory HARD FAIL gate before presenting work.
3. **Technical README copy instead of non-technical clarity** → Added Outcome-First Plain-English copy rule in `SKILL.md` and `references/content.md` (human outcome in headlines, `.json`/CLI details inside interactive proofs/specs).
4. **SVG `<text>` clipping, right-aligned orphan words, misaligned section widths, lazy 5-box rows** → Required HTML/CSS flex/grid diagram nodes + SVG connectors, shared inner `max-width` edges, left-aligned 2-col grids, and Iconoir as the default icon library.
5. **Inline `<style>` bypassed `missing-reduced-motion`, coarse `mockup-sameness`, reference motif friction, and missing mobile nav drawer** → Fixed `audit.mjs` to scan `<style>` blocks, added stylistic-only `recanica-allow: <rule> (<reason>)`, refined sameness cues, and added the Mobile Navigation Decision Rule + 3 recurring mobile traps (`minmax(0, 1fr)` + `min-width: 0`, vertical diagram stack at `<= 640px`, 2-col CSS Grid over ASCII trees) to `references/states.md`.

## 2026-12-01 · Zero-Reference 6-Direction Validation Run
- **Result:** All 6 original topologies (50/50 split, frosted sage sandbox, obsidian+amber bento, sticky-left warm editorial, daylight relay, vermilion poster + dark band) passed `audit.mjs` (`0 FAIL · 0 WARN`, zero false positives) with zero external reference sites given.
- **Guard proof:** `audit.mjs` caught a real `duplicate-id` (`id="bp-copy"`) before it broke JS tab switching; Tier 3 procedural SVG grain/lighting gracefully handled an image-gen HTTP 429 quota.
- **Polish added:** Clarified inline `1.5px`-stroke Iconoir-style SVGs for zero-dep static HTML (`craft.md`), plus avoiding double-nested mobile padding (`>= 280px` inner width) and keeping dark-mode muted/inactive tabs at AA contrast (`states.md`).

## 2026-12-01 · Corporate Fintech Stress Test (`kiple.com`)
- **What broke:** Forcing 5 different topologies from a dev-tool/editorial list pushed a regulated Malaysian fintech into off-brand studio/editorial serif layouts; cards suffered from pill-tag soup (including fake gray-pill partner "logos"), mismatched CTA button widths, cramped info, weird font combos, gimmicky interactivity (forced calculators/sector matchers), loud cheap-looking cobalt blocks, and `.mobile-drawer a` CSS specificity overriding `.btn-primary` contrast inside open mobile drawers.
- **Fixes shipped:** Made **Domain & Brand Fit** outrank topology variety (`SKILL.md` + `craft.md`), added Corporate/SaaS/Fintech craft grammar, refined the **"Surprise Me"** rule to require earned polish (no gimmicky widgets), added **Expensive Restraint** (soft micro-shadows, restrained brand color) and **1-family sans default** for SaaS/fintech to prevent weird font combos, banned pill-tag soup & misaligned paired CTAs, mandated inspecting **open mobile drawers** in Step 4, and made `ai-hype-copy` waivable for existing client brand copy in `audit.mjs`.

## 2026-12-01 · Self-Dogfooding Run (`website` branch — 2 Mockups + Switcher)
- **Built:** `mockups/obsidian-stage.html` (bespoke generated `obsidian-wave.jpg` backdrop plate + live Before/After `audit.mjs` interactive stage), `mockups/tactile-daylight.html` (Tier 3 procedural fluted-glass stage after image-gen 429 + live Craft Dial Studio), and `mockups/index.html` Desktop/`375px` Mobile switcher.
- **Conflicts caught:** `audit.mjs` flagged intentional "Raw AI Output" demo strings inside `<script>` (resolved via `recanica-allow: ai-hype-copy`); Step 4 screenshot roast caught a `375px` `.hero-grid` blowout (`min-width: 0` fix), a `375px` `.cmd-bar` scrollbar, and an overly dim backdrop scrim — all fixed and re-verified clean (`0 FAIL · 0 WARN`).
- **Next pruning goal:** Merge overlapping `references/*.md` files (currently 10 → target 5) so the skill stays lean and non-bloated.

## 2026-12-03 · Stage 2–3 Copy, Spec Firewall & Anti-Rigidity Creativity Upgrade
- **Spec-to-UI Firewall & Outside-In Copy:** Added `spec-leakage` FAIL rule in `audit.mjs` plus hard rules in `SKILL.md`, `references/content.md`, and `references/anti-slop.md` banning URS/SRS/PRD IDs, doc notes, dev state-switchers, and `.md`/code trivia in UI copy; translate internal facts into user pain → user value.
- **Green Packet Redesign & Competitor Research Synthesis:** Multi-mockup test on `greenpacket.com` caught light/dark sibling convergence and a hero tab-box cliché. Synthesized spatial mechanics (`taste-skill`), font/medium divergence (`ui-ux-pro-max`), and `Distill` + `Bolder` refinement (`Impeccable`) without adding heavy catalogs.
- **Anti-Rigidity & Modern Craft:** Replaced classic serif editorial defaults with **Modern Editorial** (contemporary sans display + art-directed visuals), added mixed-media **Bento Grid Decision Rules** (banning uniform `icon + head + sub` fillers), required a 4-question **Problem → Form** pre-code brief with a **No-Sibling Rule**, and upgraded `references/critique.md` to an 8-point **Creative Director Roast & Self-Reflection**.
- **Rigidity Trap Fix (Collective Ideas + Anti-Cloning):** Writing concrete visual motifs into `craft.md` and `anti-slop.md` caused LLMs to stamp them everywhere and literally clone `polar.sh`. Replaced all hardcoded motifs with **collective creative idea pools**, kept **Persona → 80% Loop → Workspace Topology** in `dashboard.md` without rigid motif mandates, and added a **2-Mode Site Inspection + Anti-Cloning** split in `SKILL.md` / `inspiration.md` / `critique.md` (*Style Reference* vs. *Facts-Only New Brand Direction*).
- **Wireframe-Before-Paint & Creative IA (Beyond Theme Swaps):** Distinct palettes alone still collapsed into the same centered/50-50 hero + `max-width: 1200px` bands + `sidebar + metric bar + table` dashboard + `top balance card + list` mobile home. Removed the `"one consistent max-width edge"` and `"avoid Inter"` constraints, added spatial placement & IA diversity pools (`SKILL.md`, `craft.md`, `dashboard.md`, `mobile.md`), welcomed calm relaxed sans typography, and added the **Grayscale Wireframe & Placement Test** to `critique.md`.
