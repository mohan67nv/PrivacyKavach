# ADR-0024 — Organization Lifecycle + Workspace Administration

**Status:** Accepted  
**Sprint:** S1.2  
**Engine:** §B2 Organization Lifecycle  
**Date:** 2026-07-12  

## Context

S0.4 laid the tenancy tables (organizations, workspaces, memberships, groups, roles, membership_role_assignments) and the strangler-fig sync path from legacy tenants. S0.3 added the capability RBAC persistence (permission_sets, custom_roles, role_permission_sets). Neither sprint provided authenticated-user-facing CRUD ceremonies, security invariants, or green-field org creation.

The frozen exit criteria demand:
> "Org/default workspace auto-created; custom roles, permission sets, members, groups/departments/teams and scoped assignments are CRUD-capable; admin cannot self-promote; last-owner and offboarding safeguards pass"

## Decision

### 1. Green-field org creation

`create_organization(name, template)` creates an org + default workspace + seeds template roles + makes the creator the owner — in one atomic call. Template role seeds live in `platform.template_role_seeds` (data, not code). The legacy sync path from S0.4 coexists unchanged.

### 2. Template role seeds

Every workspace gets 5 system roles: owner, admin, member, viewer, external. System roles cannot be renamed or deleted. Custom roles are CRUD-able by admins.

### 3. The self-promote block

- Only an owner can assign the owner role (to anyone).
- An admin attempting to assign owner (to self or another) is refused + audited.
- Blocked attempts emit `workspace.self_promote_blocked` on the audit lane.

### 4. Last-owner safeguard

The database refuses to:
- Revoke the owner role if only one owner remains.
- Suspend or remove the last owner.
- Allow an owner to remove themselves (must transfer ownership first).

### 5. Offboarding cascade

`admin_remove_member` atomically: removes all role assignments, removes all group memberships, sets membership status to `removed`. This ensures a removed user has no residual access claims.

### 6. Groups + scoped assignments

`group_memberships` joins users to groups. `group_role_assignments` assigns roles to whole groups (transitive inheritance). The `effective_permissions` inspector resolves from both direct and group-transitive paths, reading from both the legacy `role_permission_sets` and the new `role_permission_links`.

### 7. Strangler-fig evolution

`tenant_id` on permission_sets/custom_roles/role_permission_sets/role_assignments is relaxed to nullable — green-field workspaces have no legacy tenant. The `assign_workspace_from_tenant` trigger now allows workspace_id without tenant_id when the workspace itself has no `legacy_tenant_id`.

## Consequences

- Any authenticated user can create an organization (rate limiting is an edge concern, not a DB concern).
- The effective-permission inspector reads from two link tables (legacy and new); they'll converge when legacy tenants are fully migrated.
- `membership.changed` events fire on every role/membership mutation — A1's read model stays current without synchronous calls.
- 11 new event types added to the catalog (103 total, lockstep verified).
