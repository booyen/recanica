# Jetpack Compose (Android)


> **Your own font:** use the font and weights your project chose. The token file supplies values; it does not pick a typeface.

Copy [`packages/tokens/generated/android/RecanicaTokens.kt`](../../packages/tokens/generated/android/RecanicaTokens.kt) into your app
module (package `com.aturanica.recanica`, rename if needed) or run `npx recanica init --stack compose`.

```kotlin
MaterialTheme(colorScheme = recanicaColorScheme(isSystemInDarkTheme())) {
    Surface(color = MaterialTheme.colorScheme.background) { App() }
}

Card(shape = RoundedCornerShape(RecanicaRadius.Xxl), border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline)) {
    Text("RM 4,820", fontSize = RecanicaTextSize.Metric, fontWeight = FontWeight.Normal)
}
```
