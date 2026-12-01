# Native Mobile Craft Overlay (SwiftUI · Flutter · Jetpack Compose)

Load this overlay when building native mobile apps. Recanica's core loop (brief & content first → craft dials → complete states → visual inspection) stays identical; only the layout and platform primitives change.

---

## 1. Respect Platform Ergonomics First

Never force web marketing layouts onto native screens.

- **Navigation:** Use native platform navigation idioms (`NavigationStack` / tab bar on iOS, `NavigationBar` / Material 3 top bar on Android, platform-adaptive navigation in Flutter). Keep primary destinations reachable in the thumb zone.
- **Safe areas & insets:** Respect status bar, Dynamic Island/notch, home indicator, and software keyboard insets on every screen.
- **Touch targets:** Minimum `44×44pt` (iOS) / `48×48dp` (Android) hit targets, with clear visual separation between destructive and primary actions.

---

## 2. Typography, Density & Surfaces

- **Dynamic Type / Font scaling:** Support system font scaling; never hard-clip text containers to fixed pixel heights when text scales up.
- **Surface hierarchy:** Use 2–3 calm elevation tiers (canvas, grouped card/sheet, hairline separator) matching the project's `WARMTH` and `VISUAL_DENSITY` dials.
- **Tabular numbers:** Apply monospaced digits (`monospacedDigit()` in SwiftUI, `FontFeature.tabularFigures()` in Flutter/Compose) on counters, timers, prices, and tables.

---

## 3. Native Interactive Craft

- **Every screen needs all states:** Populated, empty (with primary action), loading (skeleton or native progress), error (plain recovery action), and offline/retry where network data is involved.
- **Haptics & feedback:** Pair meaningful state transitions (confirm, toggle, error) with restrained native haptics when `MOTION_INTENSITY >= 4`.
- **Lists & scroll:** Avoid nested vertical scroll views; keep headers and sticky actions predictable.

---

## 4. Visual Verification on Mobile

- Inspect rendered simulator/emulator screenshots at **compact phone** (`375–390pt` width) and **large phone / tablet** widths, in both light and dark modes if supported.
- Apply the same **Honesty Rule**: if you cannot run a simulator or inspect screenshots in your environment, say so plainly and ask the user to review on device.
