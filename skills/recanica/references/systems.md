# Systems: Components, Tokens, Interactive States & Motion

Unify component sourcing, shared visual tokens, complete application states, responsive navigation, and calibrated motion into one reliable engineering contract.

## 1. Component Sourcing Ladder (Strict Precedence)
Before writing any custom interactive primitive, check in this exact order:
1. **Existing repo components** (`src/components/ui/`, existing wrappers) — reuse verbatim and match their props/variants. In Fresh mode (`existing.md`) keep their behaviour and replace their look.
2. **Installed UI library** (Radix UI, shadcn/ui, Base UI, React Aria, MUI, Headless UI) — **never hand-roll** `Dialog`, `Select`, `DropdownMenu`, `Popover`, `Tooltip`, `Tabs`, or `Switch` when these packages exist; customize styling over accessible primitives.
3. **Native HTML + ARIA** — crisp `<button>`, `<details>`, native `<input>` when lightweight UI needs no overlay portal.
4. **Custom component** — only for bespoke domain widgets, sharing the exact token contract below.

*Icon Rule:* Use one family: the repo’s own, or one whose weight and shape suit the chosen type. Iconoir is a fallback. Zero emoji as UI icons.

## 2. Shared Token Contract & Geometry
Every component on one surface (buttons, inputs, dialogs, tabs, switches, drawers) must pull from the same CSS variable system:
- Semantic tokens only (`--bg-canvas`, `--bg-surface`, `--bg-elevated`, `--ink-primary`, `--ink-secondary`, `--ink-muted`, `--border-subtle`, as many brand colours as the brand has, `--danger`) — supporting instant light/dark theme parity if toggled.
- Lock **2 radii steps max** across a surface family . Borders, shadows or neither: choose one way and keep it.

## 3. Five Required States & Form Craft
Every interactive data flow must handle all 5 real states gracefully:
1. **Populated:** Crisp hierarchy, aligned `tabular-nums`, keyboard operable.
2. **Loading:** Height-matched shimmer/skeleton placeholders — zero abrupt `0px` collapse or layout jump.
3. **Empty:** Clear explanation + single recovery CTA (e.g., *Clear search*, *Add zone*).
4. **Error:** Non-destructive inline banner or card with human cause + **working Retry CTA**.
5. **Action Feedback:** Explicit inline confirmation, optimistic/disabled pending state on submit (`aria-busy`), and real `disabled` contrast (`opacity` + `cursor-not-allowed`).

- **Forms:** Explicit `<label for="...">` (no placeholder-only inputs), inline field validation on blur/submit, specific error recovery copy, and visible `:focus-visible` ring (`>= 2px`, never suppressed with raw `outline: none`).
- **Tables & Overflow:** Wrap wide grids/tables in `overflow-x: auto` with `min-width: 0` on Grid/Flex parents so mobile (`375px`) never breaks horizontal page bounds.

## 4. Responsive Navigation (`1280px` & `375px`) & Dialog Drawers
- **Desktop (`>= 768px`):** Whatever navigation fits the app's Information Architecture.
- **Mobile (`<= 768px`):** Use an accessible Drawer / `Dialog` component with a `>= 44×44px` menu trigger button, visible close control, `Escape` dismissal, and backdrop tap-to-close.
- **Mobile Contrast Rule (Critical):** Always inspect open mobile drawers in **both** light and dark themes — explicit primary CTA background/ink contrast must hold inside the sheet without inherited header transparency washes.

## 5. Safe Motion (`MOTION_INTENSITY 1–10`)
- `1–3`: Crisp `120–160ms` hover, focus, switch, and active transitions only.
- `4–7`: Purposeful drawer slides, smooth numeric/tab reveals, and staggered mount fades (`transform` + `opacity` only, `< 400ms`).
- `8–10`: Expressive choreography on dedicated interactive stages.
- **Reveal on load and scroll (option, starting defaults):** cosmetic, so it is an option, asked once with the site-type confirmation (`identity.md` §3): **none**, **subtle** or **expressive**. The defaults below are a starting point by site type, from published guidance and a look at real sites, **not a limit**: the user may override any of them for creative intent, and then you build what they asked with craft. Note the choice in `DESIGN.md` (`Motion: subtle (override: user wants X)`). No script fails a deliberate override.
  - **Starting default by type:** corporate, portal, tool and app → **none**, or subtle on photos and card groups only if the user wants it. Editorial, portfolio, campaign, shop → subtle. Product → subtle, plus motion that demonstrates the product.
  - **Starting subtle rule:** reveal supporting images and groups of cards; headings, body text, the h1, key figures, buttons, navigation, forms and tables show at once. Each reveal is `200–300ms` ease-out with a rise of `12px` or less, a stagger of `40ms` or less, plays once, and the page has about 8 at most. Off on phones; everything shows at once under reduced motion. No library; only **expressive** may add one (GSAP, Motion), with the same guards.
  - **Why:** NN/g found text that fades in on scroll slows readers, and that task-focused (financial, B2B) audiences are easily annoyed; fades over about 500ms feel slow and 100–400ms is the range to test; animate once; problems are worse on mobile ([scroll animations](https://www.nngroup.com/articles/scroll-animations/), [scroll fading](https://www.nngroup.com/articles/scroll-fading-101/), [duration](https://nngroup.com/articles/animation-duration)). Material puts entering elements near 225ms, desktop 150–200ms, over 400ms slow. Apple: purposeful, optional, never make people wait. WCAG 2.3.3 (AAA) and WebKit: honour `prefers-reduced-motion`; reduced is not removed. Of four corporate peers checked (Shell, Equinor, TotalEnergies, Ørsted), three did no scroll reveals and one used 600ms on whole sections.
```html
<head> … <script>if ('IntersectionObserver' in window) document.documentElement.classList.add('js')</script>
<style>
@media (min-width: 768px){
.js .reveal{opacity:0;transform:translateY(12px);transition:opacity .25s cubic-bezier(0,0,.2,1),transform .25s cubic-bezier(0,0,.2,1);transition-delay:calc(var(--i,0) * 40ms)}
.js .reveal.in{opacity:1;transform:none}
}
@media (prefers-reduced-motion: reduce){.js .reveal{opacity:1;transform:none;transition:none}}
</style>
<script>/* end of body */
const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -5% 0px' });
document.querySelectorAll('.reveal').forEach((el) => io.observe(el));</script>
```
  Set `--i` (0, 1, 2) on the items of a group for the stagger. **Always:** the hidden state lives only under `.js`, so content shows when scripts fail (`audit.mjs` fails `reveal-hidden-without-js`, a robustness rule, not a taste rule). **QC runs with motion off:** `media-check.mjs` and `seam-shots.mjs` emulate `prefers-reduced-motion`, so screenshots never catch a half-faded page. Judge the motion by watching the page.
- **Mandatory Guard:** Wrap transitions/animations inside `@media (prefers-reduced-motion: reduce)` resetting durations/transforms cleanly, and avoid looping idle bounce or decorative glow pulses.
