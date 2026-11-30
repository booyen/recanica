# Flutter


> **Your own font:** use the font your project chose. The token file supplies values; it does not pick a typeface.

Copy [`packages/tokens/generated/flutter/recanica_tokens.dart`](../../packages/tokens/generated/flutter/recanica_tokens.dart) into `lib/theme/`
(or run `npx recanica init --stack flutter` in the project root).

Add your project's font to `pubspec.yaml` and use its family name in your theme:

```yaml
flutter:
  fonts:
    - family: YOUR_FONT_FAMILY
      fonts:
        - asset: assets/fonts/YOUR_FONT-Regular.ttf
        - asset: assets/fonts/YOUR_FONT-Medium.ttf
          weight: 500
```

```dart
import 'theme/recanica_tokens.dart';

MaterialApp(
  theme: recanicaTheme(Brightness.light),
  darkTheme: recanicaTheme(Brightness.dark),
  themeMode: ThemeMode.system,
);

// Direct access
final c = Theme.of(context).brightness == Brightness.dark ? RecanicaColors.dark : RecanicaColors.light;
Text('RM 4,820', style: RecanicaText.metric.copyWith(color: c.foreground));
Padding(padding: const EdgeInsets.all(RecanicaSpacing.panel), child: …);
```
