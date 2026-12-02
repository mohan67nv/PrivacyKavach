# Changelog

## 2026-07-12

### Added

- S0.4 organization/workspace tenancy schema, deterministic legacy backfill, canonical memberships/groups/roles, and workspace RLS helpers.
- Additive migration runner contracts with ordered checkpoints, integrity gates, and migration events.
- Complete Edge Function port registry with dependency extraction and coverage enforcement.
- Workspace migration and integrity coverage for `consent_artifacts`, including count/checksum and shadow-read RLS equivalence.

### Changed

- Capability manifest, preference resolution, and governance mutation APIs now opt into canonical workspace context.
- Legacy shared authentication remains backward compatible for functions not yet ported.
- Supabase migration CI now runs S0.4 contracts and platform package changes trigger the workflow.
- Event-backbone tests isolate their relay counts from legitimate operational events emitted by later migrations.
