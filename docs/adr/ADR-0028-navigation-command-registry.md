# ADR-0028: Navigation Engine & Command Registry

**Status:** Accepted  
**Sprint:** S1.6  
**Date:** 2026-07-12

## Context

The frozen plan (§11.2 S1.6) requires a capability- and maturity-filtered navigation system with grouped drawer, contextual FAB, non-AI Cmd-K command palette, responsive shells, and workspace switching under 300ms. PFA §B1 defines the Navigation Engine.

## Decision

1. **Declarative Nav Manifest:** All navigation items are static declarations with `{id, group, route, requiredCapability, maturity}`. The resolver filters them client-side using the cached capability manifest (§A1) — no server round-trip for navigation resolution.

2. **Four Groups (D12):** Core (home/vault/scanner/discovery/privacy) | Intelligence (copilot/search) | Governance (consent/compliance/reports/audit/evidence/policies) | Platform (settings/team/integrations/widgets/notifications). Fixed group order; item order customizable within groups via preference.

3. **Capability Filtering:** Items whose `requiredCapability` isn't in the user's set are hidden. Maturity filtering: `preview` items require explicit opt-in (`nav_show_preview` preference). Beta/ready items always show.

4. **Command Registry:** Every navigation target + key actions register as commands. The palette (Cmd-K/Ctrl-K) renders the capability-filtered command set with fuzzy search. Non-AI commands only — AI command integration deferred to S3.2.

5. **Contextual FAB:** Route-specific floating action buttons (home→scan, vault→upload, consent→new, team→invite, reports→generate). Hidden when no contextual action exists.

6. **Responsive Shells:** Three layouts — mobile (<600px: bottom nav + drawer), tablet (600–1200px: nav rail + drawer), desktop (≥1200px: persistent sidebar + Cmd-K). Same nav model drives all three.

7. **Workspace Switch:** Switch log tracks duration for monitoring. Target: <300ms (cached scopes, no reload). Deep-link/context safeguards: all routes are capability-guarded server-side — hiding is never the only protection.

8. **DB Impact:** 4 telemetry events (D15-compliant), 3 nav preference keys, `workspace_switch_log` for latency monitoring.

## Consequences

- Navigation resolution is offline-capable (manifest + prefs cached).
- Adding a new screen requires only adding a `NavItem` entry + optionally a command.
- Preview maturity items must go through formal promotion to be visible by default.
- The palette only handles non-AI commands; AI commands (S3.2) will extend the registry.
