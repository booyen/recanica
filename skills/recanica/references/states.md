# Interactive States, Accessibility & Motion

Functional gaps — missing states, broken keyboard focus, cramped mobile controls — ruin interfaces faster than imperfect aesthetics. Build every state as first-class UI.

---

## 1. Required View States

Every data-driven or interactive view must design and implement:

| State | What good looks like |
|---|---|
| **Populated** | Real, varied content lengths (short + long strings, large numbers with `tabular-nums`, multi-word labels). |
| **Empty** | Explains *why* it's empty and provides the single concrete action to create or import the first item. |
| **Loading** | Stable layout skeleton or crisp inline progress indicator with no layout shift when data arrives. |
| **Error** | Plain explanation of what failed + a direct recovery control (*Retry*, *Check API key*, *Edit input*). |
| **Success / Feedback** | Immediate, unmistakable confirmation on actions (e.g. *Copied* state on copy buttons, inline saved indicator). |

---

## 2. Control & Form Craft

- **Every interactive element** has distinct `default`, `hover`, `active`, `disabled`, and `:focus-visible` states. Never remove `outline` without replacing it with a high-contrast focus ring.
- **Semantic HTML first:** `<button>` for actions, `<a href="...">` for real destinations, `<label for="...">` tied to every form input (never placeholder-only labels).
- **Inline validation:** Tie errors directly to the field that failed; preserve the user's typed input.
- **Touch targets:** At least `44×44px` hit area on mobile touch controls, with comfortable spacing so adjacent controls don't mis-tap.

---

## 3. Tables, Navigation & Responsive Overflow

- **Zero page-level horizontal scroll** at `375px` and `1280px`.
- **Tables on mobile:** Either drop low-priority columns or scroll horizontally *inside* the table's own framed container — never push the whole viewport sideways.
- **Navigation on mobile:** Collapse cleanly into a real drawer, sheet, or wrapped compact bar — never truncate nav labels with `…` or force awkward sideways scrolling.
- **Short control labels** (buttons, tabs, badges, table headers) stay on one line with enough room; prose wraps naturally.

---

## 4. Motion Discipline

- Calibrate motion strictly to `MOTION_INTENSITY` (`1–10`):
  - `1–3`: Fast `120–160ms` color/border/opacity transitions on hover and focus only.
  - `4–7`: Crisp `180–280ms` ease-out transitions + subtle staggered entry (`translateY(8px) → 0`, `opacity 0 → 1`) on initial reveal.
  - `8–10`: Expressive spring/scroll choreography where it reinforces spatial hierarchy.
- **Performance:** Prefer animating `transform` and `opacity`; avoid animating `width`, `height`, `top`, or `left`.
- **Reduced motion:** Always include `@media (prefers-reduced-motion: reduce)` to disable non-essential transitions and transforms.
