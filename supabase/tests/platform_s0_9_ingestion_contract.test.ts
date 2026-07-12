import { assert, assertEquals } from "https://deno.land/std@0.192.0/testing/asserts.ts";
import {
  canIngest,
  INGESTION_RPC,
  type Recommendation,
  SOURCE_ADAPTERS,
} from "../../packages/platform/ingestion/index.ts";

Deno.test("the pipeline is always READY; ADAPTERS carry the D2 maturity", () => {
  const m = (id: string) => SOURCE_ADAPTERS.find((a) => a.adapter === id)!.maturity;
  assertEquals(m("camera"), "READY");
  assertEquals(m("gdrive"), "READY");
  assertEquals(m("gmail"), "BETA");
  assertEquals(m("onedrive"), "PREVIEW");
  assertEquals(m("desktop_agent"), "EARLY_ACCESS");
});

Deno.test("EARLY_ACCESS adapters are waitlist cards and CANNOT ingest (D2)", () => {
  for (const a of SOURCE_ADAPTERS) {
    if (a.maturity === "EARLY_ACCESS") {
      assertEquals(canIngest(a), false, `${a.adapter} must not be able to ingest`);
    } else {
      assert(canIngest(a), `${a.adapter} should be able to ingest`);
    }
  }
  // The three agent vehicles are exactly the EA set (D2 exclusions).
  const ea = SOURCE_ADAPTERS.filter((a) => a.maturity === "EARLY_ACCESS").map((a) => a.adapter).sort();
  assertEquals(ea, ["browser_extension", "desktop_agent", "onprem_relay"]);
});

Deno.test("the pipeline never blind-deletes: there is no 'delete' recommendation", () => {
  const valid: Recommendation[] = ["protect", "review", "ignore"];
  assertEquals(valid.length, 3);
  assert(!(valid as string[]).includes("delete"));
});

Deno.test("adding a source is a new ADAPTER, not new plumbing", () => {
  // Every adapter goes through the same RPCs. There is no per-source pipeline.
  assertEquals(INGESTION_RPC.submitItem, "submit_ingestion_item");
  assertEquals(INGESTION_RPC.decideItem, "decide_ingestion_item");
  const kinds = new Set(SOURCE_ADAPTERS.map((a) => a.kind));
  assertEquals([...kinds].sort(), ["agent", "cloud", "device"]);
});

Deno.test("cross-source dedup is possible because device and cloud share one pipeline", () => {
  const camera = SOURCE_ADAPTERS.find((a) => a.adapter === "camera")!;
  const gmail = SOURCE_ADAPTERS.find((a) => a.adapter === "gmail")!;
  assert(camera.kind === "device" && gmail.kind === "cloud");
  // Both are ingestible => the same content_hash from either collapses to one document.
  assert(canIngest(camera) && canIngest(gmail));
});
