# Reference & Inspiration Protocol

When a user says *"I want my site to look like Polar.sh"* (or Linear, Stripe, Vercel, Raycast, Apple, Teenage Engineering, etc.), two failure modes happen:
1. **Blind cloning:** Copying their copy structure, logo cadence, or exact palette/assets verbatim — producing an unoriginal knockoff with fake content.
2. **Over-sanitizing:** Running generic anti-slop rules so aggressively that the desired identity gets flattened into a bland default.

Use this protocol to **capture the reference's real poise and identity** while keeping the project original, honest, and high-craft.

---

## 1. Deconstruct Into 6 Transferable DNA Layers

If you can inspect the reference URL or screenshots, look at it directly. Otherwise, analyze its known visual mechanics across six layers — **never copy brand assets, copy, or illustrations**:

| Layer | What to extract (Example: *"like Polar.sh"*) |
|---|---|
| **1. Surface & Polarity** | Deep matte obsidian/charcoal canvas (`#0b0b0d`), slightly lifted dark panels (`#131316`), hairline `1px` low-opacity borders instead of heavy drop shadows. |
| **2. Typography & Scale** | Clean neo-grotesque display headings with tight tracking, calm neutral body text, crisp monospace labels/badges for technical metadata. |
| **3. Spacing & Rhythm** | Generous vertical section breathing room, asymmetric 2-column feature/proof blocks, compact inner control padding. |
| **4. Accent Discipline** | One restrained electric accent reserved strictly for primary actions, active states, and focus rings — never splashed across backgrounds. |
| **5. Signature Proof Format** | Real product artifacts (code blocks, live API/checkout/dashboard cards, terminal commands) instead of decorative illustrations. |
| **6. Motion & Restraint** | Crisp border/background hover shifts, subtle opacity/transform transitions, zero bouncy gimmicks. |

---

## 2. Translate Into Dials + `DESIGN.md`

Map the extracted DNA directly into Recanica's 4 dials and lock **one deliberate differentiation** so the site feels *inspired by* the reference rather than *copied from* it:

```markdown
## Direction (inspired by Polar.sh)
- Dials: DESIGN_VARIANCE 6 · VISUAL_DENSITY 5 · MOTION_INTENSITY 3 · WARMTH 2
- Kept from reference DNA: matte dark surface hierarchy, hairline 1px borders, crisp mono metadata, product-UI proof blocks, restrained accent usage.
- Our own identity twist: distinct font pairing + our own accent hue + content architecture tailored strictly to <this project>'s real features.
```

---

## 3. Conflict Resolution: Reference vs. Recanica Rules

When a reference site's style seems to clash with a general anti-slop heuristic, resolve it cleanly:

- **Non-negotiables ALWAYS win** (even if the reference violates them):
  - Readable contrast (WCAG AA on body text and controls)
  - Visible keyboard focus (`:focus-visible`)
  - Complete interactive states (empty, loading, error, hover, active)
  - Zero horizontal overflow at `375px` and `1280px`
  - Honest, real content (never invent metrics, logos, or testimonials just because the reference has them)
- **Advisory defaults YIELD to the locked reference DNA:**
  - If the reference is ultra-dark matte, use rich off-black surfaces (`#0a0a0c`–`#141418`) rather than fighting dark mode.
  - If the reference uses subtle radial light accents, crisp mono badges, or high-density bento grids *with real product proof inside*, keep them — make sure every slot carries real information, not decorative filler.

---

## 4. Dual Critique Check (Identity + Craft)

During Step 4 (Screenshot-First Visual Critique at `1280px` and `375px`), grade **both**:

1. **Craft & Discipline:** Hierarchy, alignment edges, spacing rhythm, contrast, real content, responsive behavior, interactive states.
2. **Identity Fidelity:** Compare the rendered screenshot against the 6 DNA layers locked in `DESIGN.md`. Ask:
   - *Does this carry the same visual temperature, density, and restraint the user asked for?*
   - *If someone blurred the text, would it feel in the same craft tier as the reference — without looking like a literal copy?*
   - *Did any section accidentally revert to generic AI defaults (bloated padding, loud gradients, 3 identical cards)?*

Fix any drift in either direction before finishing.
