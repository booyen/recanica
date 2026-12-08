# Prototyping Fidelity Levels (`wireframe` | `midfi` | `hifi`)

Match prototyping fidelity to the decision at hand — never start in high-fidelity color and gradients before sitemap, navigation, and content structure are aligned.

## 1. Fidelity Modes (`FIDELITY`)

| Level | Visual Medium | Copy & Content | What It Validates |
| :--- | :--- | :--- | :--- |
| **`wireframe`** *(Lo-Fi)* | Monochrome architectural boxes (`#f8f9fb` paper, `#ffffff` cards, `1px solid #cbd2df` borders, `#1c2434` ink, diagonal cross-hatched media frames — zero brand colors, gradients, or shadows) | Structural slot intent (`[HERO HEADLINE: 2-line B2B + B2C outcome]`), plain-English section jobs, navigation items, and sitemap hierarchy (zero `Lorem ipsum`, zero internal `REQ-`/`URS-` IDs) | Sitemap depth, navigation clarity, B2B/B2C user flows, section sequence, and responsive stack (`1280px` & `375px`) |
| **`midfi`** *(Mid-Fi)* | Calibrated neutral grayscale (`#f5f6f8` canvas, `#ffffff` surfaces, `#e8ebf0` muted fills, `#111622` ink, `#1f2937` CTAs — neutral system/sans font, zero brand palette, zero glass/gradients) | Real verified headlines (`<= 3` lines), real `48–68ch` body copy, real data tables, and all 5 interactive states (populated, loading, empty, error + retry, action feedback) | Whether real copy wraps cleanly without stacking, rail alignment, and flow usability without color bias |
| **`hifi`** *(Hi-Fi, Default)* | Full authored brand palette, optical typography, Stage + Frame media, and calibrated elevation/motion | Final outside-in production copy + product-native interactive proofs | Visual craft, brand distinction, AA contrast, and implementation readiness |

## 2. Low-Fi Wireframe Requirements (`FIDELITY: wireframe`)
1. **Interactive Site Map & User Flow Panel:** Include a clear button/modal or expandable tree showing top-level routes (`<= 3` clicks deep) and step-by-step user flows (happy path + key branches).
2. **Explicit Content-Job Labels:** Every wireframe section must state what buyer question or task that band answers so non-designers can approve structure quickly.
3. **Flush Rail & Mobile Stack:** Even in Lo-Fi, follow the Flush Unscrolled Header Rail rule and ship a working `375px` mobile drawer (`>= 44×44px` tap targets).

## 3. Multi-Fidelity Preview Tagging
Tag each mockup HTML file inside `<head>`:
```html
<meta name="recanica-fidelity" content="wireframe"> <!-- or midfi / hifi -->
```
Then run `node <path-to-this-skill>/scripts/mockup-frame.mjs <dir>` — the floating switcher automatically adds `Lo-Fi` / `Mid-Fi` / `Hi-Fi` badges and a fidelity filter bar whenever 2+ levels are present.

## 4. Wireframe → Mid-Fi → Hi-Fi Handoff Checklist
- [ ] Sitemap is shallow (`<= 3` levels) and labels match user mental models.
- [ ] Every section has a `data-section` name and `data-job` question, carried through all levels (`content.md` §4); `flow-check.mjs` reports 0 FAILs.
- [ ] Hero `<h1>` fits `<= 3` lines on desktop and unscrolled `LOGO` aligns flush with `.container`.
- [ ] Mobile drawer and all 5 interactive states work cleanly at `375px`.
- [ ] Approved Information Architecture is locked into `DESIGN.md` before painting `hifi`.
