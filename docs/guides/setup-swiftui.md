# SwiftUI (iOS)


> **Your own font:** use the font your project chose. The token file supplies values; it does not pick a typeface.

Add [`packages/tokens/generated/ios/RecanicaTokens.swift`](../../packages/tokens/generated/ios/RecanicaTokens.swift) to your Xcode target
(or `npx recanica init --stack swiftui`). Add your font files and list them under `UIAppFonts` in Info.plist.

```swift
Text("RM 4,820")
    .font(Recanica.Typography.metric)
    .foregroundStyle(Recanica.Colors.foreground)
    .padding(Recanica.Spacing.panel)
    .background(Recanica.Colors.card, in: RoundedRectangle(cornerRadius: Recanica.Radius.xxl))
    .overlay(RoundedRectangle(cornerRadius: Recanica.Radius.xxl).stroke(Recanica.Colors.border))
```

Colors switch with the system appearance automatically.
