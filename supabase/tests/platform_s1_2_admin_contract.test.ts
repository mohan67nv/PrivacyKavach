import { assert, assertEquals } from "https://deno.land/std@0.192.0/testing/asserts.ts";
import {
  ADMIN_RPC,
  canAssignRole,
  isAdmin,
  isLastOwner,
  OFFBOARDING_CASCADE,
  ROLE_HIERARCHY,
  roleLevel,
  TEMPLATE_ROLE_SEEDS,
} from "../../packages/platform/administration/index.ts";

Deno.test("template role seeds contain exactly 5 roles with one owner", () => {
  assertEquals(TEMPLATE_ROLE_SEEDS.length, 5);
  const owners = TEMPLATE_ROLE_SEEDS.filter((r) => r.isOwner);
  assertEquals(owners.length, 1);
  assertEquals(owners[0].name, "owner");
  const names = TEMPLATE_ROLE_SEEDS.map((r) => r.name);
  assertEquals(names.length, new Set(names).size, "duplicate role names");
});

Deno.test("role hierarchy matches template seeds and has correct ordering", () => {
  assertEquals(ROLE_HIERARCHY.length, 5);
  assertEquals(ROLE_HIERARCHY[0], "owner");
  assertEquals(ROLE_HIERARCHY[1], "admin");
  for (const seed of TEMPLATE_ROLE_SEEDS) {
    assert(ROLE_HIERARCHY.includes(seed.name as typeof ROLE_HIERARCHY[number]),
      `seed role ${seed.name} not in ROLE_HIERARCHY`);
  }
});

Deno.test("roleLevel returns correct indices and unknown roles get last+1", () => {
  assertEquals(roleLevel("owner"), 0);
  assertEquals(roleLevel("admin"), 1);
  assertEquals(roleLevel("member"), 2);
  assertEquals(roleLevel("viewer"), 3);
  assertEquals(roleLevel("external"), 4);
  assertEquals(roleLevel("unknown_role"), ROLE_HIERARCHY.length);
});

Deno.test("self-promote block: admin cannot assign owner", () => {
  // Owner can assign anything
  assert(canAssignRole("owner", "owner"));
  assert(canAssignRole("owner", "admin"));
  assert(canAssignRole("owner", "member"));

  // Admin can assign admin, member, viewer, external — but NOT owner
  assert(!canAssignRole("admin", "owner"), "admin must NOT assign owner");
  assert(canAssignRole("admin", "admin"));
  assert(canAssignRole("admin", "member"));
  assert(canAssignRole("admin", "viewer"));

  // Member cannot assign anything above member
  assert(!canAssignRole("member", "owner"));
  assert(!canAssignRole("member", "admin"));
  assert(canAssignRole("member", "member"));
});

Deno.test("isAdmin recognizes only owner and admin", () => {
  assert(isAdmin("owner"));
  assert(isAdmin("admin"));
  assert(!isAdmin("member"));
  assert(!isAdmin("viewer"));
  assert(!isAdmin("external"));
  assert(!isAdmin(null));
  assert(!isAdmin(undefined));
});

Deno.test("isLastOwner guards at boundary", () => {
  assert(isLastOwner(1));
  assert(isLastOwner(0));
  assert(!isLastOwner(2));
  assert(!isLastOwner(3));
});

Deno.test("offboarding cascade documents 3 steps", () => {
  assertEquals(OFFBOARDING_CASCADE.length, 3);
  assert(OFFBOARDING_CASCADE[0].includes("role"));
  assert(OFFBOARDING_CASCADE[1].includes("group"));
  assert(OFFBOARDING_CASCADE[2].includes("removed"));
});

Deno.test("ADMIN_RPC lists all 19 administration endpoints", () => {
  const endpoints = Object.values(ADMIN_RPC);
  assertEquals(endpoints.length, 19);
  assertEquals(endpoints.length, new Set(endpoints).size, "duplicate RPC names");
  assert(endpoints.includes("create_organization"));
  assert(endpoints.includes("admin_assign_role"));
  assert(endpoints.includes("admin_remove_member"));
  assert(endpoints.includes("effective_permissions"));
  assert(endpoints.includes("list_workspace_members"));
});
