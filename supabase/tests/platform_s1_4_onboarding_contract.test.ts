import { assert, assertEquals } from "https://deno.land/std@0.192.0/testing/asserts.ts";
import {
  CANONICAL_TEMPLATES,
  getTemplateSteps,
  isStepRequired,
  isStepSkippable,
  isTrialEligible,
  ONBOARDING_RPC,
  ONBOARDING_STEPS,
  selectableTemplates,
} from "../../packages/platform/onboarding/index.ts";

Deno.test("canonical templates contain exactly 11 entries matching §20.7.1", () => {
  assertEquals(CANONICAL_TEMPLATES.length, 11);
  const ids = CANONICAL_TEMPLATES.map((t) => t.id);
  assertEquals(ids.length, new Set(ids).size, "duplicate template ids");
  assert(ids.includes("individual"));
  assert(ids.includes("chartered_accountant"));
  assert(ids.includes("lawyer"));
  assert(ids.includes("financial_advisor"));
  assert(ids.includes("sme"));
  assert(ids.includes("hospital"));
  assert(ids.includes("school"));
  assert(ids.includes("enterprise"));
  assert(ids.includes("government"));
  assert(ids.includes("custom_organization"));
  assert(ids.includes("family"));
});

Deno.test("selectable templates exclude enterprise, government, and family", () => {
  const selectable = selectableTemplates();
  assertEquals(selectable.length, 8);
  const ids = selectable.map((t) => t.id);
  assert(!ids.includes("enterprise"));
  assert(!ids.includes("government"));
  assert(!ids.includes("family"));
});

Deno.test("trial-eligible templates are professional-tier only", () => {
  assert(isTrialEligible("chartered_accountant"));
  assert(isTrialEligible("lawyer"));
  assert(isTrialEligible("financial_advisor"));
  assert(isTrialEligible("sme"));
  assert(isTrialEligible("custom_organization"));
  assert(!isTrialEligible("individual"));
  assert(!isTrialEligible("hospital"));
  assert(!isTrialEligible("school"));
  assert(!isTrialEligible("family"));
});

Deno.test("onboarding steps catalog has 13 entries with unique keys", () => {
  assertEquals(ONBOARDING_STEPS.length, 13);
  const keys = ONBOARDING_STEPS.map((s) => s.key);
  assertEquals(keys.length, new Set(keys).size, "duplicate step keys");
});

Deno.test("required/skippable steps: invite_team, accessibility_choice, trial_eligibility are optional", () => {
  assert(isStepSkippable("invite_team"));
  assert(isStepSkippable("accessibility_choice"));
  assert(isStepSkippable("trial_eligibility"));
  assert(isStepRequired("welcome"));
  assert(isStepRequired("privacy_explanation"));
  assert(isStepRequired("first_value"));
  assert(isStepRequired("e2ee_explanation"));
});

Deno.test("every template's onboarding steps reference valid step keys", () => {
  const validKeys = new Set(ONBOARDING_STEPS.map((s) => s.key));
  for (const template of CANONICAL_TEMPLATES) {
    for (const step of template.onboardingSteps) {
      assert(validKeys.has(step),
        `template ${template.id} references unknown step: ${step}`);
    }
  }
});

Deno.test("individual template has 6 steps ending with first_value", () => {
  const steps = getTemplateSteps("individual");
  assertEquals(steps.length, 6);
  assertEquals(steps[0], "welcome");
  assertEquals(steps[steps.length - 1], "first_value");
});

Deno.test("CA template has 10 steps including ca_workspace_setup and trial_eligibility", () => {
  const steps = getTemplateSteps("chartered_accountant");
  assertEquals(steps.length, 10);
  assert(steps.includes("ca_workspace_setup"));
  assert(steps.includes("trial_eligibility"));
  assert(steps.includes("role_permission_explanation"));
});

Deno.test("family template has empty onboarding steps (coming_soon)", () => {
  const steps = getTemplateSteps("family");
  assertEquals(steps.length, 0);
});

Deno.test("ONBOARDING_RPC lists all 5 endpoints", () => {
  const endpoints = Object.values(ONBOARDING_RPC);
  assertEquals(endpoints.length, 5);
  assertEquals(endpoints.length, new Set(endpoints).size, "duplicate RPC names");
  assert(endpoints.includes("start_onboarding"));
  assert(endpoints.includes("complete_onboarding_step"));
  assert(endpoints.includes("get_onboarding_progress"));
  assert(endpoints.includes("check_trial_eligibility"));
  assert(endpoints.includes("abandon_onboarding"));
});
