import { RADIUS_SCALE, THEMES } from "./index.ts";

const outputPath = new URL(
  "../../../surety_app/lib/core/theme/generated_theme_tokens.dart",
  import.meta.url,
);

const dartName = (id: string) => id.replace(/_([a-z])/g, (_, letter) => letter.toUpperCase());
const color = (hex: string) => `Color(0xFF${hex.slice(1).toUpperCase()})`;

const entries = Object.values(THEMES).map((theme) => `
  '${dartName(theme.id)}': GeneratedThemeTokens(
    name: '${theme.name.replaceAll("'", "\\'")}',
    maturity: '${theme.maturity}',
    brightness: '${theme.brightness}',
    contrastTarget: '${theme.contrastTarget}',
    background: ${color(theme.colors.bg.hex)},
    surface: ${color(theme.colors.surface.hex)},
    text: ${color(theme.colors.textPrimary.hex)},
    seed: ${color(theme.colors.accent.hex)},
    error: ${color(theme.colors.error.hex)},
  ),`).join("");

const source = `// GENERATED FILE — DO NOT EDIT.
// Source: packages/platform/design-tokens/index.ts
import 'package:flutter/material.dart';

@immutable
class GeneratedThemeTokens {
  const GeneratedThemeTokens({
    required this.name,
    required this.maturity,
    required this.brightness,
    required this.contrastTarget,
    required this.background,
    required this.surface,
    required this.text,
    required this.seed,
    required this.error,
  });

  final String name;
  final String maturity;
  final String brightness;
  final String contrastTarget;
  final Color background;
  final Color surface;
  final Color text;
  final Color seed;
  final Color error;
}

const generatedThemeTokens = <String, GeneratedThemeTokens>{${entries}
};

abstract final class GeneratedSuretyRadii {
  static const button = ${RADIUS_SCALE.button}.0;
  static const search = ${RADIUS_SCALE.search}.0;
  static const card = ${RADIUS_SCALE.card}.0;
  static const hero = ${RADIUS_SCALE.hero}.0;
  static const sheet = ${RADIUS_SCALE.sheet}.0;
  static const fab = ${RADIUS_SCALE.fab}.0;
}
`;

await Deno.writeTextFile(outputPath, source);
console.log(`Generated ${outputPath.pathname}`);
