# Interactive States, Accessibility & Motion

## 1. Required View States
- **Populated:** Real varied lengths (short/long strings, `tabular-nums` for numbers).
- **Empty:** Explains why + one concrete action to create/import the first item.
- **Loading:** Stable skeleton or inline progress with zero layout shift.
- **Error:** Plain cause + direct recovery button (*Retry*, *Edit input*).
- **Feedback:** Immediate confirmation on actions (*Copied*, *Saved*).

## 2. Controls & Forms
- Distinct `default`, `hover`, `active`, `disabled`, and `:focus-visible` states on every control; never strip focus outlines without replacing them.
- `<button>` for actions, real `<a href>` for navigation, explicit `<label for>` on every input.
- Inline field errors preserving user input; `>= 44×44px` mobile touch targets.

## 3. Responsive Overflow
- Zero page-level horizontal scroll at `375px` and `1280px`.
- Tables drop secondary columns or scroll inside their own container; mobile nav collapses cleanly without `…` label truncation.

## 4. Motion (`MOTION_INTENSITY` 1–10)
- `1–3`: `120–160ms` color/border/opacity transitions on hover/focus only.
- `4–7`: `180–280ms` ease-out state transitions (`cubic-bezier(0.22, 1, 0.36, 1)`).
- `8–10`: Expressive spring/scroll choreography reinforcing spatial hierarchy.
- **Optional On-Load & Scroll-Reveal (not mandatory — use when requested or when `MOTION_INTENSITY >= 5`):**
  - *On-load hero:* Staggered `translateY(12px) → 0` + `opacity` (`350–500ms`, `60–80ms` stagger across headline → copy → CTA → focal artifact).
  - *Scroll-reveal:* Lightweight `IntersectionObserver` (`once: true`, `threshold: 0.05`) or the project's installed motion library (`motion`/`framer-motion`).
  - *No-blank-screen safety:* Never trap SSR, above-the-fold, or no-JS elements at `opacity: 0`; progressively add the hidden state only when JS initializes, and reveal anything already in viewport immediately.
- Animate `transform`/`opacity` only; always honor `@media (prefers-reduced-motion: reduce)`.
