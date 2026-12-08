import 'package:flutter/material.dart';

import 'tokens.g.dart';

/// Material 3 theme built from the shared design tokens (packages/design-tokens).
abstract final class AppTheme {
  static ThemeData light() => _build(
        brightness: Brightness.light,
        bg: LightColors.bg,
        surface: LightColors.surface,
        surfaceMuted: LightColors.surfaceMuted,
        border: LightColors.border,
        text: LightColors.text,
        textMuted: LightColors.textMuted,
        primary: LightColors.primary,
        onPrimary: LightColors.primaryText,
        accent: LightColors.accent,
        danger: LightColors.danger,
      );

  static ThemeData dark() => _build(
        brightness: Brightness.dark,
        bg: DarkColors.bg,
        surface: DarkColors.surface,
        surfaceMuted: DarkColors.surfaceMuted,
        border: DarkColors.border,
        text: DarkColors.text,
        textMuted: DarkColors.textMuted,
        primary: DarkColors.primary,
        onPrimary: DarkColors.primaryText,
        accent: DarkColors.accent,
        danger: DarkColors.danger,
      );

  static ThemeData _build({
    required Brightness brightness,
    required Color bg,
    required Color surface,
    required Color surfaceMuted,
    required Color border,
    required Color text,
    required Color textMuted,
    required Color primary,
    required Color onPrimary,
    required Color accent,
    required Color danger,
  }) {
    final scheme = ColorScheme(
      brightness: brightness,
      primary: primary,
      onPrimary: onPrimary,
      secondary: accent,
      onSecondary: onPrimary,
      error: danger,
      onError: Colors.white,
      surface: surface,
      onSurface: text,
      onSurfaceVariant: textMuted,
      surfaceContainerHighest: surfaceMuted,
      outline: border,
      outlineVariant: border,
    );
    final radius = BorderRadius.circular(14);
    return ThemeData(
      useMaterial3: true,
      colorScheme: scheme,
      scaffoldBackgroundColor: bg,
      dividerColor: border,
      appBarTheme: AppBarTheme(
        backgroundColor: brightness == Brightness.light ? BrandColors.navy : surface,
        foregroundColor: Colors.white,
        elevation: 0,
      ),
      cardTheme: CardThemeData(
        color: surface,
        elevation: 0,
        margin: EdgeInsets.zero,
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(18), side: BorderSide(color: border)),
      ),
      navigationBarTheme: NavigationBarThemeData(
        backgroundColor: surface,
        indicatorColor: primary.withValues(alpha: 0.14),
        surfaceTintColor: Colors.transparent,
        elevation: 0,
        height: 68,
        iconTheme: WidgetStateProperty.resolveWith((s) => IconThemeData(color: s.contains(WidgetState.selected) ? primary : textMuted)),
        labelTextStyle: WidgetStateProperty.resolveWith(
          (s) => TextStyle(fontSize: 11, fontWeight: s.contains(WidgetState.selected) ? FontWeight.w700 : FontWeight.w500, color: s.contains(WidgetState.selected) ? primary : textMuted),
        ),
      ),
      chipTheme: ChipThemeData(
        shape: const StadiumBorder(),
        side: BorderSide(color: border),
        backgroundColor: surface,
        selectedColor: primary.withValues(alpha: 0.16),
        checkmarkColor: primary,
        labelStyle: TextStyle(color: text, fontWeight: FontWeight.w500),
        secondaryLabelStyle: TextStyle(color: primary, fontWeight: FontWeight.w700),
      ),
      filledButtonTheme: FilledButtonThemeData(
        style: FilledButton.styleFrom(shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12))),
      ),
      inputDecorationTheme: InputDecorationTheme(
        isDense: true,
        filled: true,
        fillColor: surface,
        border: OutlineInputBorder(borderRadius: radius, borderSide: BorderSide(color: border)),
        enabledBorder: OutlineInputBorder(borderRadius: radius, borderSide: BorderSide(color: border)),
        focusedBorder: OutlineInputBorder(borderRadius: radius, borderSide: BorderSide(color: primary, width: 2)),
      ),
      textTheme: (brightness == Brightness.light ? Typography.material2021().black : Typography.material2021().white)
          .apply(bodyColor: text, displayColor: text),
    );
  }
}
