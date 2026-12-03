# Content Architecture & Copy

Decide what content belongs from project truth — never drop a generic SaaS template onto every project.

## 1. Mine Reality, Then Translate Outside-In
- Inspect `README.md`, code, and docs for provable facts — **then translate every internal fact into user pain → user value before writing a single headline**:
  - *Internal fact* (`audit.mjs` + `critique.md`) → *Page copy:* "Catches layout bugs, weak contrast, and AI clichés before you ever see the preview."
  - *Internal fact* (`DESIGN_VARIANCE` / `WARMTH` dials) → *Page copy:* "Steer the look from calm fintech to bold editorial in one sentence."
  - *Internal fact* (1k-token `SKILL.md` + lazy refs) → *Page copy:* "Keeps your AI agent fast and focused without bloating its memory."
- For blank projects, ask ≤ 3 questions: *Who is the reader? What real proof exists now? What is the single next action?*
- **Never fabricate proof.** No invented metrics, fake logo walls, or made-up testimonials. Omit unproven sections or mark `[NEED REAL: ...]`.

## 2. Spec-to-UI Firewall (URS / SRS / PRD / Prompts)
- **Requirements docs are for the builder, never the user.** When building from a URS, SRS, PRD, or prompt, NEVER render requirement IDs (`REQ-3.1`, `FR-04`), section references (*"As per URS §2.4"*), scenario/persona labels (*"Scenario: Finance lead reviewing…"*), wireframe notes, meta-instructions (*"Click a row to test the drawer"*), or awkward spec-derived subtitles inside the UI.
- **No dev/preview chrome inside product screens** (e.g. *"Preview state: Loading / Empty / Error"*) unless the user explicitly asks for a showcase or test harness.
- **Shipped-Product Test:** Every visible string must answer *yes* to: *"Would a real end-user expect to see this exact text in production?"* If not, delete it.

## 3. Archetype Blueprints
- **Dev tool / CLI / skill:** Plain-English outcome hero + copyable install → playable proof (interactive before/after or live demo) → 3 real user outcomes → 3-step usage (*Install → Prompt → Ship*) → optional collapsed *"Under the hood"* spec. *(Cut: `.md` file trees, config-flag tours, logo bars, testimonials, icon grids.)*
- **SaaS / product:** Specific painful job → real product UI/workflow proof → stack integration → transparent pricing or next step. *(Cut: abstract blobs, vague "Fast/Secure/Scalable" cards.)*
- **Portfolio / studio:** Clear positioning → 2–4 real projects (problem → decision → outcome) → process → direct contact. *(Cut: skill % bars, filler essays.)*
- **App / dashboard:** Live status & primary workspace first → main action → secondary detail in drawers/views. *(Cut: marketing banners, spec notes, and dev-state switchers inside an app.)*
- **Docs / editorial:** Direct answer/thesis first → scannable headings → runnable examples → next reading link.

## 4. The 3-Question Cut Test
Before adding any section, verify:
1. What reader question does it answer *here*?
2. What real artifact or fact backs it up?
3. If deleted, does the reader lose something required to act? If not, **cut it**.

## 5. Plain-English, Value-First Copy
- **Sell the value, not the code:** Headlines and cards explain **what changes for the reader** in plain everyday language — never dump `.md`/`.mjs`/`.json` filenames, folder trees, config variable names, token counts, or README implementation trivia as marketing copy. Tuck technical specs into a collapsed disclosure, code tab, or docs link.
- Headlines name the real outcome, not internal mechanics.
- Buttons use exact verbs (*Copy command*, *Create invoice*), never *Learn more* or *Click here*.
- Eyebrows carry real metadata only when needed, never stacked above headlines.
