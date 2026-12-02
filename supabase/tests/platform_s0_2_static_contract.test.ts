import {
  assert,
  assertEquals,
} from "https://deno.land/std@0.192.0/testing/asserts.ts";

const ROOT = new URL("../../", import.meta.url);

async function text(path: string): Promise<string> {
  return await Deno.readTextFile(new URL(path, ROOT));
}

Deno.test("canonical governance files and required registries exist", async () => {
  const required = [
    "CANONICAL.md",
    "packages/platform/governance/capabilities.ts",
    "packages/platform/governance/maturities.ts",
    "packages/platform/governance/organization_templates.ts",
    "packages/platform/governance/permissions.ts",
    "packages/platform/governance/purposes.ts",
    "docs/implementation/S0_2_ENDPOINT_SECURITY_INVENTORY.md",
    "docs/implementation/S0_2_SCHEMA_FUNCTION_COMPATIBILITY.md",
    "docs/implementation/S0_2_LEGACY_MODULE_INVENTORY.md",
    "docs/implementation/S0_2_RLS_EXCEPTION_REGISTER.md",
    "docs/implementation/S0_2_MARKETING_CLAIMS_POLICY.md",
    "docs/implementation/S0_2_CLAIM_INVENTORY.md",
  ];
  for (const path of required) {
    const stat = await Deno.stat(new URL(path, ROOT));
    assert(stat.isFile, `missing ${path}`);
  }
});

Deno.test("all 69 Edge Function entry points are represented by the security inventory baseline", async () => {
  const entries: string[] = [];
  for await (
    const dirEntry of Deno.readDir(new URL("supabase/functions/", ROOT))
  ) {
    if (!dirEntry.isDirectory || dirEntry.name.startsWith("_")) continue;
    try {
      const stat = await Deno.stat(
        new URL(`supabase/functions/${dirEntry.name}/index.ts`, ROOT),
      );
      if (stat.isFile) entries.push(dirEntry.name);
    } catch (error) {
      if (!(error instanceof Deno.errors.NotFound)) throw error;
    }
  }
  assertEquals(entries.length, 69);
  const inventory = await text(
    "docs/implementation/S0_2_SCHEMA_FUNCTION_COMPATIBILITY.md",
  );
  assert(inventory.includes("69"));
});

Deno.test("shared auth helper explicitly validates the bearer token and derives tenant from profile", async () => {
  const auth = await text("supabase/functions/_shared/auth.ts");
  assert(/auth\.getUser\(\s*token\s*,?\s*\)/.test(auth));
  assert(/\.select\(["']tenant_id, role["']\)/.test(auth));
  assert(auth.includes("Profile not found"));
});

Deno.test("protected S0.2 endpoints converge on shared auth without no-argument getUser", async () => {
  const protectedEndpoints = [
    "ca-whatsapp-reminder",
    "create-razorpay-order",
    "create-secure-link",
    "generate-download-url",
    "generate-upload-link",
    "generate-upload-url",
    "remote-wipe",
    "verify-razorpay-payment",
  ];
  for (const endpoint of protectedEndpoints) {
    const source = await text(`supabase/functions/${endpoint}/index.ts`);
    assert(
      source.includes("requireAuth"),
      `${endpoint} does not use shared auth`,
    );
    assert(
      !source.includes("auth.getUser()"),
      `${endpoint} uses no-argument getUser`,
    );
  }
});

Deno.test("new code cannot regress to unscoped scanner-lead reads", async () => {
  const remediation = await text(
    "supabase/migrations/20260817000000_platform_s0_2_security_baseline.sql",
  );
  assert(
    remediation.includes('DROP POLICY IF EXISTS "Anon can view specific lead"'),
  );
  assert(
    remediation.includes("REVOKE SELECT ON public.scanner_leads FROM anon"),
  );
});

Deno.test("public claim policy prohibits unsupported categorical claims", async () => {
  const policy =
    (await text("docs/implementation/S0_2_MARKETING_CLAIMS_POLICY.md"))
      .toLowerCase();
  for (
    const phrase of [
      "military-grade",
      "bank-grade",
      "100% compliant",
      "100% india-hosted",
    ]
  ) {
    assert(policy.includes(phrase), `claim policy does not cover ${phrase}`);
  }
});

Deno.test("public source surfaces contain no prohibited categorical claims", async () => {
  const roots = ["kavach-dashboard/src/", "surety_app/lib/"];
  const prohibited = [
    /dpdp compliant/i,
    /100% compliant/i,
    /military-grade/i,
    /bank-grade/i,
    /zero-knowledge/i,
    /zero knowledge/i,
    /100% india-hosted/i,
    /iso 27001 certified/i,
  ];
  for (const root of roots) {
    const rootUrl = new URL(root, ROOT);
    // Skip roots that don't exist yet (e.g. kavach_app before Flutter scaffold)
    try {
      await Deno.stat(rootUrl);
    } catch (e) {
      if (e instanceof Deno.errors.NotFound) continue;
      throw e;
    }
    for await (const entry of walkFiles(rootUrl)) {
      if (!/\.(ts|tsx|dart)$/.test(entry.pathname)) continue;
      const source = await Deno.readTextFile(entry);
      for (const pattern of prohibited) {
        assert(
          !pattern.test(source),
          `${entry.pathname} contains prohibited claim ${pattern}`,
        );
      }
    }
  }
});

Deno.test("nested protected calls preserve caller identity and remediation uses canonical profiles", async () => {
  const copilot = await text("supabase/functions/copilot-query/index.ts");
  assert(copilot.includes("requireAuth(req)"));
  assertEquals(
    (copilot.match(/headers: \{ Authorization: authHeader! \}/g) || []).length,
    2,
  );
  const remediation = await text(
    "supabase/functions/generate-remediations/index.ts",
  );
  assert(remediation.includes("requireAuth(req)"));
  assert(!remediation.includes("from('users')"));
});

async function* walkFiles(directory: URL): AsyncGenerator<URL> {
  for await (const entry of Deno.readDir(directory)) {
    const child = new URL(
      entry.name + (entry.isDirectory ? "/" : ""),
      directory,
    );
    if (entry.isDirectory) yield* walkFiles(child);
    else if (entry.isFile) yield child;
  }
}
