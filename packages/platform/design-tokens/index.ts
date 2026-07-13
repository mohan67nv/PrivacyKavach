// =============================================================================
// Platform · Design Tokens (ADR-0027) — The single source of truth for the
// design system. Generates Flutter/CSS theme values.
//
// FROZEN ARCHITECTURE: §A4 Preference Cascade resolves theme at runtime.
// This package defines the TOKEN VALUES, not the resolution logic.
//
// Three READY themes: Light (Mint-Gray), Dark (Graphite), Wise Green.
// High Contrast theme meets AAA (7:1) target.
// Obsidian is a PREVIEW/asset theme (not READY).
//
// D15: theme choice is a preference, not PII.
// =============================================================================

export type ThemeId = "light" | "dark" | "wise_green" | "high_contrast" | "obsidian";
export type ThemeMaturity = "ready" | "preview";

export interface ColorToken {
  hex: string;
  label: string;
}

export interface ThemeDefinition {
  id: ThemeId;
  name: string;
  maturity: ThemeMaturity;
  brightness: "light" | "dark";
  contrastTarget: "AA" | "AAA";
  colors: {
    bg: ColorToken;
    surface: ColorToken;
    surfaceAlt: ColorToken;
    border: ColorToken;
    textPrimary: ColorToken;
    textSecondary: ColorToken;
    textMuted: ColorToken;
    accent: ColorToken;
    accentOnDark: ColorToken;
    highlight: ColorToken;
    success: ColorToken;
    warning: ColorToken;
    error: ColorToken;
    info: ColorToken;
  };
}

export const SPACING_SCALE = {
  "2xs": 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  "2xl": 24,
  "3xl": 32,
  "4xl": 48,
  "5xl": 64,
} as const;

export const RADIUS_SCALE = {
  sm: 6,
  md: 10,
  lg: 16,
  xl: 24,
  full: 9999,
} as const;

export const TYPE_SCALE = {
  h1: { size: 24, weight: 700, height: 1.2, tracking: -0.5 },
  h2: { size: 20, weight: 600, height: 1.3, tracking: -0.3 },
  h3: { size: 16, weight: 600, height: 1.4, tracking: -0.2 },
  bodyLg: { size: 15, weight: 400, height: 1.5, tracking: 0 },
  bodyMd: { size: 14, weight: 400, height: 1.5, tracking: 0 },
  bodySm: { size: 13, weight: 400, height: 1.4, tracking: 0 },
  bodyXs: { size: 12, weight: 400, height: 1.3, tracking: 0 },
  label: { size: 13, weight: 600, height: 1.4, tracking: 0 },
  labelSm: { size: 11, weight: 600, height: 1.3, tracking: 0.2 },
} as const;

export const MOTION = {
  durationFast: 150,
  durationNormal: 250,
  durationSlow: 400,
  easingStandard: "cubic-bezier(0.4, 0.0, 0.2, 1)",
  easingDecelerate: "cubic-bezier(0.0, 0.0, 0.2, 1)",
  easingAccelerate: "cubic-bezier(0.4, 0.0, 1, 1)",
} as const;

export const TOUCH_TARGET_MIN = 44;

export const THEMES: Record<ThemeId, ThemeDefinition> = {
  light: {
    id: "light",
    name: "Light",
    maturity: "ready",
    brightness: "light",
    contrastTarget: "AA",
    colors: {
      bg: { hex: "#EFF6F5", label: "Mint Wash" },
      surface: { hex: "#FFFFFF", label: "White" },
      surfaceAlt: { hex: "#DCE5E4", label: "Mint Gray" },
      border: { hex: "#D7E2E0", label: "Mint Border" },
      textPrimary: { hex: "#0E0D0C", label: "Ink" },
      textSecondary: { hex: "#475569", label: "Slate" },
      textMuted: { hex: "#94A3B8", label: "Slate 400" },
      accent: { hex: "#2F8F83", label: "Teal" },
      accentOnDark: { hex: "#53B7A8", label: "Teal Light" },
      highlight: { hex: "#FAFC82", label: "Amber" },
      success: { hex: "#16A34A", label: "Green 600" },
      warning: { hex: "#F59E0B", label: "Amber 500" },
      error: { hex: "#EF4444", label: "Red 500" },
      info: { hex: "#2563EB", label: "Blue 600" },
    },
  },
  dark: {
    id: "dark",
    name: "Dark",
    maturity: "ready",
    brightness: "dark",
    contrastTarget: "AA",
    colors: {
      bg: { hex: "#151A1E", label: "Graphite" },
      surface: { hex: "#272E34", label: "Surface 2" },
      surfaceAlt: { hex: "#21282E", label: "Surface 1" },
      border: { hex: "#2F3840", label: "Graphite Border" },
      textPrimary: { hex: "#D9E0E7", label: "Ice White" },
      textSecondary: { hex: "#A4AEB7", label: "Blue Gray" },
      textMuted: { hex: "#5D666D", label: "Muted Graphite" },
      accent: { hex: "#53B7A8", label: "Teal Pop" },
      accentOnDark: { hex: "#53B7A8", label: "Teal Pop" },
      highlight: { hex: "#FAFC82", label: "Amber" },
      success: { hex: "#22C55E", label: "Green 500" },
      warning: { hex: "#FBBF24", label: "Amber 400" },
      error: { hex: "#F87171", label: "Red 400" },
      info: { hex: "#60A5FA", label: "Blue 400" },
    },
  },
  wise_green: {
    id: "wise_green",
    name: "Wise Green",
    maturity: "ready",
    brightness: "light",
    contrastTarget: "AA",
    colors: {
      bg: { hex: "#D6ECDC", label: "Sage" },
      surface: { hex: "#FAF8F3", label: "Warm Beige" },
      surfaceAlt: { hex: "#F5F7F5", label: "Gray Green" },
      border: { hex: "#B8D4C8", label: "Mint Gray" },
      textPrimary: { hex: "#171812", label: "Dark Green" },
      textSecondary: { hex: "#475569", label: "Slate" },
      textMuted: { hex: "#94A3B8", label: "Slate 400" },
      accent: { hex: "#2F8F83", label: "Teal" },
      accentOnDark: { hex: "#53B7A8", label: "Teal Light" },
      highlight: { hex: "#FBFD81", label: "Hero Yellow" },
      success: { hex: "#16A34A", label: "Green 600" },
      warning: { hex: "#F59E0B", label: "Amber 500" },
      error: { hex: "#EF4444", label: "Red 500" },
      info: { hex: "#2563EB", label: "Blue 600" },
    },
  },
  high_contrast: {
    id: "high_contrast",
    name: "High Contrast",
    maturity: "ready",
    brightness: "light",
    contrastTarget: "AAA",
    colors: {
      bg: { hex: "#FFFFFF", label: "Pure White" },
      surface: { hex: "#FFFFFF", label: "Pure White" },
      surfaceAlt: { hex: "#F5F5F5", label: "Near White" },
      border: { hex: "#000000", label: "Black" },
      textPrimary: { hex: "#000000", label: "Black" },
      textSecondary: { hex: "#1A1A1A", label: "Near Black" },
      textMuted: { hex: "#4A4A4A", label: "Dark Gray" },
      accent: { hex: "#005A4E", label: "Deep Teal" },
      accentOnDark: { hex: "#005A4E", label: "Deep Teal" },
      highlight: { hex: "#FFD700", label: "Gold" },
      success: { hex: "#006400", label: "Dark Green" },
      warning: { hex: "#8B4513", label: "Saddle Brown" },
      error: { hex: "#8B0000", label: "Dark Red" },
      info: { hex: "#00008B", label: "Dark Blue" },
    },
  },
  obsidian: {
    id: "obsidian",
    name: "Obsidian",
    maturity: "preview",
    brightness: "dark",
    contrastTarget: "AA",
    colors: {
      bg: { hex: "#0A0B0D", label: "Obsidian" },
      surface: { hex: "#1D1D1B", label: "Graphite" },
      surfaceAlt: { hex: "#262626", label: "Surface 2" },
      border: { hex: "#2F2F2F", label: "Border" },
      textPrimary: { hex: "#F5F2EA", label: "Warm Off-White" },
      textSecondary: { hex: "#C9C3B8", label: "Warm Gray" },
      textMuted: { hex: "#7A746B", label: "Muted Warm" },
      accent: { hex: "#E3B05F", label: "Gold" },
      accentOnDark: { hex: "#E3B05F", label: "Gold" },
      highlight: { hex: "#E3B05F", label: "Gold" },
      success: { hex: "#22C55E", label: "Green 500" },
      warning: { hex: "#FBBF24", label: "Amber 400" },
      error: { hex: "#F87171", label: "Red 400" },
      info: { hex: "#60A5FA", label: "Blue 400" },
    },
  },
};

export const READY_THEMES = Object.values(THEMES).filter(
  (t) => t.maturity === "ready"
);

export function contrastRatio(fg: string, bg: string): number {
  const luminance = (hex: string): number => {
    const rgb = hex
      .replace("#", "")
      .match(/.{2}/g)!
      .map((c) => {
        const v = parseInt(c, 16) / 255;
        return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
      });
    return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
  };
  const l1 = luminance(fg);
  const l2 = luminance(bg);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

export function meetsAA(ratio: number): boolean {
  return ratio >= 4.5;
}

export function meetsAAA(ratio: number): boolean {
  return ratio >= 7.0;
}

export const A11Y = {
  minTouchTarget: TOUCH_TARGET_MIN,
  dynamicTypeScaleRange: { min: 0.85, max: 2.0 },
  reducedMotionDuration: 0,
  focusRingWidth: 3,
  focusRingOffset: 2,
} as const;
