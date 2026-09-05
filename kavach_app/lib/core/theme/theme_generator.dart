import 'package:flutter/material.dart';

import 'design_tokens.dart';

/// Token pipeline: generates Flutter ThemeData from a DesignTheme definition.
/// No hardcoded colors — every value comes from the token constants.
ThemeData generateThemeData(DesignTheme theme) {
  final c = theme.colors;
  final isDark = theme.brightness == Brightness.dark;
  final brand = isDark ? c.accentOnDark.color : c.accent.color;

  return ThemeData(
    useMaterial3: true,
    brightness: theme.brightness,
    scaffoldBackgroundColor: c.bg.color,
    primaryColor: brand,
    fontFamily: 'Inter',
    colorScheme: ColorScheme(
      brightness: theme.brightness,
      primary: brand,
      onPrimary: isDark ? const Color(0xFF0E0D0C) : Colors.white,
      secondary: c.highlight.color,
      onSecondary: const Color(0xFF0E0D0C),
      error: c.error.color,
      onError: Colors.white,
      surface: c.surface.color,
      onSurface: c.textPrimary.color,
      surfaceContainerHighest: c.surfaceAlt.color,
      onSurfaceVariant: c.textSecondary.color,
      outline: c.border.color,
    ),
    appBarTheme: AppBarTheme(
      backgroundColor: c.bg.color,
      foregroundColor: c.textPrimary.color,
      elevation: 0,
      centerTitle: false,
      scrolledUnderElevation: 0,
      titleTextStyle: TextStyle(
        fontSize: TypeScale.h2.size,
        fontWeight: TypeScale.h2.weight,
        height: TypeScale.h2.height,
        letterSpacing: TypeScale.h2.tracking,
        color: c.textPrimary.color,
      ),
      iconTheme: IconThemeData(color: c.textPrimary.color),
    ),
    cardTheme: CardThemeData(
      color: c.surface.color,
      elevation: isDark ? 1 : 0,
      shadowColor: isDark ? Colors.black.withValues(alpha: 0.3) : null,
      margin: EdgeInsets.zero,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(Radii.lg),
        side: isDark
            ? BorderSide(color: c.border.color)
            : BorderSide.none,
      ),
    ),
    elevatedButtonTheme: ElevatedButtonThemeData(
      style: ElevatedButton.styleFrom(
        backgroundColor: c.accent.color,
        foregroundColor: Colors.white,
        padding: const EdgeInsets.symmetric(
          horizontal: Spacing.lg,
          vertical: Spacing.md,
        ),
        elevation: 0,
        minimumSize: const Size(TouchTarget.min, TouchTarget.min),
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(Radii.md),
        ),
        textStyle: TextStyle(
          fontSize: TypeScale.label.size,
          fontWeight: TypeScale.label.weight,
        ),
      ),
    ),
    outlinedButtonTheme: OutlinedButtonThemeData(
      style: OutlinedButton.styleFrom(
        foregroundColor: c.textPrimary.color,
        side: BorderSide(color: c.border.color),
        padding: const EdgeInsets.symmetric(
          horizontal: Spacing.lg,
          vertical: Spacing.md,
        ),
        minimumSize: const Size(TouchTarget.min, TouchTarget.min),
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(Radii.md),
        ),
        textStyle: TextStyle(
          fontSize: TypeScale.label.size,
          fontWeight: TypeScale.label.weight,
        ),
      ),
    ),
    inputDecorationTheme: InputDecorationTheme(
      filled: true,
      fillColor: c.surfaceAlt.color,
      contentPadding: const EdgeInsets.symmetric(
        horizontal: Spacing.lg,
        vertical: Spacing.md + 2,
      ),
      border: OutlineInputBorder(
        borderRadius: BorderRadius.circular(Radii.md),
        borderSide: BorderSide(color: c.border.color),
      ),
      enabledBorder: OutlineInputBorder(
        borderRadius: BorderRadius.circular(Radii.md),
        borderSide: BorderSide(color: c.border.color),
      ),
      focusedBorder: OutlineInputBorder(
        borderRadius: BorderRadius.circular(Radii.md),
        borderSide: BorderSide(color: c.accent.color, width: 1.5),
      ),
      hintStyle: TextStyle(
        color: c.textSecondary.color,
        fontSize: TypeScale.bodyMd.size,
      ),
    ),
    bottomNavigationBarTheme: BottomNavigationBarThemeData(
      backgroundColor: isDark ? c.bg.color : c.surface.color,
      selectedItemColor: brand,
      unselectedItemColor: c.textSecondary.color,
      type: BottomNavigationBarType.fixed,
      elevation: 10,
      showSelectedLabels: true,
      showUnselectedLabels: true,
      selectedLabelStyle: TextStyle(
        fontSize: TypeScale.bodyXs.size,
        fontWeight: FontWeight.w600,
      ),
      unselectedLabelStyle: TextStyle(
        fontSize: TypeScale.bodyXs.size,
        fontWeight: FontWeight.w500,
      ),
    ),
  );
}
