import type { PermissionId } from "../governance/permissions.ts";

export interface PermissionSet {
  id: string;
  permissions: ReadonlySet<PermissionId>;
  revision: number;
}

export interface RoleDefinition {
  id: string;
  permissionSetIds: readonly string[];
  revision: number;
}

export function permissionsForRole(role: RoleDefinition, permissionSets: ReadonlyMap<string, PermissionSet>): ReadonlySet<PermissionId> {
  const permissions = new Set<PermissionId>();
  for (const setId of role.permissionSetIds) {
    const set = permissionSets.get(setId);
    if (!set) continue; // Missing assignments fail closed.
    for (const permission of set.permissions) permissions.add(permission);
  }
  return permissions;
}

export function authorizationRevision(role: RoleDefinition, permissionSets: ReadonlyMap<string, PermissionSet>): string {
  const revisions = role.permissionSetIds
    .map((id) => `${id}:${permissionSets.get(id)?.revision ?? "missing"}`)
    .sort()
    .join("|");
  return `${role.id}:${role.revision}|${revisions}`;
}
