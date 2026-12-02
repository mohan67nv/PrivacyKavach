// =============================================================================
// Platform S5.3 — Templates + Themes D2 Maturity · Deno contract tests
// =============================================================================
import {
  assertEquals,
  assertExists,
} from "https://deno.land/std@0.224.0/assert/mod.ts";

import {
  TEMPLATE_IDS,
  TEMPLATE_MATURITIES,
  SELECTABILITY_MODES,
  TEMPLATE_MATURITY_MAP,
  TEMPLATE_ROLES,
  TEMPLATE_WIDGET_PACKS,
  TEMPLATE_NAV_CONFIGS,
  TERMINOLOGY_PACKS,
  SEED_PACK_STATUSES,
  THEME_IDS,
  THEME_MATURITY_MAP,
  CO_BRAND_MODES,
  TEMPLATES_THEMES_RPC,
  TEMPLATES_THEMES_RPC_COUNT,
  type TemplateContract,
  type SeedPack,
  type ThemeMaturityEntry,
  type CobrandConfig,
  type WidgetPackEntry,
  type NavConfigEntry,
  type TerminologyEntry,
} from "../../packages/platform/templates/index.ts";

import { EVENT_CATALOG_V1 } from "../../packages/platform/events/catalog.ts";

Deno.test("Template IDs", async (t) => {
  await t.step("11 canonical template IDs", () => {
    assertEquals(TEMPLATE_IDS.length, 11);
  });

  await t.step("includes all canonical templates", () => {
    const ids = TEMPLATE_IDS as readonly string[];
    assertEquals(ids.includes("individual"), true);
    assertEquals(ids.includes("ca"), true);
    assertEquals(ids.includes("lawyer"), true);
    assertEquals(ids.includes("financial_advisor"), true);
    assertEquals(ids.includes("sme"), true);
    assertEquals(ids.includes("hospital"), true);
    assertEquals(ids.includes("school"), true);
    assertEquals(ids.includes("enterprise"), true);
    assertEquals(ids.includes("government"), true);
    assertEquals(ids.includes("custom_organization"), true);
    assertEquals(ids.includes("family"), true);
  });
});

Deno.test("Template Maturities", async (t) => {
  await t.step("5 maturity levels", () => {
    assertEquals(TEMPLATE_MATURITIES.length, 5);
  });

  await t.step("includes all expected levels", () => {
    const m = TEMPLATE_MATURITIES as readonly string[];
    assertEquals(m.includes("ready"), true);
    assertEquals(m.includes("beta"), true);
    assertEquals(m.includes("preview"), true);
    assertEquals(m.includes("early_access"), true);
    assertEquals(m.includes("coming_soon"), true);
  });
});

Deno.test("Selectability Modes", async (t) => {
  await t.step("3 selectability modes", () => {
    assertEquals(SELECTABILITY_MODES.length, 3);
  });

  await t.step("individual is selectable", () => {
    assertEquals(TEMPLATE_MATURITY_MAP.individual.selectability, "selectable");
  });

  await t.step("enterprise requires contact", () => {
    assertEquals(TEMPLATE_MATURITY_MAP.enterprise.selectability, "contact");
  });

  await t.step("family is not selectable", () => {
    assertEquals(TEMPLATE_MATURITY_MAP.family.selectability, "not_selectable");
  });
});

Deno.test("Template Roles", async (t) => {
  await t.step("all 11 templates have roles defined", () => {
    for (const id of TEMPLATE_IDS) {
      assertExists(TEMPLATE_ROLES[id]);
      assertEquals(TEMPLATE_ROLES[id].length > 0, true);
    }
  });

  await t.step("CA has 7 roles including partner and client", () => {
    assertEquals(TEMPLATE_ROLES.ca.length, 7);
    const roles = TEMPLATE_ROLES.ca as readonly string[];
    assertEquals(roles.includes("partner"), true);
    assertEquals(roles.includes("client"), true);
  });
});

Deno.test("Template Widget Packs", async (t) => {
  await t.step("all 11 templates have widget packs", () => {
    for (const id of TEMPLATE_IDS) {
      assertExists(TEMPLATE_WIDGET_PACKS[id]);
      assertEquals(TEMPLATE_WIDGET_PACKS[id].length > 0, true);
    }
  });

  await t.step("every template has quick_actions widget", () => {
    for (const id of TEMPLATE_IDS) {
      const widgets = TEMPLATE_WIDGET_PACKS[id] as readonly string[];
      assertEquals(widgets.includes("quick_actions"), true);
    }
  });
});

Deno.test("Template Nav Configs", async (t) => {
  await t.step("all 11 templates have nav configs", () => {
    for (const id of TEMPLATE_IDS) {
      assertExists(TEMPLATE_NAV_CONFIGS[id]);
      assertEquals(TEMPLATE_NAV_CONFIGS[id].length > 0, true);
    }
  });

  await t.step("every template has home and settings nav", () => {
    for (const id of TEMPLATE_IDS) {
      const nav = TEMPLATE_NAV_CONFIGS[id] as readonly string[];
      assertEquals(nav.includes("home"), true);
      assertEquals(nav.includes("settings"), true);
    }
  });
});

Deno.test("Terminology Packs", async (t) => {
  await t.step("all 11 templates have terminology", () => {
    for (const id of TEMPLATE_IDS) {
      assertExists(TERMINOLOGY_PACKS[id]);
      assertEquals(TERMINOLOGY_PACKS[id].length > 0, true);
    }
  });

  await t.step("hospital uses Patient terminology", () => {
    const hospital = TERMINOLOGY_PACKS.hospital;
    const subject = hospital.find((t: TerminologyEntry) => t.key === "subject");
    assertExists(subject);
    assertEquals(subject!.label, "Patient");
    assertEquals(subject!.plural, "Patients");
  });

  await t.step("school uses Student terminology", () => {
    const school = TERMINOLOGY_PACKS.school;
    const subject = school.find((t: TerminologyEntry) => t.key === "subject");
    assertExists(subject);
    assertEquals(subject!.label, "Student");
  });
});

Deno.test("Seed Pack Statuses", async (t) => {
  await t.step("4 seed pack statuses", () => {
    assertEquals(SEED_PACK_STATUSES.length, 4);
  });
});

Deno.test("Theme IDs", async (t) => {
  await t.step("9 theme IDs (5 existing + 4 new)", () => {
    assertEquals(THEME_IDS.length, 9);
  });

  await t.step("includes original 5 themes", () => {
    const ids = THEME_IDS as readonly string[];
    assertEquals(ids.includes("light"), true);
    assertEquals(ids.includes("dark"), true);
    assertEquals(ids.includes("wise_green"), true);
    assertEquals(ids.includes("high_contrast"), true);
    assertEquals(ids.includes("obsidian"), true);
  });

  await t.step("includes 4 new themes", () => {
    const ids = THEME_IDS as readonly string[];
    assertEquals(ids.includes("terracotta"), true);
    assertEquals(ids.includes("forest"), true);
    assertEquals(ids.includes("ocean"), true);
    assertEquals(ids.includes("royal_purple"), true);
  });
});

Deno.test("Theme Maturity Map", async (t) => {
  await t.step("light/dark/wise_green/high_contrast are ready", () => {
    assertEquals(THEME_MATURITY_MAP.light, "ready");
    assertEquals(THEME_MATURITY_MAP.dark, "ready");
    assertEquals(THEME_MATURITY_MAP.wise_green, "ready");
    assertEquals(THEME_MATURITY_MAP.high_contrast, "ready");
  });

  await t.step("terracotta is beta", () => {
    assertEquals(THEME_MATURITY_MAP.terracotta, "beta");
  });

  await t.step("obsidian/forest/ocean/royal_purple are preview", () => {
    assertEquals(THEME_MATURITY_MAP.obsidian, "preview");
    assertEquals(THEME_MATURITY_MAP.forest, "preview");
    assertEquals(THEME_MATURITY_MAP.ocean, "preview");
    assertEquals(THEME_MATURITY_MAP.royal_purple, "preview");
  });
});

Deno.test("Co-Brand Modes", async (t) => {
  await t.step("4 co-brand modes", () => {
    assertEquals(CO_BRAND_MODES.length, 4);
  });

  await t.step("includes all expected modes", () => {
    const m = CO_BRAND_MODES as readonly string[];
    assertEquals(m.includes("none"), true);
    assertEquals(m.includes("logo_only"), true);
    assertEquals(m.includes("logo_and_colors"), true);
    assertEquals(m.includes("full_custom"), true);
  });
});

Deno.test("RPC endpoints", async (t) => {
  await t.step("14 RPC endpoints defined", () => {
    assertEquals(TEMPLATES_THEMES_RPC_COUNT, 14);
  });

  await t.step("all RPC keys are prefixed with platform.", () => {
    for (const val of Object.values(TEMPLATES_THEMES_RPC)) {
      assertEquals(val.startsWith("platform."), true);
    }
  });
});

Deno.test("Event Catalog includes template/theme events", async (t) => {
  await t.step("14 template/theme events in catalog", () => {
    const templateThemeEvents = EVENT_CATALOG_V1.filter(
      (e) => e.type.startsWith("template.") || e.type.startsWith("theme.")
    );
    assertEquals(templateThemeEvents.length, 14);
  });

  await t.step("template.contract_validated exists", () => {
    const found = EVENT_CATALOG_V1.find((e) => e.type === "template.contract_validated");
    assertExists(found);
    assertEquals(found!.lane, "domain");
  });

  await t.step("theme.cobrand_rejected_contrast is audit lane", () => {
    const found = EVENT_CATALOG_V1.find((e) => e.type === "theme.cobrand_rejected_contrast");
    assertExists(found);
    assertEquals(found!.lane, "audit");
  });
});
