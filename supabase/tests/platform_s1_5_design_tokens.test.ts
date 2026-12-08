import { assert, assertEquals } from "https://deno.land/std@0.192.0/testing/asserts.ts";
import {
  A11Y,
  contrastRatio,
  meetsAA,
  meetsAAA,
  MOTION,
  RADIUS_SCALE,
  READY_THEMES,
  SPACING_SCALE,
  THEMES,
  TOUCH_TARGET_MIN,
  TYPE_SCALE,
} from "../../packages/platform/design-tokens/index.ts";

Deno.test("eleven stable theme IDs include seven official and four compatibility themes", () => {
  const ids = Object.keys(THEMES);
  assertEquals(ids.length, 11);
  assert(ids.includes("executive_paper"));
  assert(ids.includes("cyber_midnight"));
  assert(ids.includes("forest_professional"));
  assert(ids.includes("terracotta_executive"));
  assert(ids.includes("ocean_blue"));
  assert(ids.includes("royal_purple"));
  assert(ids.includes("light"));
  assert(ids.includes("dark"));
  assert(ids.includes("wise_green"));
  assert(ids.includes("high_contrast"));
  assert(ids.includes("obsidian"));
});

Deno.test("three official READY themes", () => {
  assertEquals(READY_THEMES.length, 3);
  const readyIds = READY_THEMES.map((t) => t.id);
  assert(readyIds.includes("executive_paper"));
  assert(readyIds.includes("cyber_midnight"));
  assert(readyIds.includes("high_contrast"));
  assert(!readyIds.includes("light"));
  assert(!readyIds.includes("obsidian"));
});

Deno.test("light theme text/bg contrast passes AA (4.5:1)", () => {
  const light = THEMES.light;
  const ratio = contrastRatio(light.colors.textPrimary.hex, light.colors.bg.hex);
  assert(meetsAA(ratio), `light text/bg ratio ${ratio.toFixed(2)} < 4.5`);
});

Deno.test("dark theme text/bg contrast passes AA (4.5:1)", () => {
  const dark = THEMES.dark;
  const ratio = contrastRatio(dark.colors.textPrimary.hex, dark.colors.bg.hex);
  assert(meetsAA(ratio), `dark text/bg ratio ${ratio.toFixed(2)} < 4.5`);
});

Deno.test("wise green theme text/bg contrast passes AA (4.5:1)", () => {
  const green = THEMES.wise_green;
  const ratio = contrastRatio(green.colors.textPrimary.hex, green.colors.bg.hex);
  assert(meetsAA(ratio), `wise_green text/bg ratio ${ratio.toFixed(2)} < 4.5`);
});

Deno.test("high contrast theme text/bg meets AAA (7:1)", () => {
  const hc = THEMES.high_contrast;
  const ratio = contrastRatio(hc.colors.textPrimary.hex, hc.colors.bg.hex);
  assert(meetsAAA(ratio), `high_contrast text/bg ratio ${ratio.toFixed(2)} < 7.0`);
});

Deno.test("high contrast theme secondary text/surface meets AAA (7:1)", () => {
  const hc = THEMES.high_contrast;
  const ratio = contrastRatio(hc.colors.textSecondary.hex, hc.colors.surface.hex);
  assert(meetsAAA(ratio), `high_contrast secondary/surface ratio ${ratio.toFixed(2)} < 7.0`);
});

Deno.test("spacing scale has 10 values from 2 to 64", () => {
  const values = Object.values(SPACING_SCALE);
  assertEquals(values.length, 10);
  assertEquals(Math.min(...values), 2);
  assertEquals(Math.max(...values), 64);
});

Deno.test("type scale has 9 sizes from 11 to 24", () => {
  const entries = Object.values(TYPE_SCALE);
  assertEquals(entries.length, 9);
  const sizes = entries.map((e) => e.size);
  assertEquals(Math.min(...sizes), 11);
  assertEquals(Math.max(...sizes), 24);
});

Deno.test("motion durations defined and reduced motion is 0", () => {
  assert(MOTION.durationFast > 0);
  assert(MOTION.durationNormal > MOTION.durationFast);
  assert(MOTION.durationSlow > MOTION.durationNormal);
  assertEquals(A11Y.reducedMotionDuration, 0);
});

Deno.test("minimum touch target is 44px", () => {
  assertEquals(TOUCH_TARGET_MIN, 44);
  assertEquals(A11Y.minTouchTarget, 44);
});

Deno.test("radius scale implements the Surety component contract", () => {
  assertEquals(Object.keys(RADIUS_SCALE).length, 7);
  assertEquals(RADIUS_SCALE.button, 18);
  assertEquals(RADIUS_SCALE.search, 20);
  assertEquals(RADIUS_SCALE.card, 24);
  assertEquals(RADIUS_SCALE.hero, 28);
  assertEquals(RADIUS_SCALE.sheet, 30);
  assertEquals(RADIUS_SCALE.fab, 32);
  assertEquals(RADIUS_SCALE.full, 9999);
});

Deno.test("every theme has all required color tokens", () => {
  const requiredKeys = [
    "bg", "surface", "surfaceAlt", "border",
    "textPrimary", "textSecondary", "textMuted",
    "accent", "accentOnDark", "highlight",
    "success", "warning", "error", "info",
  ];
  for (const theme of Object.values(THEMES)) {
    for (const key of requiredKeys) {
      assert(
        key in theme.colors,
        `theme ${theme.id} missing color token: ${key}`
      );
      const token = theme.colors[key as keyof typeof theme.colors];
      assert(token.hex.startsWith("#"), `${theme.id}.${key} hex invalid: ${token.hex}`);
      assert(token.label.length > 0, `${theme.id}.${key} has no label`);
    }
  }
});

Deno.test("every official theme meets its declared text/background contrast target", () => {
  const officialIds = [
    "executive_paper",
    "cyber_midnight",
    "high_contrast",
    "terracotta_executive",
    "forest_professional",
    "ocean_blue",
    "royal_purple",
  ] as const;
  for (const id of officialIds) {
    const theme = THEMES[id];
    const ratio = contrastRatio(theme.colors.textPrimary.hex, theme.colors.bg.hex);
    const passes = theme.contrastTarget === "AAA" ? meetsAAA(ratio) : meetsAA(ratio);
    assert(passes, `${id} text/background ratio ${ratio.toFixed(2)} misses ${theme.contrastTarget}`);
  }
});
