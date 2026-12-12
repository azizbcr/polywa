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
    final radius = BorderRadius.circular(Radii.md);
    final base = (brightness == Brightness.light ? Typography.material2021().black : Typography.material2021().white)
        .apply(bodyColor: text, displayColor: text, fontFamily: AppFonts.text);
    // Display styles use Barlow Condensed (heavy industrial headings, like the web).
    TextStyle? display(TextStyle? t, FontWeight w) => t?.copyWith(fontFamily: AppFonts.display, fontWeight: w, letterSpacing: 0);
    final textTheme = base.copyWith(
      displayLarge: display(base.displayLarge, FontWeight.w700),
      displayMedium: display(base.displayMedium, FontWeight.w700),
      displaySmall: display(base.displaySmall, FontWeight.w700),
      headlineLarge: display(base.headlineLarge, FontWeight.w700),
      headlineMedium: display(base.headlineMedium, FontWeight.w700),
      headlineSmall: display(base.headlineSmall, FontWeight.w700),
      titleLarge: display(base.titleLarge, FontWeight.w700),
      titleMedium: display(base.titleMedium, FontWeight.w600),
    );
    final sharp = RoundedRectangleBorder(borderRadius: BorderRadius.circular(Radii.sm));
    return ThemeData(
      useMaterial3: true,
      colorScheme: scheme,
      fontFamily: AppFonts.text,
      scaffoldBackgroundColor: bg,
      dividerColor: border,
      dividerTheme: DividerThemeData(color: border, thickness: 1, space: 1),
      // The orange menu strip of the web, as the app bar.
      appBarTheme: AppBarTheme(
        backgroundColor: brightness == Brightness.light ? primary : surface,
        foregroundColor: brightness == Brightness.light ? Colors.white : text,
        elevation: 0,
        scrolledUnderElevation: 0,
        titleTextStyle: TextStyle(fontFamily: AppFonts.display, fontWeight: FontWeight.w700, fontSize: 22, color: brightness == Brightness.light ? Colors.white : text),
      ),
      cardTheme: CardThemeData(
        color: surface,
        elevation: 0,
        margin: EdgeInsets.zero,
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(Radii.md), side: BorderSide(color: border)),
      ),
      navigationBarTheme: NavigationBarThemeData(
        backgroundColor: surface,
        indicatorColor: primary.withValues(alpha: 0.14),
        indicatorShape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(Radii.md)),
        surfaceTintColor: Colors.transparent,
        elevation: 0,
        height: 66,
        iconTheme: WidgetStateProperty.resolveWith((s) => IconThemeData(color: s.contains(WidgetState.selected) ? primary : textMuted)),
        labelTextStyle: WidgetStateProperty.resolveWith(
          (s) => TextStyle(fontFamily: AppFonts.text, fontSize: 11, fontWeight: s.contains(WidgetState.selected) ? FontWeight.w700 : FontWeight.w500, color: s.contains(WidgetState.selected) ? primary : textMuted),
        ),
      ),
      // Selected chips take an orange tint instead of inverting, so the label colour never depends on state.
      chipTheme: ChipThemeData(
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(Radii.md)),
        side: BorderSide(color: border),
        backgroundColor: surface,
        selectedColor: primary.withValues(alpha: 0.16),
        showCheckmark: false,
        labelStyle: TextStyle(fontFamily: AppFonts.text, color: text, fontWeight: FontWeight.w500),
        secondaryLabelStyle: TextStyle(fontFamily: AppFonts.text, color: text, fontWeight: FontWeight.w600),
      ),
      filledButtonTheme: FilledButtonThemeData(
        style: FilledButton.styleFrom(shape: sharp, padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 14), textStyle: const TextStyle(fontFamily: AppFonts.display, fontSize: 16, fontWeight: FontWeight.w700)),
      ),
      outlinedButtonTheme: OutlinedButtonThemeData(
        style: OutlinedButton.styleFrom(shape: sharp, foregroundColor: text, side: BorderSide(color: border)),
      ),
      segmentedButtonTheme: SegmentedButtonThemeData(
        style: ButtonStyle(
          shape: WidgetStatePropertyAll(sharp),
          backgroundColor: WidgetStateProperty.resolveWith((s) => s.contains(WidgetState.selected) ? text : surface),
          foregroundColor: WidgetStateProperty.resolveWith((s) => s.contains(WidgetState.selected) ? bg : text),
          iconColor: WidgetStateProperty.resolveWith((s) => s.contains(WidgetState.selected) ? bg : text),
        ),
      ),
      inputDecorationTheme: InputDecorationTheme(
        isDense: true,
        filled: true,
        fillColor: surface,
        border: OutlineInputBorder(borderRadius: radius, borderSide: BorderSide(color: border)),
        enabledBorder: OutlineInputBorder(borderRadius: radius, borderSide: BorderSide(color: border)),
        focusedBorder: OutlineInputBorder(borderRadius: radius, borderSide: BorderSide(color: primary, width: 2)),
      ),
      expansionTileTheme: ExpansionTileThemeData(
        shape: const Border(),
        collapsedShape: const Border(),
        iconColor: textMuted,
        collapsedIconColor: textMuted,
      ),
      listTileTheme: ListTileThemeData(
        titleTextStyle: TextStyle(fontFamily: AppFonts.text, fontSize: 16, fontWeight: FontWeight.w500, color: text),
        subtitleTextStyle: TextStyle(fontFamily: AppFonts.text, fontSize: 13.5, color: textMuted, height: 1.35),
      ),
      textTheme: textTheme,
    );
  }
}

/// Font families bundled in pubspec.yaml.
abstract final class AppFonts {
  static const display = 'BarlowCondensed';
  static const text = 'Barlow';
}
