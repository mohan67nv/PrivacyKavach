export type FunctionPortStatus =
  | "pending"
  | "workspace_native"
  | "not_applicable";

export interface FunctionPort {
  name: string;
  entrypoint: string;
  status: FunctionPortStatus;
  tables: string[];
  rpcs: string[];
  usesSharedAuth: boolean;
  usesLegacyTenantContext: boolean;
  usesWorkspaceContext: boolean;
}

const WORKSPACE_NATIVE_FUNCTIONS = new Set([
  "capability-manifest",
  "governance-mutate",
  "preference-resolve",
]);

export async function loadFunctionPortRegistry(
  functionsDirectory: URL,
): Promise<FunctionPort[]> {
  const sources = new Map<string, string>();
  for await (const entry of Deno.readDir(functionsDirectory)) {
    if (!entry.isDirectory || entry.name.startsWith("_")) continue;
    const entrypoint = new URL(`${entry.name}/index.ts`, functionsDirectory);
    try {
      sources.set(entry.name, await Deno.readTextFile(entrypoint));
    } catch (error) {
      if (!(error instanceof Deno.errors.NotFound)) throw error;
    }
  }
  return buildFunctionPortRegistry(sources);
}

export function buildFunctionPortRegistry(
  sources: ReadonlyMap<string, string>,
): FunctionPort[] {
  return [...sources.entries()].map(([name, source]) => {
    const tables = extractCalls(source, /\.from\(\s*["']([^"']+)["']\s*\)/g);
    const rpcs = extractCalls(source, /\.rpc\(\s*["']([^"']+)["']/g);
    const usesLegacyTenantContext = /\btenant_id\b|\btenantId\b/.test(source);
    const usesWorkspaceContext =
      /\bworkspace_id\b|\bworkspaceId\b|requireAuth\([^)]*,[^)]*,\s*true/.test(
        source,
      );
    const status: FunctionPortStatus = WORKSPACE_NATIVE_FUNCTIONS.has(name)
      ? "workspace_native"
      : tables.length === 0 && rpcs.length === 0 && !usesLegacyTenantContext
      ? "not_applicable"
      : "pending";

    return {
      name,
      entrypoint: `supabase/functions/${name}/index.ts`,
      status,
      tables,
      rpcs,
      usesSharedAuth: /\brequireAuth\s*\(/.test(source),
      usesLegacyTenantContext,
      usesWorkspaceContext,
    };
  }).sort((left, right) => left.name.localeCompare(right.name));
}

function extractCalls(source: string, expression: RegExp): string[] {
  const values = new Set<string>();
  for (const match of source.matchAll(expression)) values.add(match[1]);
  return [...values].sort();
}
