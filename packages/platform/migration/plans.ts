import type { MigrationPlan } from "./runner.ts";

export const CONSENT_ARTIFACTS_WORKSPACE_PLAN: MigrationPlan = {
  id: "s0.4-consent-artifacts-workspace",
  entity: "public.consent_artifacts",
  description:
    "Expand, backfill, dual-write, and verify workspace tenancy for consent artifacts",
  targetPhase: "verified",
};
