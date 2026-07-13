import 'package:flutter/foundation.dart';

// ─── Search Modes ────────────────────────────────────────────────────────────

enum SearchMode { metadata, content, semantic, federated }

// ─── Data Classes (D7) ───────────────────────────────────────────────────────

enum DataClass { class1, class2, class3 }

// ─── Provenance Locations ────────────────────────────────────────────────────

enum ProvenanceLocation { onDevice, serverEncrypted, serverPlaintext }

// ─── Search Result Types ─────────────────────────────────────────────────────

enum SearchResultType { document, consent, person, organization, event, policy, insight }

// ─── Index Types ─────────────────────────────────────────────────────────────

enum IndexType { lexical, semantic, deviceContent }

// ─── Index Statuses ──────────────────────────────────────────────────────────

enum IndexStatus { building, ready, stale, rebuilding, error }

// ─── Facet Types ─────────────────────────────────────────────────────────────

enum FacetType { entityType, dataClass, location, dateRange, workspace, source }

// ─── Sort Options ────────────────────────────────────────────────────────────

enum SortOption { relevance, dateDesc, dateAsc, nameAsc }

// ─── Maturity Tiers ──────────────────────────────────────────────────────────

enum SearchMaturityTier { ready, beta, preview }

// ─── Provenance Label ────────────────────────────────────────────────────────

@immutable
class ProvenanceLabel {
  final ProvenanceLocation location;
  final DataClass dataClass;
  final String source;
  final SearchMaturityTier maturity;

  const ProvenanceLabel({
    required this.location,
    required this.dataClass,
    this.source = 'platform',
    this.maturity = SearchMaturityTier.ready,
  });
}

// ─── Search Result ───────────────────────────────────────────────────────────

@immutable
class SearchResult {
  final String id;
  final SearchResultType type;
  final String title;
  final String snippet;
  final double score;
  final ProvenanceLabel provenance;
  final List<String> highlights;
  final String entityId;

  const SearchResult({
    required this.id,
    required this.type,
    required this.title,
    required this.snippet,
    required this.score,
    required this.provenance,
    this.highlights = const [],
    required this.entityId,
  });
}

// ─── Federated Response ──────────────────────────────────────────────────────

@immutable
class FederatedSearchResponse {
  final List<SearchResult> results;
  final int totalCount;
  final String query;
  final SearchMode mode;
  final int latencyMs;
  final int serverResultCount;
  final int deviceResultCount;

  const FederatedSearchResponse({
    this.results = const [],
    this.totalCount = 0,
    required this.query,
    this.mode = SearchMode.federated,
    this.latencyMs = 0,
    this.serverResultCount = 0,
    this.deviceResultCount = 0,
  });

  int get federatedTotal => serverResultCount + deviceResultCount;
}

// ─── Search Index ────────────────────────────────────────────────────────────

@immutable
class SearchIndex {
  final String id;
  final String workspaceId;
  final IndexType type;
  final IndexStatus status;
  final int entityCount;
  final SearchMaturityTier maturity;

  const SearchIndex({
    required this.id,
    required this.workspaceId,
    required this.type,
    this.status = IndexStatus.building,
    this.entityCount = 0,
    this.maturity = SearchMaturityTier.ready,
  });

  bool get isReady => status == IndexStatus.ready;
}
