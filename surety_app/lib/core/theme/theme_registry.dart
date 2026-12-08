import 'package:flutter/material.dart';

import 'generated_theme_tokens.dart';

enum SuretyThemeId {
  executivePaper,
  cyberMidnight,
  highContrast,
  terracottaExecutive,
  forestProfessional,
  oceanBlue,
  royalPurple,
  light,
  dark,
  wiseGreen,
  obsidian,
}

enum ThemeMaturity { ready, beta, preview, compatibility }

enum ContrastTarget { aa, aaa }

@immutable
class SuretyThemeDefinition {
  const SuretyThemeDefinition({
    required this.id,
    required this.name,
    required this.maturity,
    required this.brightness,
    required this.contrastTarget,
    required this.seed,
    required this.background,
    required this.surface,
    required this.text,
    required this.error,
    this.official = true,
    this.selectable = true,
  });

  final SuretyThemeId id;
  final String name;
  final ThemeMaturity maturity;
  final Brightness brightness;
  final ContrastTarget contrastTarget;
  final Color seed;
  final Color background;
  final Color surface;
  final Color text;
  final Color error;
  final bool official;
  final bool selectable;
}

abstract final class SuretyThemeRegistry {
  static const defaultId = SuretyThemeId.executivePaper;

  static const definitions = <SuretyThemeDefinition>[
    SuretyThemeDefinition(
      id: SuretyThemeId.executivePaper,
      name: 'Executive Paper',
      maturity: ThemeMaturity.ready,
      brightness: Brightness.light,
      contrastTarget: ContrastTarget.aa,
      seed: Color(0xFF166534),
      background: Color(0xFFF7F4EC),
      surface: Color(0xFFFFFEFA),
      text: Color(0xFF17211B),
      error: Color(0xFFB42318),
    ),
    SuretyThemeDefinition(
      id: SuretyThemeId.cyberMidnight,
      name: 'Cyber Midnight',
      maturity: ThemeMaturity.ready,
      brightness: Brightness.dark,
      contrastTarget: ContrastTarget.aa,
      seed: Color(0xFF00BFAE),
      background: Color(0xFF090D12),
      surface: Color(0xFF151C22),
      text: Color(0xFFE6FFFB),
      error: Color(0xFFFF7A7A),
    ),
    SuretyThemeDefinition(
      id: SuretyThemeId.highContrast,
      name: 'High Contrast',
      maturity: ThemeMaturity.ready,
      brightness: Brightness.light,
      contrastTarget: ContrastTarget.aaa,
      seed: Color(0xFF005A4E),
      background: Color(0xFFFFFFFF),
      surface: Color(0xFFFFFFFF),
      text: Color(0xFF000000),
      error: Color(0xFF8B0000),
    ),
    SuretyThemeDefinition(
      id: SuretyThemeId.terracottaExecutive,
      name: 'Terracotta Executive',
      maturity: ThemeMaturity.beta,
      brightness: Brightness.light,
      contrastTarget: ContrastTarget.aa,
      seed: Color(0xFF9A4F35),
      background: Color(0xFFF8F1E8),
      surface: Color(0xFFFFFCF7),
      text: Color(0xFF2E211B),
      error: Color(0xFF9B1C1C),
    ),
    SuretyThemeDefinition(
      id: SuretyThemeId.forestProfessional,
      name: 'Forest Professional',
      maturity: ThemeMaturity.preview,
      brightness: Brightness.light,
      contrastTarget: ContrastTarget.aa,
      seed: Color(0xFF216E3A),
      background: Color(0xFFF3F8F4),
      surface: Color(0xFFFFFFFF),
      text: Color(0xFF15261A),
      error: Color(0xFFB42318),
    ),
    SuretyThemeDefinition(
      id: SuretyThemeId.oceanBlue,
      name: 'Ocean Blue',
      maturity: ThemeMaturity.preview,
      brightness: Brightness.light,
      contrastTarget: ContrastTarget.aa,
      seed: Color(0xFF0759C7),
      background: Color(0xFFF0F7FF),
      surface: Color(0xFFFFFFFF),
      text: Color(0xFF10233F),
      error: Color(0xFFB42318),
    ),
    SuretyThemeDefinition(
      id: SuretyThemeId.royalPurple,
      name: 'Royal Purple',
      maturity: ThemeMaturity.preview,
      brightness: Brightness.light,
      contrastTarget: ContrastTarget.aa,
      seed: Color(0xFF5B3CC4),
      background: Color(0xFFF7F4FF),
      surface: Color(0xFFFFFFFF),
      text: Color(0xFF241946),
      error: Color(0xFFB42318),
    ),
    SuretyThemeDefinition(
      id: SuretyThemeId.light,
      name: 'Light',
      maturity: ThemeMaturity.compatibility,
      brightness: Brightness.light,
      contrastTarget: ContrastTarget.aa,
      seed: Color(0xFF2F8F83),
      background: Color(0xFFEFF6F5),
      surface: Color(0xFFFFFFFF),
      text: Color(0xFF0E0D0C),
      error: Color(0xFFB42318),
      official: false,
      selectable: false,
    ),
    SuretyThemeDefinition(
      id: SuretyThemeId.dark,
      name: 'Dark',
      maturity: ThemeMaturity.compatibility,
      brightness: Brightness.dark,
      contrastTarget: ContrastTarget.aa,
      seed: Color(0xFF53B7A8),
      background: Color(0xFF151A1E),
      surface: Color(0xFF272E34),
      text: Color(0xFFD9E0E7),
      error: Color(0xFFF87171),
      official: false,
      selectable: false,
    ),
    SuretyThemeDefinition(
      id: SuretyThemeId.wiseGreen,
      name: 'Wise Green',
      maturity: ThemeMaturity.compatibility,
      brightness: Brightness.light,
      contrastTarget: ContrastTarget.aa,
      seed: Color(0xFF2F8F83),
      background: Color(0xFFD6ECDC),
      surface: Color(0xFFFAF8F3),
      text: Color(0xFF171812),
      error: Color(0xFFB42318),
      official: false,
      selectable: false,
    ),
    SuretyThemeDefinition(
      id: SuretyThemeId.obsidian,
      name: 'Obsidian',
      maturity: ThemeMaturity.compatibility,
      brightness: Brightness.dark,
      contrastTarget: ContrastTarget.aa,
      seed: Color(0xFFE3B05F),
      background: Color(0xFF0A0B0D),
      surface: Color(0xFF1D1D1B),
      text: Color(0xFFF5F2EA),
      error: Color(0xFFF87171),
      official: false,
      selectable: false,
    ),
  ];

  static final byId = {
    for (final definition in definitions) definition.id: definition,
  };
  static final official = definitions
      .where((definition) => definition.official)
      .toList(growable: false);
  static final compatibility = definitions
      .where((definition) => !definition.official)
      .toList(growable: false);

  static SuretyThemeId parseStored(String? value) {
    if (value == null) return defaultId;
    return SuretyThemeId.values.firstWhere(
      (id) => id.name == value,
      orElse: () => defaultId,
    );
  }

  static ThemeData themeFor(SuretyThemeId id, {bool amoled = false}) {
    final definition = byId[id] ?? byId[defaultId]!;
    final generated = generatedThemeTokens[id.name];
    if (generated == null) {
      throw StateError('Generated tokens are missing for ${id.name}.');
    }
    final background = id == SuretyThemeId.cyberMidnight && amoled
        ? Colors.black
        : generated.background;
    final base = ColorScheme.fromSeed(
      seedColor: generated.seed,
      brightness: definition.brightness,
      error: generated.error,
    ).copyWith(surface: generated.surface, onSurface: generated.text);
    return ThemeData(
      useMaterial3: true,
      brightness: definition.brightness,
      colorScheme: base,
      scaffoldBackgroundColor: background,
      fontFamily: 'Inter',
      appBarTheme: AppBarTheme(
        backgroundColor: background,
        foregroundColor: generated.text,
        elevation: 0,
        surfaceTintColor: Colors.transparent,
      ),
      cardTheme: CardThemeData(
        color: generated.surface,
        elevation: 1,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(GeneratedSuretyRadii.card),
        ),
      ),
      navigationBarTheme: NavigationBarThemeData(
        backgroundColor: generated.surface,
        indicatorShape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(GeneratedSuretyRadii.button),
        ),
      ),
      inputDecorationTheme: InputDecorationTheme(
        filled: true,
        fillColor: generated.surface,
        border: OutlineInputBorder(
          borderRadius: BorderRadius.circular(GeneratedSuretyRadii.search),
        ),
      ),
      bottomSheetTheme: BottomSheetThemeData(
        backgroundColor: generated.surface,
        shape: const RoundedRectangleBorder(
          borderRadius: BorderRadius.vertical(
            top: Radius.circular(GeneratedSuretyRadii.sheet),
          ),
        ),
      ),
      floatingActionButtonTheme: FloatingActionButtonThemeData(
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(GeneratedSuretyRadii.fab),
        ),
      ),
    );
  }
}
