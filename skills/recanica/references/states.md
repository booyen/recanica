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

## 3. Responsive Layout & Mobile Navigation (`375px` & `1280px`)
- **Mobile navigation decision:**
  - *1–2 short links + 1 CTA* that fit comfortably at `375px` without wrapping or clipping → keep inline cleanly (no unnecessary hamburger).
  - *3+ links or multi-page navigation* → render a **real mobile menu button** (Iconoir menu icon, `>= 44×44px`, `aria-expanded`, `aria-controls`) opening a clean slide-over drawer, sheet, or full-width dropdown panel with `>= 44px` tap rows and Escape-to-close. **Never** silently hide nav links with `display: none` or let labels clip.
- **Zero horizontal overflow & mobile width:** Always use `minmax(0, 1fr)` + `min-width: 0` on CSS Grid columns holding `<pre>` or code blocks so they scroll inside their frame instead of blowing out `375px`. Avoid double-nested horizontal padding inside mobile cards/stages (keep inner content `>= 280px` wide), and keep dark-mode muted/inactive tab text at readable WCAG AA contrast.
- **Diagrams & trees on mobile:** Switch wide horizontal diagrams to a vertical stacked layout at `<= 640px` (never shrink text to unreadable 5px). Use a 2-column CSS Grid instead of space-padded ASCII trees/tables so wrapping never zig-zags.
- **Tables:** Drop secondary columns or scroll horizontally inside their own framed container.

## 4. Motion (`MOTION_INTENSITY` 1–10)
- `1–3`: `120–160ms` color/border/opacity transitions on hover/focus only.
- `4–7`: `180–280ms` ease-out state transitions (`cubic-bezier(0.22, 1, 0.36, 1)`).
- `8–10`: Expressive spring/scroll choreography reinforcing spatial hierarchy.
- **Optional On-Load & Scroll-Reveal (not mandatory — use when requested or when `MOTION_INTENSITY >= 5`):**
  - *On-load hero:* Staggered `translateY(12px) → 0` + `opacity` (`350–500ms`, `60–80ms` stagger across headline → copy → CTA → focal artifact).
  - *Scroll-reveal:* Lightweight `IntersectionObserver` (`once: true`, `threshold: 0.05`) or the project's installed motion library (`motion`/`framer-motion`).
  - *No-blank-screen safety:* Never trap SSR, above-the-fold, or no-JS elements at `opacity: 0`; progressively add the hidden state only when JS initializes, and reveal anything already in viewport immediately.
- Animate `transform`/`opacity` only; always honor `@media (prefers-reduced-motion: reduce)`.
