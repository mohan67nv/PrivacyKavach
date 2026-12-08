// =============================================================================
// Platform · Administration (ADR-0024) — Organization, workspace + RBAC admin.
//
// FROZEN BOUNDARY (PFA §B2): B2 owns Users, Groups, Roles, Memberships and Role
// Assignments. It **NEVER DEFINES PERMISSIONS** — A1 does. This package owns:
//   - Organization creation (with default workspace + template role seeds)
//   - Custom role CRUD
//   - Group CRUD + group memberships
//   - Role assignments (direct + group-scoped)
//   - The security invariants: self-promote block, last-owner safeguard, offboarding
//   - The effective-permission inspector (read-only, resolves from both paths)
//
// D6: ONE identity, MANY workspaces.
// =============================================================================

export type MembershipStatus = "invited" | "active" | "suspended" | "removed";
export type GroupKind = "department" | "team" | "client" | "other";
export type RoleKind = "system" | "custom";

export interface SystemRole {
  name: string;
  isOwner: boolean;
  description: string;
}

export const TEMPLATE_ROLE_SEEDS: readonly SystemRole[] = [
  { name: "owner", isOwner: true, description: "Full control over the workspace. Cannot be removed." },
  { name: "admin", isOwner: false, description: "Can manage members, roles, and settings. Cannot self-promote to owner." },
  { name: "member", isOwner: false, description: "Standard workspace member with access to shared resources." },
  { name: "viewer", isOwner: false, description: "Read-only access. Cannot modify data or settings." },
  { name: "external", isOwner: false, description: "External collaborator with limited, scoped access." },
] as const;

/**
 * Role hierarchy. Lower index = higher privilege.
 * Used to enforce the self-promote block: you can never assign a role above your own level.
 */
export const ROLE_HIERARCHY = ["owner", "admin", "member", "viewer", "external"] as const;
export type SystemRoleName = (typeof ROLE_HIERARCHY)[number];

export function roleLevel(name: string): number {
  const idx = ROLE_HIERARCHY.indexOf(name as SystemRoleName);
  return idx === -1 ? ROLE_HIERARCHY.length : idx;
}

/**
 * THE SELF-PROMOTE BLOCK, client-side mirror.
 * An actor at level N can only assign roles at level >= N.
 * An admin (level 1) cannot assign owner (level 0).
 */
export function canAssignRole(actorRole: string, targetRoleName: string): boolean {
  return roleLevel(actorRole) <= roleLevel(targetRoleName);
}

/**
 * Can the actor perform admin operations?
 * Only 'owner' and 'admin' can.
 */
export function isAdmin(role: string | null | undefined): boolean {
  return role === "owner" || role === "admin";
}

/**
 * LAST-OWNER SAFEGUARD, client-side mirror.
 * The UI should disable the revoke/suspend/remove button for the last owner.
 */
export function isLastOwner(ownerCount: number): boolean {
  return ownerCount <= 1;
}

/**
 * OFFBOARDING cleans: role assignments, group memberships, membership → removed.
 * This constant documents the cascade for the UI to explain to the admin.
 */
export const OFFBOARDING_CASCADE = [
  "role assignments removed",
  "group memberships removed",
  "membership status set to 'removed'",
] as const;

export const ADMIN_RPC = {
  createOrganization: "create_organization",
  createRole: "admin_create_role",
  updateRole: "admin_update_role",
  deleteRole: "admin_delete_role",
  setRolePermissions: "admin_set_role_permissions",
  assignRole: "admin_assign_role",
  revokeRole: "admin_revoke_role",
  suspendMember: "admin_suspend_member",
  removeMember: "admin_remove_member",
  reactivateMember: "admin_reactivate_member",
  createGroup: "admin_create_group",
  updateGroup: "admin_update_group",
  archiveGroup: "admin_archive_group",
  addGroupMember: "admin_add_group_member",
  removeGroupMember: "admin_remove_group_member",
  assignGroupRole: "admin_assign_group_role",
  revokeGroupRole: "admin_revoke_group_role",
  effectivePermissions: "effective_permissions",
  // FR-2 addendum (20260865000000): the roster-read RPC S1.2 shipped without.
  // Owner/admin only — mirrors effectivePermissions' "inspect others" rule.
  listMembers: "list_workspace_members",
} as const;
