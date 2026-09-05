import 'package:flutter/material.dart';

/// Generated from packages/platform/design-tokens/index.ts
/// This is the Flutter token pipeline output — the single source of truth for
/// all color, spacing, type, radius, and motion values.
///
/// SYNC RULE: any change to the TypeScript tokens MUST be mirrored here.
/// The no-hardcoded-color lint enforces that theme code uses these constants.

// ─── Theme IDs ────────────────────────────────────────────────────────────────

enum DesignThemeId { light, dark, wiseGreen, highContrast, obsidian }

enum ThemeMaturity { ready, preview }

// ─── Color Token ──────────────────────────────────────────────────────────────

class ColorToken {
  final Color color;
  final String label;
  const ColorToken(this.color, this.label);
}

// ─── Theme Colors ─────────────────────────────────────────────────────────────

class ThemeColors {
  final ColorToken bg;
  final ColorToken surface;
  final ColorToken surfaceAlt;
  final ColorToken border;
  final ColorToken textPrimary;
  final ColorToken textSecondary;
  final ColorToken textMuted;
  final ColorToken accent;
  final ColorToken accentOnDark;
  final ColorToken highlight;
  final ColorToken success;
  final ColorToken warning;
  final ColorToken error;
  final ColorToken info;

  const ThemeColors({
    required this.bg,
    required this.surface,
    required this.surfaceAlt,
    required this.border,
    required this.textPrimary,
    required this.textSecondary,
    required this.textMuted,
    required this.accent,
    required this.accentOnDark,
    required this.highlight,
    required this.success,
    required this.warning,
    required this.error,
    required this.info,
  });
}

// ─── Theme Definition ─────────────────────────────────────────────────────────

class DesignTheme {
  final DesignThemeId id;
  final String name;
  final ThemeMaturity maturity;
  final Brightness brightness;
  final String contrastTarget;
  final ThemeColors colors;

  const DesignTheme({
    required this.id,
    required this.name,
    required this.maturity,
    required this.brightness,
    required this.contrastTarget,
    required this.colors,
  });

  bool get isReady => maturity == ThemeMaturity.ready;
}

// ─── Spacing Scale ────────────────────────────────────────────────────────────

abstract final class Spacing {
  static const double xxs = 2;
  static const double xs = 4;
  static const double sm = 8;
  static const double md = 12;
  static const double lg = 16;
  static const double xl = 20;
  static const double xxl = 24;
  static const double xxxl = 32;
  static const double xxxxl = 48;
  static const double xxxxxl = 64;
}

// ─── Radius Scale ─────────────────────────────────────────────────────────────

abstract final class Radii {
  static const double sm = 6;
  static const double md = 10;
  static const double lg = 16;
  static const double xl = 24;
  static const double full = 9999;
}

// ─── Type Scale ───────────────────────────────────────────────────────────────

class TypeToken {
  final double size;
  final FontWeight weight;
  final double height;
  final double tracking;
  const TypeToken(this.size, this.weight, this.height, this.tracking);
}

abstract final class TypeScale {
  static const h1 = TypeToken(24, FontWeight.w700, 1.2, -0.5);
  static const h2 = TypeToken(20, FontWeight.w600, 1.3, -0.3);
  static const h3 = TypeToken(16, FontWeight.w600, 1.4, -0.2);
  static const bodyLg = TypeToken(15, FontWeight.w400, 1.5, 0);
  static const bodyMd = TypeToken(14, FontWeight.w400, 1.5, 0);
  static const bodySm = TypeToken(13, FontWeight.w400, 1.4, 0);
  static const bodyXs = TypeToken(12, FontWeight.w400, 1.3, 0);
  static const label = TypeToken(13, FontWeight.w600, 1.4, 0);
  static const labelSm = TypeToken(11, FontWeight.w600, 1.3, 0.2);
}

// ─── Motion Tokens ────────────────────────────────────────────────────────────

abstract final class Motion {
  static const Duration fast = Duration(milliseconds: 150);
  static const Duration normal = Duration(milliseconds: 250);
  static const Duration slow = Duration(milliseconds: 400);
  static const Duration reducedMotion = Duration.zero;

  static const Curve standard = Curves.easeInOut;
  static const Curve decelerate = Curves.decelerate;
  static const Curve accelerate = Curves.easeIn;
}

// ─── Touch Target ─────────────────────────────────────────────────────────────

abstract final class TouchTarget {
  static const double min = 44.0;
}

// ─── Theme Definitions (generated from contract) ──────────────────────────────

abstract final class DesignTokens {
  static const DesignTheme light = DesignTheme(
    id: DesignThemeId.light,
    name: 'Light',
    maturity: ThemeMaturity.ready,
    brightness: Brightness.light,
    contrastTarget: 'AA',
    colors: ThemeColors(
      bg: ColorToken(Color(0xFFEFF6F5), 'Mint Wash'),
      surface: ColorToken(Color(0xFFFFFFFF), 'White'),
      surfaceAlt: ColorToken(Color(0xFFDCE5E4), 'Mint Gray'),
      border: ColorToken(Color(0xFFD7E2E0), 'Mint Border'),
      textPrimary: ColorToken(Color(0xFF0E0D0C), 'Ink'),
      textSecondary: ColorToken(Color(0xFF475569), 'Slate'),
      textMuted: ColorToken(Color(0xFF94A3B8), 'Slate 400'),
      accent: ColorToken(Color(0xFF2F8F83), 'Teal'),
      accentOnDark: ColorToken(Color(0xFF53B7A8), 'Teal Light'),
      highlight: ColorToken(Color(0xFFFAFC82), 'Amber'),
      success: ColorToken(Color(0xFF16A34A), 'Green 600'),
      warning: ColorToken(Color(0xFFF59E0B), 'Amber 500'),
      error: ColorToken(Color(0xFFEF4444), 'Red 500'),
      info: ColorToken(Color(0xFF2563EB), 'Blue 600'),
    ),
  );

  static const DesignTheme dark = DesignTheme(
    id: DesignThemeId.dark,
    name: 'Dark',
    maturity: ThemeMaturity.ready,
    brightness: Brightness.dark,
    contrastTarget: 'AA',
    colors: ThemeColors(
      bg: ColorToken(Color(0xFF151A1E), 'Graphite'),
      surface: ColorToken(Color(0xFF272E34), 'Surface 2'),
      surfaceAlt: ColorToken(Color(0xFF21282E), 'Surface 1'),
      border: ColorToken(Color(0xFF2F3840), 'Graphite Border'),
      textPrimary: ColorToken(Color(0xFFD9E0E7), 'Ice White'),
      textSecondary: ColorToken(Color(0xFFA4AEB7), 'Blue Gray'),
      textMuted: ColorToken(Color(0xFF5D666D), 'Muted Graphite'),
      accent: ColorToken(Color(0xFF53B7A8), 'Teal Pop'),
      accentOnDark: ColorToken(Color(0xFF53B7A8), 'Teal Pop'),
      highlight: ColorToken(Color(0xFFFAFC82), 'Amber'),
      success: ColorToken(Color(0xFF22C55E), 'Green 500'),
      warning: ColorToken(Color(0xFFFBBF24), 'Amber 400'),
      error: ColorToken(Color(0xFFF87171), 'Red 400'),
      info: ColorToken(Color(0xFF60A5FA), 'Blue 400'),
    ),
  );

  static const DesignTheme wiseGreen = DesignTheme(
    id: DesignThemeId.wiseGreen,
    name: 'Wise Green',
    maturity: ThemeMaturity.ready,
    brightness: Brightness.light,
    contrastTarget: 'AA',
    colors: ThemeColors(
      bg: ColorToken(Color(0xFFD6ECDC), 'Sage'),
      surface: ColorToken(Color(0xFFFAF8F3), 'Warm Beige'),
      surfaceAlt: ColorToken(Color(0xFFF5F7F5), 'Gray Green'),
      border: ColorToken(Color(0xFFB8D4C8), 'Mint Gray'),
      textPrimary: ColorToken(Color(0xFF171812), 'Dark Green'),
      textSecondary: ColorToken(Color(0xFF475569), 'Slate'),
      textMuted: ColorToken(Color(0xFF94A3B8), 'Slate 400'),
      accent: ColorToken(Color(0xFF2F8F83), 'Teal'),
      accentOnDark: ColorToken(Color(0xFF53B7A8), 'Teal Light'),
      highlight: ColorToken(Color(0xFFFBFD81), 'Hero Yellow'),
      success: ColorToken(Color(0xFF16A34A), 'Green 600'),
      warning: ColorToken(Color(0xFFF59E0B), 'Amber 500'),
      error: ColorToken(Color(0xFFEF4444), 'Red 500'),
      info: ColorToken(Color(0xFF2563EB), 'Blue 600'),
    ),
  );

  static const DesignTheme highContrast = DesignTheme(
    id: DesignThemeId.highContrast,
    name: 'High Contrast',
    maturity: ThemeMaturity.ready,
    brightness: Brightness.light,
    contrastTarget: 'AAA',
    colors: ThemeColors(
      bg: ColorToken(Color(0xFFFFFFFF), 'Pure White'),
      surface: ColorToken(Color(0xFFFFFFFF), 'Pure White'),
      surfaceAlt: ColorToken(Color(0xFFF5F5F5), 'Near White'),
      border: ColorToken(Color(0xFF000000), 'Black'),
      textPrimary: ColorToken(Color(0xFF000000), 'Black'),
      textSecondary: ColorToken(Color(0xFF1A1A1A), 'Near Black'),
      textMuted: ColorToken(Color(0xFF4A4A4A), 'Dark Gray'),
      accent: ColorToken(Color(0xFF005A4E), 'Deep Teal'),
      accentOnDark: ColorToken(Color(0xFF005A4E), 'Deep Teal'),
      highlight: ColorToken(Color(0xFFFFD700), 'Gold'),
      success: ColorToken(Color(0xFF006400), 'Dark Green'),
      warning: ColorToken(Color(0xFF8B4513), 'Saddle Brown'),
      error: ColorToken(Color(0xFF8B0000), 'Dark Red'),
      info: ColorToken(Color(0xFF00008B), 'Dark Blue'),
    ),
  );

  static const DesignTheme obsidian = DesignTheme(
    id: DesignThemeId.obsidian,
    name: 'Obsidian',
    maturity: ThemeMaturity.preview,
    brightness: Brightness.dark,
    contrastTarget: 'AA',
    colors: ThemeColors(
      bg: ColorToken(Color(0xFF0A0B0D), 'Obsidian'),
      surface: ColorToken(Color(0xFF1D1D1B), 'Graphite'),
      surfaceAlt: ColorToken(Color(0xFF262626), 'Surface 2'),
      border: ColorToken(Color(0xFF2F2F2F), 'Border'),
      textPrimary: ColorToken(Color(0xFFF5F2EA), 'Warm Off-White'),
      textSecondary: ColorToken(Color(0xFFC9C3B8), 'Warm Gray'),
      textMuted: ColorToken(Color(0xFF7A746B), 'Muted Warm'),
      accent: ColorToken(Color(0xFFE3B05F), 'Gold'),
      accentOnDark: ColorToken(Color(0xFFE3B05F), 'Gold'),
      highlight: ColorToken(Color(0xFFE3B05F), 'Gold'),
      success: ColorToken(Color(0xFF22C55E), 'Green 500'),
      warning: ColorToken(Color(0xFFFBBF24), 'Amber 400'),
      error: ColorToken(Color(0xFFF87171), 'Red 400'),
      info: ColorToken(Color(0xFF60A5FA), 'Blue 400'),
    ),
  );

  static const List<DesignTheme> all = [light, dark, wiseGreen, highContrast, obsidian];
  static List<DesignTheme> get ready => all.where((t) => t.isReady).toList();

  static DesignTheme forId(DesignThemeId id) {
    switch (id) {
      case DesignThemeId.light:
        return light;
      case DesignThemeId.dark:
        return dark;
      case DesignThemeId.wiseGreen:
        return wiseGreen;
      case DesignThemeId.highContrast:
        return highContrast;
      case DesignThemeId.obsidian:
        return obsidian;
    }
  }
}
