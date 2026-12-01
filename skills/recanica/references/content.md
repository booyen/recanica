# Content Architecture & Copy

AI-built sites usually fail before a single line of CSS is written: they drop the same generic SaaS template (hero → fake logos → 3 feature cards → fake testimonials → pricing → FAQ) onto every project regardless of what the project actually is.

Use this guide to decide **what content belongs on the page** for a specific project.

---

## 1. Mine Reality First

Before drafting copy or sections:
1. Inspect the project itself (`README.md`, `package.json`, source code, docs, existing screens) to see what is **provably true**.
2. If it's a brand-new project with no code yet, ask at most **3 concrete questions**:
   - *Who is the reader and what are they trying to get done?*
   - *What real proof exists right now (a screenshot, a live command, a real workflow, a real metric)?*
   - *What is the single next action they should take?*
3. **Never fabricate social proof.** No invented user counts (`10,000+ developers`), no fake company logo clouds, no made-up testimonials (`"Game changer!" — Sarah J.`). If a project genuinely wants testimonials or pricing later but doesn't have them yet, either omit the section or insert a clear placeholder marker: `[NEED REAL: 2 customer quotes with names]`.

---

## 2. Content Blueprints by Project Archetype

Choose the structure that matches the project's actual job — not a generic marketing outline:

### Developer Tool / CLI / Library / Skill
1. **Concrete thesis above the fold:** What it does in one plain sentence + copyable install/start command.
2. **Proof immediately after:** A real interactive demo, terminal output, code diff, or before/after artifact — not abstract claims.
3. **How it works:** The actual mechanism or loop (3–5 clear steps), showing why it behaves differently from alternatives.
4. **Configuration / Dials / Surface area:** What the user can tune or expect, shown with real syntax.
5. **Honest boundaries:** What it deliberately does *not* do, so developers trust it.
- *Cut:* Fake logo bars, fluffy testimonials, 3-tier pricing tables (for OSS), "Why choose us?" icon grids.

### SaaS / B2B Product
1. **The specific painful job:** Name the exact workflow problem and who feels it.
2. **Product proof:** Real UI view, interactive preview, or concrete workflow walkthrough showing the product doing the work.
3. **Fit & integration:** How it connects to their existing stack, data, or team.
4. **Transparent next step:** Real pricing, self-serve trial, or direct demo action.
- *Cut:* Abstract 3D blobs, vague benefit cards ("Fast", "Secure", "Scalable"), buzzword slogans.

### Portfolio / Studio / Service
1. **Clear positioning:** What you build/do, for whom, and your point of view.
2. **Selected real work:** 2–4 real projects with problem → decision → outcome (not a wall of 20 unlabeled thumbnails).
3. **How you work:** Process, timeline expectations, or engagement model.
4. **Direct contact:** Clear email, calendar link, or short inquiry prompt.
- *Cut:* Self-rated skill progress bars (`React 95%`), filler "About" essays, generic mission statements.

### Web App / Dashboard / Internal Tool
1. **Immediate utility:** Current state, key numbers, or primary workspace right on entry.
2. **Primary action:** Clear trigger for the main job (Create invoice, New deploy, Review queue).
3. **Secondary detail on demand:** Drawers, detail views, or filters — don't dump every field onto the overview.
- *Cut:* Marketing headlines inside an authenticated app, decorative hero banners above data tables.

### Documentation / Editorial Site
1. **Direct answer or thesis:** What this page covers and who it's for in the first two lines.
2. **Scannable hierarchy:** Meaningful headings that double as a table of contents.
3. **Runnable/concrete examples:** Show the real thing before explaining edge cases.
4. **Clear next path:** One intentional next step at the end.

---

## 3. The 3-Question Cut Test

Run every planned section through these three questions before writing markup:

1. **What specific reader question does this section answer** at this exact point in the scroll?
2. **What real evidence or artifact backs it up** (real UI, code, live preview, real metric, concrete rule)?
3. **If we delete this section, does the reader lose something required to act?**

If a section fails #2 or #3, **delete it**. A sharp 4-section page beats a padded 9-section page every time.

---

## 4. Microcopy Rules

- **Headlines** name the thing and what it does. Avoid slogans that could sit on any company's homepage.
- **Buttons** use specific verbs (`Copy install command`, `Create invoice`, `Open live preview`) — never `Learn more`, `Get started`, or `Click here` when a real verb exists.
- **Metadata & eyebrows** carry real facts (version, status, category, shortcut) — never repeat the headline in uppercase 11px text.
- **Empty & error states** state what happened and offer the exact recovery action.
