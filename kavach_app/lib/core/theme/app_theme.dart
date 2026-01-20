import 'package:flutter/material.dart';

/// Kavach App Theme - Enterprise-Grade Design (PhonePe/Groww Inspired)
/// Clean, minimal, whitespace-driven design.
class AppTheme {
  AppTheme._();

  // ============================================
  // THEME COLORS - Light (Primary / Groww Style)
  // ============================================

  // ============================================
  // THEME COLORS - Light (Secure Mint-Gray)
  // ============================================

  static const Color lightBg = Color(0xFFEFF6F5); // Very light mint (Original)
  static const Color lightSurface = Color(0xFFFFFFFF);
  static const Color lightSurfaceAlt = Color(0xFFDCE5E4); // Visible Mint-Gray (Original)
  static const Color lightBorder = Color(0xFFD7E2E0); // Mint-gray
  static const Color lightBorderHover = Color(0xFFBCCBC9);
  
  static const Color lightTextPrimary = Color(0xFF0E0D0C); // Ink
  static const Color lightTextSecondary = Color(0xFF475569); // Slate
  static const Color lightTextMuted = Color(0xFF94A3B8); // Slate-400

  // ============================================
  // THEME COLORS - Dark (Graphite Dark - Google Style)
  // ============================================

  static const Color darkBg = Color(0xFF151A1E); // Graphite BG
  static const Color darkSurface = Color(0xFF272E34); // Surface-2 (Cards)
  static const Color darkSurfaceAlt = Color(0xFF21282E); // Surface-1
  static const Color darkSurfaceNav = Color(0xFF151A1E); // Match BG
  static const Color darkBorder = Color(0xFF2F3840); // Graphite Border
  static const Color darkBorderHover = Color(0xFF454E59);
  
  static const Color darkTextPrimary = Color(0xFFD9E0E7); // Ice White (Readable)
  static const Color darkTextSecondary = Color(0xFFA4AEB7); // Blue Gray
  static const Color darkTextMuted = Color(0xFF5D666D); // Muted Graphite

  // ============================================
  // BRAND COLORS (Premium + Secure)
  // ============================================

  static const Color accent = Color(0xFF2F8F83); // Controlled Teal/Mint (Brand)
  static const Color accentDark = Color(0xFF53B7A8); // Teal pops on dark
  
  static const Color highlight = Color(0xFFFAFC82); // Amber/Yellow (Classy Accent)
  static const Color onHighlight = Color(0xFF0E0D0C);

  static const Color accentBg = Color(0xFFE0F2F1); // Light teal bg
  
  static const Color success = Color(0xFF16A34A);
  static const Color warning = Color(0xFFF59E0B);
  static const Color error = Color(0xFFEF4444);
  static const Color info = Color(0xFF2563EB);

  // Dark Semantic Variants
  static const Color successDark = Color(0xFF22C55E);
  static const Color warningDark = Color(0xFFFBBF24);
  static const Color errorDark = Color(0xFFF87171);
  static const Color infoDark = Color(0xFF60A5FA);

  // ============================================
  // SPACING
  // ============================================

  static const double space2xs = 2;
  static const double spaceXs = 4;
  static const double spaceSm = 8;
  static const double spaceMd = 12;
  static const double spaceLg = 16;
  static const double spaceXl = 20;
  static const double space2Xl = 24;
  static const double space3Xl = 32;

  // ============================================
  // RADIUS
  // ============================================

  static const double radiusSm = 6;
  static const double radiusMd = 10;
  static const double radiusLg = 16;
  static const double radiusXl = 24;

  // ============================================
  // SHADOWS (Soft / Groww Style)
  // ============================================
  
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

  // ============================================
  // TEXT STYLES - Inter (Clean & Professional)
  // ============================================

  static const TextStyle h1 = TextStyle(
    fontSize: 24,
    fontWeight: FontWeight.w700,
    height: 1.2,
    letterSpacing: -0.5,
  );

  static const TextStyle h2 = TextStyle(
    fontSize: 20,
    fontWeight: FontWeight.w600,
    height: 1.3,
    letterSpacing: -0.3,
  );

  static const TextStyle h3 = TextStyle(
    fontSize: 16,
    fontWeight: FontWeight.w600,
    height: 1.4,
    letterSpacing: -0.2,
  );

  static const TextStyle bodyLg = TextStyle(
    fontSize: 15,
    height: 1.5,
  );

  static const TextStyle bodyMd = TextStyle(
    fontSize: 14,
    height: 1.5,
  );

  static const TextStyle bodySm = TextStyle(
    fontSize: 13,
    height: 1.4,
  );

  static const TextStyle label = TextStyle(
    fontSize: 13,
    fontWeight: FontWeight.w600,
  );
  
  static const TextStyle labelMedium = label;

  static const TextStyle bodyXs = TextStyle(
    fontSize: 12,
    height: 1.3,
  );
  
  static const TextStyle labelSm = TextStyle(
    fontSize: 11,
    fontWeight: FontWeight.w600,
    letterSpacing: 0.2,
  );

  // ============================================
  // THEME DATA - LIGHT (Default)
  // ============================================

  static ThemeData get lightTheme => _buildTheme(
    brightness: Brightness.light,
    bg: lightBg,
    surface: lightSurface,
    border: lightBorder,
    textPrimary: lightTextPrimary,
    textSecondary: lightTextSecondary,
  );

  // ============================================
  // THEME DATA - DARK
  // ============================================

  static ThemeData get darkTheme => _buildTheme(
    brightness: Brightness.dark,
    bg: darkBg,
    surface: darkSurface,
    border: darkBorder,
    textPrimary: darkTextPrimary,
    textSecondary: darkTextSecondary,
  );

  // ============================================
  // ---------------------------------------------------------------------------
  // WISE GREEN THEME (Mint/Forest + Yellow)
  // ---------------------------------------------------------------------------
  static const Color greenBg = Color(0xFFD6ECDC); // Light Mint/Sage (UNCHANGED)
  static const Color greenSurface = Color(0xFFFAF8F3); // Warm Beige (clearly distinct on green BG)
  static const Color greenSurfaceAlt = Color(0xFFF5F7F5); // Very Light Gray-Green (subtle for inputs)
  static const Color greenBorder = Color(0xFFB8D4C8); // Soft Mint-Gray Border (visible but subtle)
  static const Color greenTextPrimary = Color(0xFF171812); // Dark Green/Black
  static const Color greenTextSecondary = Color(0xFF475569); // Slate
  static const Color greenAccent = Color(0xFFFBFD81); // Hero Yellow
  static const Color greenAccent2 = Color(0xFFF8F9AD); // Soft Yellow

  static ThemeData get wiseGreenTheme => _buildTheme(
    brightness: Brightness.light, 
    bg: greenBg, 
    surface: greenSurface, 
    border: greenBorder,
    textPrimary: greenTextPrimary,
    textSecondary: greenTextSecondary,
    accentOverride: greenAccent,
    surfaceAltOverride: greenSurfaceAlt,
    textOnBgOverride: greenTextPrimary, // Dark text on light green bg
  ).copyWith(
    scaffoldBackgroundColor: greenBg,
    cardTheme: CardThemeData(
      color: greenSurface,
      elevation: 0,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(16),
        side: const BorderSide(color: greenBorder, width: 1),
      ),
    ),
    dividerTheme: const DividerThemeData(color: greenBorder),
  );

  // ============================================
  // THEME DATA - OBSIDIAN (Asset / Future Use)
  // ============================================

  static ThemeData get obsidianDarkTheme => _buildTheme(
    brightness: Brightness.dark,
    bg: const Color(0xFF0A0B0D), // Obsidian
    surface: const Color(0xFF1D1D1B), // Graphite
    border: const Color(0xFF2F2F2F),
    textPrimary: const Color(0xFFF5F2EA), // Warm Off-White
    textSecondary: const Color(0xFFC9C3B8), // Warm Gray
    accentOverride: const Color(0xFFE3B05F), // Gold Accent
    surfaceAltOverride: const Color(0xFF262626), // Explicitly pass Surface 2
  );

  // ============================================
  // THEME BUILDER
  // ============================================

  static ThemeData _buildTheme({
    required Brightness brightness,
    required Color bg,
    required Color surface,
    required Color border,
    required Color textPrimary,
    required Color textSecondary,
    Color? accentOverride,
    Color? surfaceAltOverride,
    Color? textOnBgOverride, // New Parameter
  }) {
    final isDark = brightness == Brightness.dark;
    final brandColor = isDark ? accentDark : accent;
    final semanticSuccess = isDark ? successDark : success;
    final semanticWarning = isDark ? warningDark : warning;
    final semanticError = isDark ? errorDark : error;
    final semanticInfo = isDark ? infoDark : info;
    
    // Determine Surface Alt (for inputs/panels)
    final surfaceAlt = surfaceAltOverride ?? (isDark ? darkSurfaceAlt : lightSurfaceAlt);
    
    // Determine Text On BG
    final textOnBg = textOnBgOverride ?? textPrimary;

    return ThemeData(
      useMaterial3: true,
      brightness: brightness,
      scaffoldBackgroundColor: bg,
      primaryColor: brandColor,
      fontFamily: 'Inter',

      colorScheme: ColorScheme(
        brightness: brightness,
        primary: brandColor,
        onPrimary: isDark ? const Color(0xFF0E0D0C) : Colors.white,
        secondary: highlight,
        onSecondary: onHighlight,
        error: semanticError,
        onError: Colors.white,
        surface: surface,
        onSurface: textPrimary,
        surfaceContainerHighest: surfaceAlt, // Use calculated surfaceAlt
        onSurfaceVariant: textSecondary,
        outline: border,
        onBackground: textOnBg, // Explicitly set
      ),

      // AppBar
      appBarTheme: AppBarTheme(
        backgroundColor: bg,
        foregroundColor: textOnBg, // AppBar is on BG
        elevation: 0,
        centerTitle: false,
        scrolledUnderElevation: 0,
        titleTextStyle: h2.copyWith(color: textOnBg),
        iconTheme: IconThemeData(color: textOnBg),
      ),

      // Cards
      cardTheme: CardThemeData(
        color: surface,
        elevation: isDark ? 1 : 0,
        shadowColor: isDark ? Colors.black.withValues(alpha: 0.3) : null,
        margin: EdgeInsets.zero,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(radiusLg),
          side: isDark ? BorderSide(color: border) : BorderSide.none,
        ),
      ),

      // Buttons
      elevatedButtonTheme: ElevatedButtonThemeData(
        style: ElevatedButton.styleFrom(
          backgroundColor: accent,
          foregroundColor: Colors.white,
          padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
          elevation: 0,
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(radiusMd),
          ),
          textStyle: label.copyWith(fontSize: 14),
        ),
      ),

      outlinedButtonTheme: OutlinedButtonThemeData(
        style: OutlinedButton.styleFrom(
          foregroundColor: textPrimary,
          side: BorderSide(color: border),
          padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(radiusMd),
          ),
          textStyle: label.copyWith(fontSize: 14),
        ),
      ),
      
      // Inputs
      inputDecorationTheme: InputDecorationTheme(
        filled: true,
        fillColor: surfaceAlt, // Use calculated surfaceAlt

        contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
        border: OutlineInputBorder(
          borderRadius: BorderRadius.circular(radiusMd),
          borderSide: BorderSide(color: border),
        ),
        enabledBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(radiusMd),
          borderSide: BorderSide(color: border),
        ),
        focusedBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(radiusMd),
          borderSide: const BorderSide(color: accent, width: 1.5),
        ),
        hintStyle: TextStyle(color: textSecondary, fontSize: 14),
      ),
      
      // Bottom Nav
      bottomNavigationBarTheme: BottomNavigationBarThemeData(
        backgroundColor: isDark ? darkSurfaceNav : surface,
        selectedItemColor: brandColor,
        unselectedItemColor: textSecondary,
        type: BottomNavigationBarType.fixed,
        elevation: 10,
        showSelectedLabels: true,
        showUnselectedLabels: true,
        selectedLabelStyle: const TextStyle(fontSize: 12, fontWeight: FontWeight.w600),
        unselectedLabelStyle: const TextStyle(fontSize: 12, fontWeight: FontWeight.w500),
      ),
    );
  }



  // ============================================
  // LEGACY & HELPERS
  // ============================================

  static Color backgroundColor(BuildContext context) => Theme.of(context).scaffoldBackgroundColor;
  static Color surfaceColor(BuildContext context) => Theme.of(context).colorScheme.surface;
  static Color borderColor(BuildContext context) => Theme.of(context).colorScheme.outline;
  static Color primaryTextColor(BuildContext context) => Theme.of(context).colorScheme.onSurface;
  
  // New Helper for Text on Background (vs Text on Surface)
  static Color textColorOnBg(BuildContext context) {
    // AppBar uses foregroundColor which we mapped to textOnBg above. 
    return Theme.of(context).appBarTheme.foregroundColor ?? Theme.of(context).colorScheme.onSurface;
  }
  
  static Color secondaryTextColor(BuildContext context) => Theme.of(context).colorScheme.onSurfaceVariant;

  // Backward compatibility
  static const Color bg = darkBg;
  static const Color surface = darkSurface;
  static const Color border = darkBorder;
  static const TextStyle heading1 = h1;
  static const TextStyle heading2 = h2;
  static const TextStyle heading3 = h3;
  static const TextStyle bodyLarge = bodyLg;
  static const TextStyle bodyMedium = bodyMd;
  static const TextStyle bodySmall = bodySm;

  // Restored Legacy Getters
  static const Color background = darkBg;
  static const Color surfaceLight = darkSurfaceAlt;
  static const Color primary = accent;
  static const Color primaryGreen = accent;
  static const Color primaryGreenLight = accent; // Assuming this was used
  static const Color textPrimary = darkTextPrimary;
  static const Color textSecondary = darkTextSecondary; // Added missing getter
  static const Color textTertiary = darkTextMuted;
  
  static const TextStyle headlineLarge = h1;
  static const TextStyle headlineMedium = h2;
  static const TextStyle headlineSmall = h3;
  static const TextStyle titleLarge = h2;
  static const TextStyle titleMedium = h3;
  static const TextStyle labelLarge = label;

  // Ghost Theme - Legacy support
  static ThemeData get ghostTheme => darkTheme;
}
