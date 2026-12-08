# Content Architecture, Copy & Spec Firewall

Never invent marketing copy or ship generic *"Everything you need"* placeholder sections. Derive structure from **real product reality**, then translate every feature for human clarity.

## 1. Outside-In Value Translation (Mandatory)
Every headline, section title, and card must answer **"What does the buyer get or avoid?"** in plain English within **5 seconds**.

| Internal / Repo Fact (Do NOT ship raw) | Outside-In User Value (Ship this) |
| :--- | :--- |
| Technical spec, rule check, or diagnostic engine | What disaster it catches before launch (zero surprises) |
| Configuration presets, dials, or parameters | The visual/operational outcome the user gets |
| Internal folder, script, JSON, or token architecture | *Keep off the hero* — put under a subtle *"Under the hood"* section only if relevant |

## 2. Spec-to-UI Firewall (URS / SRS / PRD / Prompts)
Internal planning documents describe requirements *for the builder*, not UI copy *for the end user*:
- **Strip 100% of internal IDs & labels:** Never render `REQ-1.2`, `FR-04`, `URS`, `SRS`, `Section 3.2`, scenario names, persona titles, wireframe notes, or AI prompt instructions in visible HTML/JSX.
- **No Dev Chrome in Product UI:** Never place *"Preview Empty/Error/Loading State"* toolbar buttons directly in production pages; drive states through real filtering, offline triggers, or interactive user actions.
- **No Uninvited Spec Footnotes:** Never tack meta subtitles onto headers (*"Designed for fast decision-making per intake spec"*). Write clean UI text a real customer expects.

## 3. Archetype Blueprints (Skip Empty Sections)
- **Developer Tool / Open Source / CLI:** Exact install/run command (`>= 14px` readable mono) → **working interactive slice** → concise engineering guarantees → verified docs/benchmark links.
- **B2B SaaS / Cloud Platform:** Crisp 1-sentence buyer outcome → 2–3 core workflows mapped to real product surfaces → clean transparent pricing → customer proof (only if real).
- **Hardware / Climate / Physical Product:** Real acoustic, output, efficiency, and operating ratings framed around lived comfort and savings → architectural schematics → verified regional installation partners.
- **Marketing / Agency / Creative Brand:** Distinct POV & voice → selected real work artifacts → crisp scope/engagement → direct booking/contact CTA.

## 4. The 3-Question Cut Test
Delete any card, metric, or section that fails these 3 checks:
1. Does it show a **real, non-invented artifact** from the domain/project or clearly mark `[NEED REAL: ...]`?
2. Would removing it reduce a real user's ability to decide or act?
3. Does it fit **one distinct content job** without repeating the band above it?

## 5. Plain-English Copy & Anti-Slop Proof Rules
- **Banned AI Clichés:** *seamless, unlock, elevate, leverage, empower, supercharge, streamline, next-gen, cutting-edge, game-changer, robust, delve, on autopilot*, *"In today's world…"*, *"Not just X, it's Y"*, *"Built/Engineered for…"*, *"zero bloat / zero friction"*.
- **Banned Fake Proof:** No invented user counts (*"10,000+ teams"*), gray fake partner pills, synthetic testimonials, *Lorem ipsum*, or vague CTAs (*Learn more, Click here, Get started now* when a specific verb exists).
- **Label Discipline:** Use plain nouns and concrete action verbs (*Save zone schedule*, *Download thermal log*, *Retry sync*). Only show short metadata eyebrows beside content when genuinely useful — never stacked as pill badges directly above `<h1>`/`<h2>`.
