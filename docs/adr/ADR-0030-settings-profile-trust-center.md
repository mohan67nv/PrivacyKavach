# ADR-0030: Settings, Profile & Trust Center

**Status:** Accepted  
**Sprint:** S1.8  
**Date:** 2026-07-12

## Context

The frozen plan (§11.2 S1.8) requires user-facing platform controls: Settings (11 sections), Profile (6 sections including destructive actions), Labs (preview features gated behind opt-in), and a public Trust Center showing real processing information.

## Decision

1. **Settings Registry (11 sections):** appearance, labs, privacy/AI, security, notifications, storage, connectors, billing, members, audit, support. Each section declares maturity and required capability. Capability-gated sections are hidden (not disabled) when the user lacks access.

2. **Labs = Preview Opt-in:** PREVIEW-maturity features across the app are only visible after the user explicitly enables them in Labs. Each feature is independently toggleable. No Labs feature is enabled by default. The `labs_enabled` preference controls whether Labs itself appears in Settings.

3. **Profile Registry (6 sections):** identity, role/plan, devices, API keys, data export, account deletion. Destructive actions (account deletion) appear last and always require step-up reauth. API key creation and data export also require reauth.

4. **API Keys:** Hashed at rest (only prefix stored in cleartext for identification). Scoped to a workspace. Revocable. Never shown again after creation.

5. **Data Export:** Asynchronous (enqueued via S0.7 job runtime). Status tracked: pending → processing → ready → expired. Format: JSON/CSV/ZIP.

6. **Trust Center (public, no auth required):** Shows real data — processing locations, encryption details, uptime, sub-processors (with DPA links), retention policies, and incident history. Backed by a single `trust_center` JSONB row that ops updates. This is transparency-as-data, not marketing copy.

7. **DB Impact:** `labs_features` (5 rows), `labs_user_features`, `api_keys` (hashed, scoped, RLS own-only), `data_export_requests`, `trust_center`, 5 preference keys (notification quiet hours, digest, AI cloud consent, labs_enabled), 8 events on analytics/audit lanes.

## Consequences

- Adding a new settings section requires a registry entry + a screen. No framework changes.
- Labs features can be promoted to BETA/READY by removing their Labs gating — no migration needed.
- Trust Center is read-only for users and updatable only by ops (no user-facing write path).
- `ai_cloud_consent` being lockable means an org admin can prevent members from enabling cloud AI processing.
