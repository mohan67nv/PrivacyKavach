// =============================================================================
// Platform · Federated Search (ADR-0043, PFA §B4) — metadata READY, semantic BETA
//
// Federated search merges server metadata results with on-device content results.
// Every result carries provenance labels indicating WHERE the data lives and WHAT
// class it belongs to. Permission-filtered at query time — you never see results
// you couldn't access directly. Semantic search over Class-2 metadata is BETA.
// =============================================================================

// ─── Search Modes ────────────────────────────────────────────────────────────
export const SEARCH_MODES = [
  "metadata",
  "content",
  "semantic",
  "federated",
] as const;
export type SearchMode = (typeof SEARCH_MODES)[number];

// ─── Data Classes (D7) ───────────────────────────────────────────────────────
export const DATA_CLASSES = ["class_1", "class_2", "class_3"] as const;
export type DataClass = (typeof DATA_CLASSES)[number];

// ─── Provenance Labels ───────────────────────────────────────────────────────
export const PROVENANCE_LOCATIONS = [
  "on_device",
  "server_encrypted",
  "server_plaintext",
] as const;
export type ProvenanceLocation = (typeof PROVENANCE_LOCATIONS)[number];

// ─── Search Result Types ─────────────────────────────────────────────────────
export const SEARCH_RESULT_TYPES = [
  "document",
  "consent",
  "person",
  "organization",
  "event",
  "policy",
  "insight",
] as const;
export type SearchResultType = (typeof SEARCH_RESULT_TYPES)[number];

// ─── Index Types ─────────────────────────────────────────────────────────────
export const INDEX_TYPES = [
  "lexical",
  "semantic",
  "device_content",
] as const;
export type IndexType = (typeof INDEX_TYPES)[number];

// ─── Index Statuses ──────────────────────────────────────────────────────────
export const INDEX_STATUSES = [
  "building",
  "ready",
  "stale",
  "rebuilding",
  "error",
] as const;
export type IndexStatus = (typeof INDEX_STATUSES)[number];

// ─── Facet Types ─────────────────────────────────────────────────────────────
export const FACET_TYPES = [
  "entity_type",
  "data_class",
  "location",
  "date_range",
  "workspace",
  "source",
] as const;
export type FacetType = (typeof FACET_TYPES)[number];

// ─── Sort Options ────────────────────────────────────────────────────────────
export const SORT_OPTIONS = [
  "relevance",
  "date_desc",
  "date_asc",
  "name_asc",
] as const;
export type SortOption = (typeof SORT_OPTIONS)[number];

// ─── Maturity Tiers (from D2) ────────────────────────────────────────────────
export const SEARCH_MATURITY_TIERS = [
  "ready",
  "beta",
  "preview",
] as const;
export type SearchMaturityTier = (typeof SEARCH_MATURITY_TIERS)[number];

// ─── Interfaces ──────────────────────────────────────────────────────────────

export interface SearchQuery {
  workspaceId: string;
  userId: string;
  query: string;
  mode: SearchMode;
  filters?: SearchFilter;
  sort?: SortOption;
  limit?: number;
  offset?: number;
}

export interface SearchFilter {
  entityTypes?: SearchResultType[];
  dataClasses?: DataClass[];
  locations?: ProvenanceLocation[];
  dateFrom?: string;
  dateTo?: string;
}

export interface SearchResult {
  id: string;
  type: SearchResultType;
  title: string;
  snippet: string;
  score: number;
  provenance: ProvenanceLabel;
  highlights: string[];
  entityId: string;
}

export interface ProvenanceLabel {
  location: ProvenanceLocation;
  dataClass: DataClass;
  source: string;
  indexedAt: string;
  maturity: SearchMaturityTier;
}

export interface FederatedSearchResponse {
  results: SearchResult[];
  totalCount: number;
  facets: FacetCount[];
  query: string;
  mode: SearchMode;
  latencyMs: number;
  serverResultCount: number;
  deviceResultCount: number;
}

export interface FacetCount {
  facet: FacetType;
  value: string;
  count: number;
}

export interface SearchIndex {
  id: string;
  workspaceId: string;
  type: IndexType;
  status: IndexStatus;
  entityCount: number;
  lastBuilt: string;
  maturity: SearchMaturityTier;
}

export interface SearchSuggestion {
  text: string;
  type: SearchResultType;
  score: number;
}

// ─── RPC ─────────────────────────────────────────────────────────────────────
export const SEARCH_RPC = {
  search: "platform.search",
  suggest: "platform.search_suggest",
  getFacets: "platform.search_facets",
  getIndexStatus: "platform.search_index_status",
  rebuildIndex: "platform.search_rebuild_index",
  getRecentSearches: "platform.search_recent",
  clearRecentSearches: "platform.search_clear_recent",
  getSearchAnalytics: "platform.search_analytics",
  deviceSearch: "platform.search_device",
  federateResults: "platform.search_federate",
} as const;

export const SEARCH_RPC_COUNT = Object.keys(SEARCH_RPC).length;
