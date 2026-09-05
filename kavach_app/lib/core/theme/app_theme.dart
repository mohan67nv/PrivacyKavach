import 'package:flutter/material.dart';

import 'design_tokens.dart';
import 'theme_generator.dart';

/// Kavach/Surety App Theme — generated from design tokens.
/// NO hardcoded color values — all sourced from [DesignTokens].
class AppTheme {
  AppTheme._();

  // ─── Token-generated ThemeData ──────────────────────────────────────────────

  static ThemeData get lightTheme => generateThemeData(DesignTokens.light);
  static ThemeData get darkTheme => generateThemeData(DesignTokens.dark);
  static ThemeData get wiseGreenTheme => generateThemeData(DesignTokens.wiseGreen);
  static ThemeData get highContrastTheme => generateThemeData(DesignTokens.highContrast);
  static ThemeData get obsidianDarkTheme => generateThemeData(DesignTokens.obsidian);

  // ─── Spacing (from tokens) ─────────────────────────────────────────────────

  static const double space2xs = Spacing.xxs;
  static const double spaceXs = Spacing.xs;
  static const double spaceSm = Spacing.sm;
  static const double spaceMd = Spacing.md;
  static const double spaceLg = Spacing.lg;
  static const double spaceXl = Spacing.xl;
  static const double space2Xl = Spacing.xxl;
  static const double space3Xl = Spacing.xxxl;

  // ─── Radius (from tokens) ──────────────────────────────────────────────────

  static const double radiusSm = Radii.sm;
  static const double radiusMd = Radii.md;
  static const double radiusLg = Radii.lg;
  static const double radiusXl = Radii.xl;

  // ─── Text Styles (from tokens) ─────────────────────────────────────────────

  static const TextStyle h1 = TextStyle(
    fontSize: 24, fontWeight: FontWeight.w700, height: 1.2, letterSpacing: -0.5,
  );
  static const TextStyle h2 = TextStyle(
    fontSize: 20, fontWeight: FontWeight.w600, height: 1.3, letterSpacing: -0.3,
  );
  static const TextStyle h3 = TextStyle(
    fontSize: 16, fontWeight: FontWeight.w600, height: 1.4, letterSpacing: -0.2,
  );
  static const TextStyle bodyLg = TextStyle(fontSize: 15, height: 1.5);
  static const TextStyle bodyMd = TextStyle(fontSize: 14, height: 1.5);
  static const TextStyle bodySm = TextStyle(fontSize: 13, height: 1.4);
  static const TextStyle bodyXs = TextStyle(fontSize: 12, height: 1.3);
  static const TextStyle label = TextStyle(fontSize: 13, fontWeight: FontWeight.w600);
  static const TextStyle labelMedium = label;
  static const TextStyle labelSm = TextStyle(
    fontSize: 11, fontWeight: FontWeight.w600, letterSpacing: 0.2,
  );

  // ─── Shadows ───────────────────────────────────────────────────────────────

  static List<BoxShadow> get shadowSm => [
    BoxShadow(
      color: Colors.black.withValues(alpha: 0.04),
      blurRadius: 4,
      offset: const Offset(0, 1),
    ),
  ];

  static List<BoxShadow> get shadowMd => [
    BoxShadow(
      color: const Color(0xFF64748B).withValues(alpha: 0.08),
      blurRadius: 12,
      offset: const Offset(0, 4),
    ),
  ];

  // ─── Context Helpers ───────────────────────────────────────────────────────

  static Color backgroundColor(BuildContext context) =>
      Theme.of(context).scaffoldBackgroundColor;
  static Color surfaceColor(BuildContext context) =>
      Theme.of(context).colorScheme.surface;
  static Color borderColor(BuildContext context) =>
      Theme.of(context).colorScheme.outline;
  static Color primaryTextColor(BuildContext context) =>
      Theme.of(context).colorScheme.onSurface;
  static Color secondaryTextColor(BuildContext context) =>
      Theme.of(context).colorScheme.onSurfaceVariant;
  static Color textColorOnBg(BuildContext context) =>
      Theme.of(context).appBarTheme.foregroundColor ??
      Theme.of(context).colorScheme.onSurface;

  // ─── Legacy Aliases (backward compatibility) ────────────────────────────────

  static const Color accent = Color(0xFF2F8F83);
  static const Color accentDark = Color(0xFF53B7A8);
  static const Color highlight = Color(0xFFFAFC82);
  static const Color onHighlight = Color(0xFF0E0D0C);
  static const Color success = Color(0xFF16A34A);
  static const Color warning = Color(0xFFF59E0B);
  static const Color error = Color(0xFFEF4444);
  static const Color info = Color(0xFF2563EB);

  static const TextStyle heading1 = h1;
  static const TextStyle heading2 = h2;
  static const TextStyle heading3 = h3;
  static const TextStyle bodyLarge = bodyLg;
  static const TextStyle bodyMedium = bodyMd;
  static const TextStyle bodySmall = bodySm;
  static const TextStyle headlineLarge = h1;
  static const TextStyle headlineMedium = h2;
  static const TextStyle headlineSmall = h3;
  static const TextStyle titleLarge = h2;
  static const TextStyle titleMedium = h3;
  static const TextStyle labelLarge = label;

  static ThemeData get ghostTheme => darkTheme;
}
