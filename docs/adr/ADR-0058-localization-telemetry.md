# ADR-0058: S6.3 Localization + Telemetry Completion

**Status:** Accepted  
**Date:** 2026-07-15  
**Sprint:** S6.3  
**Phase:** 6 — GA Hardening & Launch

## Context

Phase 6 requires finalizing our externalized strings and ensuring our telemetry mechanisms are compliant with internal D15 privacy schemas before GA. §11.2 mandates: "All strings externalized from inception remain complete; locale/RTL cascade passes; D15 schema proves no content, pseudonym rotation, retention/opt-out and published policy."

## Decision

### Localization Framework
- Supported Locales (10): `en_in`, `hi`, `mr`, `ta`, `te`, `kn`, `gu`, `bn`, `ml`, `pa`.
- Tracks translation completeness and identifies missing or machine-translated strings.
- Full support for Text Directions (LTR/RTL) and structured String Categories (ui_label, error_message, etc.).

### Telemetry & Privacy (D15 Compliance)
- 5 Telemetry Schemas: `interaction`, `navigation`, `performance`, `error`, `feature_usage`.
- 4 Retention Policies: `session_only`, `seven_days`, `thirty_days`, `ninety_days`.
- 3 Pseudonym Strategies: `rotating_id`, `workspace_hash`, `none`. Ensures identifiers rotate automatically to prevent long-term tracking.
- D15 Rule Enforcement: The `telemetry_policies` schema explicitly asserts `content_blocked = true` to strictly prevent any user content from bleeding into telemetry logs.

## Consequences

- 5 new tables: `locale_configs`, `string_bundles`, `telemetry_policies`, `pseudonym_records`, `opt_out_configs` (all RLS-enabled).
- 14 RPC endpoints for locale management, translation status, telemetry schema control, and opt-out preferences.
- 14 events emitted on domain, audit, and analytics lanes.
- Flutter domain model created to mirror the TypeScript contract.
- The total system event catalog has grown by 14 events (now up to 480).
