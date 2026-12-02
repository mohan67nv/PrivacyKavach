# ADR-0026 — Onboarding + Template Descriptors + Activation Events

**Status:** Accepted  
**Sprint:** S1.4  
**Engine:** §B2 Organization Lifecycle  
**Date:** 2026-07-12  

## Context

S1.1-S1.3 established identity, workspace administration, and invitation flows. Users can create orgs, accept invitations, and receive personal vaults — but there is no guided first-run experience, no template choice, and no mechanism to track whether a user has reached "first value."

The frozen exit criteria demand:
> "First-run, personal workspace, CA setup, template choice, invite acceptance, privacy/E2EE explanation, role/permission explanation, accessibility choice, trial eligibility and resume/failure paths pass E2E"

## Decision

### 1. Template Descriptors (§20.7.1)

`platform.template_descriptors` stores the 11 canonical organization templates as DATA, not code. Each descriptor declares: maturity, selectability, roles, capabilities, terminology, default widgets, policy defaults, onboarding steps, and trial eligibility. Template instantiation copies defaults into the workspace (D3: later template changes don't stomp customizations).

### 2. Onboarding Step Catalog

`platform.onboarding_steps` is a registry of all possible onboarding steps with metadata (required/optional, category). Templates reference steps by key to define their specific flow ordering.

### 3. Onboarding State Machine

`platform.onboarding_progress` tracks per-user, per-workspace onboarding:
- State: `not_started → in_progress → completed | abandoned`
- Each step tracked individually: `pending → completed | skipped`
- Supports RESUME: calling `start_onboarding` when in_progress returns current state
- Supports RESTART: after abandonment, start_onboarding resets to step 1
- Supports ALREADY_COMPLETED: if completed, returns early with no side effects

### 4. Required vs Optional Steps

Required steps (welcome, privacy_explanation, e2ee_explanation, first_value, etc.) cannot be skipped. Optional steps (invite_team, accessibility_choice, trial_eligibility) can be skipped. The flow is "completed" when the last step in the sequence is reached — remaining optional steps may still be pending.

### 5. Trial Eligibility

`check_trial_eligibility` evaluates three conditions:
1. Template has `trial_eligible = true` (professional-tier templates only)
2. Workspace has not consumed a trial (S0.8's `trial_state.consumed`)
3. Workspace is on the free plan (S0.8's `entitlements_projection.plan`)

### 6. Activation Events (D15-compliant)

7 new event types. D15 compliance: activation/onboarding events carry ONLY event name + workspace_id + step_key. Never content, never PII, never behavioral properties. Analytics-lane events are explicitly not domain events — they exist for product telemetry only and can be disabled without affecting functionality.

### 7. Workspace Template Link

`workspaces.template_id` links a workspace to its origin template descriptor. This enables template-specific behavior without coupling to the onboarding state.

## Consequences

- Every new user starts onboarding for their workspace. The flow is template-specific.
- Partial onboarding is resumable (app can be closed mid-flow and resumed).
- Trial eligibility is checked at the onboarding step, not at org creation — this means a user can choose a template first, then see if they qualify.
- The descriptor seed data is the single source for the §20.7.1 matrix. Contract tests verify all 11 entries.
- D15 compliance is structural: the event payloads contain no content-derived properties. The analytics lane can be disabled without breaking domain logic.
