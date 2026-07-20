# S0.2 Public RLS Exception Register

**Status:** BINDING ALLOWLIST · **Owner:** Compliance & Trust / Database · **Date:** 2026-07-12

`USING (true)` or `WITH CHECK (true)` is allowed only when explicitly scoped `TO service_role`, or when this register approves immutable/reference public access with minimum columns. An omitted `TO` is PUBLIC and fails CI unless allowlisted.

## Approved public-reference candidates (must still be column-reviewed)

- SLA reference rules
- Platform purpose descriptions and consent notice templates
- DPDP obligation/control reference catalogs

## Not approved

- Anonymous enumeration of `scanner_leads`
- Anonymous unrestricted reads of tenant settings
- Anonymous direct writes that bypass validation/rate limiting for grievances, newsletter or tracking data
- Any service-management policy without explicit `TO service_role`

A new additive migration must replace each non-approved policy before its surface is exposed. Historical migrations remain immutable.
