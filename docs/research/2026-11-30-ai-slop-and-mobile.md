# Research: AI slop on web and mobile, and how a mobile design system differs

2026-11-30. Why: new projects kept ignoring Recanica (own components, AI copy, decoration). The fixes so far are `recanica start`, the guards and the slop list ([docs/SLOP.md](../SLOP.md)). This note records the research behind them and the input for the mobile layer, which is the next piece of work.

Most sources are practitioner posts, not studies. Treat them as heuristics. The Material and Flutter docs are the authoritative ones. One academic study ([AAAI/AIES](https://ojs.aaai.org/index.php/AIES/article/download/43227/50787/47333)) looked at 120 interfaces from five AI UI tools and found the gaps were mostly functional (missing states, behaviour), not visual.

## Two kinds of slop

- **Common:** visible at a glance and quick to fix. Mostly catchable by pattern (`recanica check`, `slop`, `guard`).
- **Deep:** the page looks fine, but it's built wrong. Needs the page brief, the page audit and a human review. A regex finds only part of it.

## Website: common

- Small text above a heading (eyebrow: "Features", "Pricing")
- 01 / 02 / 03 and § numbering on sections, cards and calls to action
- Pills on everything: in headings, table headers, metadata; a row of pills as a table filter
- Purple-to-blue gradients, gradient text, glass cards, glows, blur blobs
- Emoji as icons, the sparkle for anything AI, an icon in a tinted circle above every card
- One-sided coloured or thick borders on cards, alerts, dialogs
- The default hero: centred headline, subtitle, two equal buttons ("Get started" / "Learn more")
- Three identical cards in a row, the same section shape repeated
- Everything fades up on scroll, zooms on hover, `transition-all`
- Title Case On Everything; AI phrasing ("seamless", "unlock", "not just X, it's Y")
- Fake proof ("10,000+ users", "99.9% uptime"), placeholder people and companies

## Website: deep

- Everything on one page; no details page, Dialog, Sheet or Tabs
- Components rewritten per page instead of using the system's parts
- No spacing system: random pixel gaps, margins on blocks
- No hierarchy: several primary actions, everything the same weight
- Missing states: empty, loading, error, offline, no results
- Fake interaction: `href="#"`, buttons with no handler, decorative search
- Wrong framing: a product or design-system page written as a status report
- Fake data: sparklines and charts with made-up numbers, status dots on every row
- Accessibility gaps: no alt text, no focus states, low contrast
- Copy that isn't specific to this reader and this product

## Mobile app: common

- A web header and hamburger menu instead of a tab bar or bottom navigation
- Gradient splash screen; three-slide onboarding carousel with emoji
- Every screen built from cards; floating action buttons everywhere
- A toast for every action; bouncy spring motion everywhere
- A custom back arrow that doesn't match the platform
- A landing-page "hero" inside the app

## Mobile app: deep

- A web layout squeezed onto a phone: hover states, tiny links, wide tables
- Tap targets under 44pt (iOS) / 48dp (Android)
- No safe area: content under the notch or home indicator
- Fixed font sizes that ignore the user's text size (Dynamic Type, `sp`)
- Fighting the platform: broken swipe-back, Android back ignored, custom pickers and switches
- Modals for everything instead of a pushed screen or a bottom sheet
- No offline, slow-network, permission or resume states; spinners instead of skeletons
- Identical UI on iOS and Android where conventions differ
- The keyboard covering the field; no next/done handling

## How a mobile design system differs from a web one

| | Web | Mobile |
|---|---|---|
| Input | Mouse, hover, keyboard | Thumb; no hover; gestures (swipe back, pull to refresh) |
| Targets | 24px minimum (WCAG 2.5.8), 44px better | 44pt iOS, 48dp Android minimum; primary actions larger |
| Navigation | Top nav, sidebar, links | Tab bar (iOS), bottom navigation (Android), push/pop, back gesture |
| Layout | Responsive widths | Safe areas, notch, home indicator, keyboard, rotation, foldables |
| Type | rem / px | Must scale with the system setting (Dynamic Type, `sp`) |
| Tokens | CSS variables | No shared styling engine: one token source generated into Dart, Swift, Kotlin |
| Platform | One browser model | Keep one brand; adapt navigation and controls where conventions differ (Material's guidance: adapt when the difference affects understanding) |
| Secondary content | Dialog, page, tab | Bottom sheet, pushed screen, segmented control |
| States | Loading, empty, error | Plus offline, permissions, background and resume, haptics |
| Testing | Browser at 375 / 1280px | Simulator on both platforms, large text, one hand |

What Recanica has for mobile today: generated tokens and theme for Flutter, SwiftUI and Compose, the setup guides, `templates/flutter-starter`.

What's missing, in the order to build it:

1. Mobile foundations in the tokens: touch targets, safe-area rules, a text-scaling type scale, density, motion, haptics roles.
2. A platform-adaptation stance in the rules: one brand, native navigation per platform.
3. Mobile components, Flutter first: button, list row, section, sheet, tab bar, form field, empty / loading / error / offline states.
4. Mobile patterns and page anatomy: list → detail, settings, onboarding, form, search.
5. Mobile slop rules for `.dart`, `.swift`, `.kt`, with tests that each is caught and not over-caught.
6. `kickoff` asks which platforms; `start` and `init` set up the mobile side.

## Sources

Slop:
- [7 Tells that a UI is AI-Generated](https://pages.thefountaininstitute.com/posts/7-tells-that-a-ui-is-ai-generated) · [7 Signs a UI Has Been Vibe Coded](https://www.thefountaininstitute.com/blog/signs-vibe-coded-ui)
- [pixelslop AI slop pattern catalog](https://cdn.jsdelivr.net/npm/pixelslop@0.3.8/dist/skill/resources/ai-slop-patterns.md) · [Anti AI slop ban list](https://github.com/Laith0003/ux-skill/wiki/Anti-AI-slop-ban-list) · [How to detect AI slop in your design](https://github.com/Laith0003/ux-skill/wiki/How-to-detect-AI-slop-in-your-design)
- [Spot the slop: a UI designer's guide](https://world.hey.com/kostac/spot-the-slop-a-ui-designer-s-guide-to-fixing-ai-defaults-4c448c9c) · [Why every AI-built website looks the same](https://dev.to/alanwest/why-every-ai-built-website-looks-the-same-blame-tailwinds-indigo-500-3h2p) · [How to tell if a website is vibe coded](https://www.hustletoai.com/blog/programming-7/how-to-tell-if-a-website-is-vibe-coded-120)
- [3 telltale signs that you used AI to make your app](https://for.you.com/posts/there-are-3-telltale-signs-that-you-used-ai-to-make-your-app-b701b71e) · [Users can tell when your UI was AI-generated](https://dev.to/olehvolos/users-can-tell-when-your-ui-was-ai-generated-and-they-dont-like-it-33kn) · [How to tell if an app was vibe coded](https://axonbuild.com/blog/how-to-tell-if-an-app-was-vibe-coded/) · [Expo: design principles in AI app development](https://expo.dev/blog/how-to-apply-professional-design-principles-in-ai-app-development)

Mobile:
- [Material: cross-platform adaptation](https://material.io/design/platform-guidance/cross-platform-adaptation.html) · [Material: platform adaptation](https://m1.material.io/platforms/platform-adaptation.html)
- [Flutter: adaptive and responsive design](https://docs.flutter.dev/ui/adaptive-responsive.md) · [Flutter: platform adaptations](https://docs.flutter.dev/ui/adaptive-responsive/platform-adaptations.md) · [Flutter: adaptive best practices](https://docs.flutter.dev/ui/adaptive-responsive/best-practices.html)
- [iOS vs Android UI design (UXPin)](https://www.uxpin.com/studio/blog/ios-vs-andoid-ui-design-for-mobile/) · [What is mobile UI (UXPin)](https://www.uxpin.com/studio/blog/what-is-mobile-ui/)
- [Building a real design system for native mobile apps](https://www.designsystemscollective.com/building-a-real-design-system-for-native-mobile-apps-ios-android-7b31535c32d6) · [WCAG, iOS and Android rules](https://www.designsystemscollective.com/a-designers-field-guide-to-wcag-ios-and-android-rules-31ba5d01d46a) · [Figma forum: multi-platform design systems](https://forum.figma.com/t/best-practices-for-multi-platform-ios-android-design-system/34775)
