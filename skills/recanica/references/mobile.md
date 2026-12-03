# Native Mobile Overlay (SwiftUI · Flutter · Jetpack Compose)

Keep Recanica's 4-step loop; swap web primitives for native platform ergonomics:
- **Navigation & safe areas:** Use native idioms (`NavigationStack`/tab bar on iOS, Material 3 `NavigationBar` on Android, adaptive in Flutter). Respect Dynamic Island/notch, home indicator, and keyboard insets.
- **Home Screen IA Variety:** Don't collapse every mobile home into `greeting header + top balance card + metric chips + list + 4-tab bar`. Consider tactile asymmetric widget mosaics (`1×2` + `1×1` tiles), swipeable card stacks over pull-up activity sheets, or bottom-thumb action hubs while preserving effortless thumb reach.
- **Touch targets:** `>= 44×44pt` (iOS) / `48×48dp` (Android), separating primary and destructive actions.
- **Type & surfaces:** Support system Dynamic Type scaling (never clip text to fixed heights); 2–3 elevation tiers matching `WARMTH`/`VISUAL_DENSITY`; monospaced digits for numbers.
- **States & haptics:** Ship populated, empty, loading, error, and offline/retry states; pair key state changes with light haptics when `MOTION_INTENSITY >= 4`.
- **Verification:** Inspect simulator/emulator screenshots at compact phone (`375–390pt`) and large phone/tablet; apply the same Honesty Rule if no simulator is available.
