# Content Architecture, Copy & Spec Firewall

Never invent marketing copy or ship generic *"Everything you need"* placeholder sections. Derive structure from **real product reality**, then translate every feature for human clarity.

For facts, headlines, voice, proof, offers and conversion, see `marketing.md`.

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
These list what each kind of visitor usually needs **covered**. They are not a page order: the order and shape come from §4.

- **Developer Tool / Open Source / CLI:** Exact install/run command (`>= 14px` readable mono) → proof that it works → concise engineering guarantees → verified docs/benchmark links.
- **B2B SaaS / Cloud Platform:** Crisp 1-sentence buyer outcome → 2–3 core workflows mapped to real product surfaces → clean transparent pricing → customer proof (only if real).
- **Hardware / Climate / Physical Product:** Real acoustic, output, efficiency, and operating ratings framed around lived comfort and savings → verified regional installation partners.
- **Marketing / Agency / Creative Brand:** Distinct POV & voice → selected real work artifacts → crisp scope/engagement → direct booking/contact CTA.

- **Corporate / Group / Institution:** several visitors share one front door, so sort by **who is asking**, not by department. Buyer: *what do you do, at what scale, where?* → Partner or tender board: *have you done this before, are you certified?* → Investor: *latest results and filings* → Candidate: *open roles* → Press: *one named contact*. Give the biggest group the page; give each other group one clear door. Leadership, history, values and CSR appear only when a visitor would decide differently because of them (a mission statement rarely does).

## 4. Section Plan: Wireframe → Mid-Fi → Hi-Fi
Decide sections **before** layout. List the questions this visitor asks, in the order they ask them (*What is it? Is it for me? What do I get? Can I trust it? How do I start?*). **One question, one place to answer it**; a question nobody asks gets no section. Questions say *what* belongs; they do not say how it is arranged. That is the next step.
- Mark each `<section>` with its name and question, and keep the same name at every level: `data-section="services" data-job="What can it do for my side?"`. These are attributes only, never visible text.
- Approved sections carry forward. Merging, renaming or splitting is fine when stated: `data-from="audiences spaces"`. Dropping one silently is not. Reference panels such as a sitemap take `data-note`.
- At each level ask again: did real copy (mid-fi) or a picture (hi-fi) make this section repeat its neighbour? Two sections that filter the same things the same way are one section.

### From questions to structure (required, before the look)
Skipping this step is why sites end up as the same stack of bands with new words.

**First: what kind of front page?** The user’s word wins; otherwise the evidence decides.
- **Focused:** one main visitor, one main job, mostly first visits. Use the five steps below.
- **Portal:** many kinds of visitor, several jobs that matter equally, people return, content keeps changing (associations, media, government, universities, large groups). Structure = **priority**: what leads today, the tasks people come for most, what is new, then every other door. Dense is fine, many links are fine, sections may be shuffled, and no single key is needed. Judge it by *“can each visitor find their door in five seconds?”* Use familiar patterns; cleverness costs returning visitors time. Its identifier is `WHAT LEADS → HOW THEY PICK → WHERE THEY LAND`.
- **Story** or **tool:** read in order, or used rather than read. Let that decide.

For a focused page:
1. **Beside each question, write the shape of its answer:** one fact, a list, a place, a date, steps, a comparison, a story or a tool. The shape suggests the form, so a date is not a paragraph and a place is not a card.
2. **Find the key:** the one thing the visitor knows or chooses that makes the other answers useful (their state, a part, a budget, a deadline, a symptom). Try two or three: change each one and count how many answers change. Most wins. If nothing changes, there is no key, so say so; reading order is then the structure. **A key is not a widget:** it may be an order, a place, a size or a comparison. A “pick your type” control in the hero is one answer among many, and needs the same proof as any other.
3. **Let the links between answers arrange the page.** Most depend on the key: keep it in view and change the answers in place, so several questions share one section. One leads to the next: a sequence. Different people, nothing shared: separate doors at the top. Weighed against each other: side by side. People come back often: newest first. Mix or invent; this is how to decide, not a menu.
4. **Name it with a structure identifier:** `KEY → MOVE → END`, meaning what the page turns on, what the visitor does with it, and where they leave. Record it as `Structure ID` in `DESIGN.md` and as `<main data-structure="…">`.
5. **Test it.** *Swap:* could another kind of organisation use it by changing the words? *Shuffle:* can the sections change order with nothing lost? *Remove the key:* does the page still work the same? A yes to any one means it is still a stack; return to 2. (Focused pages only.)

Different is not the goal, fit is. Menus, contact details and forms stay where people expect them.

## 5. CTA Plan
For every section finish: *“Having just read this, the visitor is ready to ___.”* That is the CTA. Not ready for anything yet? No button.
- **Match readiness:** top of page = the main action plus one lower-commitment option; middle = act on *what was just read* (“Ask about deck beams”, with the form pre-filled); end = the main action again.
- **Say where it goes.** Verb + thing. One destination keeps one name everywhere; one name never leads to two places. Pre-filled links (`data-topic`) may name their topic.
- **Place it where the decision happens.** One card’s action goes in that card; a whole section’s goes beside its heading or directly under the text that earned it; a closing invitation is centred under a symmetrical group. A small button left alone under a full-width grid fails on both counts: remove it first, and move it only if it says something the header does not.
- **One primary per section**, two buttons at most. Different audiences get their own action, not one compromise.
- Run `node <skill>/scripts/flow-check.mjs <dir>`: it catches lost sections, dead links, clashing labels and crowded buttons. Whether the action is the *right* one is yours to judge.

## 6. The Reason Test (Everything on Screen)
Every heading, sentence, number, label, icon, line, badge, button, picture and movement must finish: ***“Without this, the visitor could not ___.”*** Understand, decide, trust, find and do are endings. “It would look empty”, “competitors have one” and “it adds polish” are not: fix emptiness with layout, not with more things.
- Run `node <skill>/scripts/reason-check.mjs <dir> --list`. It prints every item by section; answer each, cut what has no ending, and **report what you cut**.
- Record reasons for large pictures and endless motion as `data-why="…"` (never visible text). Naming what it *is* (“hero image”) is not a reason.
- Not a licence to strip: rhythm, space and one memorable moment (a sentence, a number or a picture as often as an effect) earn their place by making the page easier to read or recognise.

Cards, metrics and sections face 3 more checks:
1. Does it show a **real, non-invented artifact** from the domain/project or clearly mark `[NEED REAL: ...]`?
2. Would removing it reduce a real user's ability to decide or act?
3. Does it fit **one distinct content job** without repeating the band above it?

## 7. Plain-English Copy & Anti-Slop Proof Rules
- **Banned AI Clichés:** *seamless, unlock, elevate, leverage, empower, supercharge, streamline, next-gen, cutting-edge, game-changer, robust, delve, on autopilot*, *"In today's world…"*, *"Not just X, it's Y"*, *"Built/Engineered for…"*, *"zero bloat / zero friction"*.
- **Banned Fake Proof:** No invented user counts (*"10,000+ teams"*), gray fake partner pills, synthetic testimonials, *Lorem ipsum*, or vague CTAs (*Learn more, Click here, Get started now* when a specific verb exists).
- **Label Discipline:** Use plain nouns and concrete action verbs (*Save zone schedule*, *Download thermal log*, *Retry sync*). Only show short metadata eyebrows beside content when genuinely useful — never stacked as pill badges directly above `<h1>`/`<h2>`.
