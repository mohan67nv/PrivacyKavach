import { assert, assertEquals } from "https://deno.land/std@0.192.0/testing/asserts.ts";
import { CAPABILITY_CATALOG } from "../../packages/platform/governance/capabilities.ts";
import { MATURITY_RULES, MATURITY_STATES } from "../../packages/platform/governance/maturities.ts";
import { ORGANIZATION_TEMPLATE_CATALOG } from "../../packages/platform/governance/organization_templates.ts";
import { PERMISSION_CATALOG } from "../../packages/platform/governance/permissions.ts";
import { PURPOSE_CATALOG } from "../../packages/platform/governance/purposes.ts";

function assertUnique(values: readonly string[], label: string) {
  assertEquals(values.length, new Set(values).size, `${label} contains duplicates`);
}

Deno.test("governance catalog contains exactly 19 launch capabilities", () => {
  assertEquals(CAPABILITY_CATALOG.length, 19);
  assertUnique(CAPABILITY_CATALOG.map((entry) => entry.id), "capability IDs");
});

Deno.test("every capability maps to a sprint and existing platform engines", () => {
  const enginePattern = /^(A[1-7]|B[1-9]|C[1-6])$/;
  for (const capability of CAPABILITY_CATALOG) {
    assert(/^S\d+\.\d+$/.test(capability.sprint), `invalid sprint for ${capability.id}`);
    assert(capability.engines.length > 0, `missing engines for ${capability.id}`);
    for (const engine of capability.engines) {
      assert(enginePattern.test(engine), `unknown engine ${engine} for ${capability.id}`);
    }
  }
});

Deno.test("maturity registry enforces security review and honest availability", () => {
  assertUnique(MATURITY_STATES, "maturity states");
  assertEquals(MATURITY_RULES.length, MATURITY_STATES.length);
  for (const rule of MATURITY_RULES) assertEquals(rule.securityReviewRequired, true);
  assertEquals(MATURITY_RULES.find((rule) => rule.maturity === "PREVIEW")?.availability, "LABS");
  assertEquals(MATURITY_RULES.find((rule) => rule.maturity === "READY")?.availability, "DEFAULT");
});

Deno.test("canonical organization matrix contains 11 honest launch entries", () => {
  assertEquals(ORGANIZATION_TEMPLATE_CATALOG.length, 11);
  assertUnique(ORGANIZATION_TEMPLATE_CATALOG.map((entry) => entry.id), "template IDs");
  const family = ORGANIZATION_TEMPLATE_CATALOG.find((entry) => entry.id === "family");
  assert(family);
  assertEquals(family.selectable, false);
  assertEquals(family.availability, "COMING_SOON");
  for (const template of ORGANIZATION_TEMPLATE_CATALOG) {
    if (template.maturity === "PREVIEW") assertEquals(template.availability, "LABS");
    if (template.maturity === "EARLY_ACCESS") assertEquals(template.selectable, false);
    if (template.selectable) assert(template.seedRoles.length > 0, `missing seed roles for ${template.id}`);
  }
});

Deno.test("permission and purpose registries are unique, documented, and consent-aware", () => {
  assertUnique(PERMISSION_CATALOG.map((entry) => entry.id), "permission IDs");
  assertUnique(PURPOSE_CATALOG.map((entry) => entry.code), "purpose codes");
  for (const permission of PERMISSION_CATALOG) assert(permission.description.length > 0);
  for (const purpose of PURPOSE_CATALOG) {
    assert(purpose.description.length > 0);
    assert(purpose.lawfulBases.length > 0);
  }
});
