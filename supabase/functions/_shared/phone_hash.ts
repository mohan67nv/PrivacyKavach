// Per-tenant phone hashing.
//
// Rather than storing a salt per tenant, the salt is deterministically derived as
// HMAC-SHA256(HASH_SALT_SECRET, tenant_id). This means:
// - Two tenants never share a salt, so a rainbow-table/precomputed attack against one
//   tenant's hashed phone numbers doesn't transfer to any other tenant.
// - No new schema/storage is needed -- the salt is re-derived on demand.
// - The actual salt value never leaves server-side env vars.
//
// Fails closed: throws if HASH_SALT_SECRET isn't configured, rather than silently
// falling back to a hardcoded, publicly-known default (the previous behavior).

const HASH_SALT_SECRET = Deno.env.get("HASH_SALT_SECRET");

async function deriveTenantSalt(tenantId: string): Promise<string> {
  if (!HASH_SALT_SECRET) {
    throw new Error("HASH_SALT_SECRET is not configured");
  }
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(HASH_SALT_SECRET),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signature = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(tenantId));
  return Array.from(new Uint8Array(signature)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

export async function hashPhone(phone: string, tenantId: string): Promise<string> {
  const salt = await deriveTenantSalt(tenantId);
  const data = new TextEncoder().encode(phone + salt);
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(hashBuffer)).map((b) => b.toString(16).padStart(2, "0")).join("");
}
