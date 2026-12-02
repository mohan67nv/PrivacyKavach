import { loadFunctionPortRegistry } from "./function_ports.ts";
import { CONSENT_ARTIFACTS_WORKSPACE_PLAN } from "./plans.ts";

if (import.meta.main) {
  const command = Deno.args[0] ?? "help";
  if (command === "plan") {
    console.log(JSON.stringify(CONSENT_ARTIFACTS_WORKSPACE_PLAN, null, 2));
  } else if (command === "function-ports") {
    const functionsDirectory = new URL(
      Deno.args[1] ?? "../../../supabase/functions/",
      import.meta.url,
    );
    console.log(
      JSON.stringify(
        await loadFunctionPortRegistry(functionsDirectory),
        null,
        2,
      ),
    );
  } else {
    console.error(
      "Usage: deno run --allow-read packages/platform/migration/cli.ts <plan|function-ports>",
    );
    Deno.exit(2);
  }
}
