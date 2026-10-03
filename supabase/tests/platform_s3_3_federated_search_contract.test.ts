// =============================================================================
// Platform S3.3 — Federated Search · Deno contract tests
// =============================================================================
import {
  assertEquals,
  assertExists,
} from "https://deno.land/std@0.224.0/assert/mod.ts";

import {
  SEARCH_MODES,
  DATA_CLASSES,
  PROVENANCE_LOCATIONS,
  SEARCH_RESULT_TYPES,
  INDEX_TYPES,
  INDEX_STATUSES,
  FACET_TYPES,
  SORT_OPTIONS,
  SEARCH_MATURITY_TIERS,
  SEARCH_RPC,
  SEARCH_RPC_COUNT,
  type SearchQuery,
  type SearchResult,
  type ProvenanceLabel,
  type FederatedSearchResponse,
  type SearchIndex,
  type SearchSuggestion,
} from "../../packages/platform/search/index.ts";

import { EVENT_CATALOG_V1 } from "../../packages/platform/events/catalog.ts";

Deno.test("Search Modes and Classes", async (t) => {
  await t.step("4 search modes", () => {
    assertEquals(SEARCH_MODES.length, 4);
    const modes = SEARCH_MODES as readonly string[];
    assertEquals(modes.includes("metadata"), true);
    assertEquals(modes.includes("content"), true);
    assertEquals(modes.includes("semantic"), true);
    assertEquals(modes.includes("federated"), true);
  });

  await t.step("3 data classes (D7)", () => {
    assertEquals(DATA_CLASSES.length, 3);
    assertEquals(DATA_CLASSES[0], "class_1");
    assertEquals(DATA_CLASSES[2], "class_3");
  });

  await t.step("3 provenance locations", () => {
    assertEquals(PROVENANCE_LOCATIONS.length, 3);
    const locs = PROVENANCE_LOCATIONS as readonly string[];
    assertEquals(locs.includes("on_device"), true);
    assertEquals(locs.includes("server_encrypted"), true);
    assertEquals(locs.includes("server_plaintext"), true);
  });
});

Deno.test("Result Types and Indexes", async (t) => {
  await t.step("7 search result types", () => {
    assertEquals(SEARCH_RESULT_TYPES.length, 7);
    const types = SEARCH_RESULT_TYPES as readonly string[];
    assertEquals(types.includes("document"), true);
    assertEquals(types.includes("consent"), true);
    assertEquals(types.includes("person"), true);
    assertEquals(types.includes("policy"), true);
  });

  await t.step("3 index types: lexical, semantic, device_content", () => {
    assertEquals(INDEX_TYPES.length, 3);
    assertEquals(INDEX_TYPES[0], "lexical");
    assertEquals(INDEX_TYPES[1], "semantic");
    assertEquals(INDEX_TYPES[2], "device_content");
  });

  await t.step("5 index statuses", () => {
    assertEquals(INDEX_STATUSES.length, 5);
    assertEquals(INDEX_STATUSES[0], "building");
    assertEquals(INDEX_STATUSES[1], "ready");
  });
});

Deno.test("Facets and Sort", async (t) => {
  await t.step("6 facet types", () => {
    assertEquals(FACET_TYPES.length, 6);
    const facets = FACET_TYPES as readonly string[];
    assertEquals(facets.includes("entity_type"), true);
    assertEquals(facets.includes("data_class"), true);
    assertEquals(facets.includes("location"), true);
  });

  await t.step("4 sort options", () => {
    assertEquals(SORT_OPTIONS.length, 4);
    assertEquals(SORT_OPTIONS[0], "relevance");
  });

  await t.step("3 maturity tiers", () => {
    assertEquals(SEARCH_MATURITY_TIERS.length, 3);
    assertEquals(SEARCH_MATURITY_TIERS[0], "ready");
    assertEquals(SEARCH_MATURITY_TIERS[1], "beta");
  });
});

Deno.test("Search RPC", async (t) => {
  await t.step("10 endpoints", () => {
    assertEquals(SEARCH_RPC_COUNT, 10);
  });

  await t.step("includes search and suggest", () => {
    assertExists(SEARCH_RPC.search);
    assertExists(SEARCH_RPC.suggest);
    assertExists(SEARCH_RPC.getFacets);
  });

  await t.step("includes index management", () => {
    assertExists(SEARCH_RPC.getIndexStatus);
    assertExists(SEARCH_RPC.rebuildIndex);
  });

  await t.step("includes history and analytics", () => {
    assertExists(SEARCH_RPC.getRecentSearches);
    assertExists(SEARCH_RPC.clearRecentSearches);
    assertExists(SEARCH_RPC.getSearchAnalytics);
  });

  await t.step("includes federation", () => {
    assertExists(SEARCH_RPC.deviceSearch);
    assertExists(SEARCH_RPC.federateResults);
  });
});

Deno.test("Interface contracts compile", async (t) => {
  await t.step("SearchQuery interface", () => {
    const q: SearchQuery = {
      workspaceId: "w1",
      userId: "u1",
      query: "aadhaar card",
      mode: "federated",
      sort: "relevance",
      limit: 20,
    };
    assertEquals(q.mode, "federated");
  });

  await t.step("SearchResult with provenance", () => {
    const r: SearchResult = {
      id: "r1",
      type: "document",
      title: "Client Aadhaar",
      snippet: "...aadhaar number...",
      score: 0.95,
      provenance: {
        location: "on_device",
        dataClass: "class_1",
        source: "camera",
        indexedAt: "2026-07-13T00:00:00Z",
        maturity: "ready",
      },
      highlights: ["aadhaar"],
      entityId: "d1",
    };
    assertEquals(r.provenance.location, "on_device");
    assertEquals(r.provenance.dataClass, "class_1");
  });

  await t.step("FederatedSearchResponse interface", () => {
    const resp: FederatedSearchResponse = {
      results: [],
      totalCount: 0,
      facets: [{ facet: "entity_type", value: "document", count: 5 }],
      query: "test",
      mode: "federated",
      latencyMs: 120,
      serverResultCount: 3,
      deviceResultCount: 2,
    };
    assertEquals(resp.serverResultCount + resp.deviceResultCount, 5);
  });

  await t.step("SearchIndex interface", () => {
    const idx: SearchIndex = {
      id: "idx1",
      workspaceId: "w1",
      type: "semantic",
      status: "ready",
      entityCount: 1500,
      lastBuilt: "2026-07-13T00:00:00Z",
      maturity: "beta",
    };
    assertEquals(idx.type, "semantic");
    assertEquals(idx.maturity, "beta");
  });

  await t.step("SearchSuggestion interface", () => {
    const s: SearchSuggestion = {
      text: "aadhaar card",
      type: "document",
      score: 0.8,
    };
    assertEquals(s.type, "document");
  });
});

Deno.test("Event catalog lockstep", async (t) => {
  await t.step("catalog has >= 256 entries", () => {
    assertEquals(EVENT_CATALOG_V1.length >= 256, true);
  });

  await t.step(">= 10 search events", () => {
    const events = EVENT_CATALOG_V1.filter((e) =>
      e.type.startsWith("search.")
    );
    assertEquals(events.length >= 10, true);
  });
});
