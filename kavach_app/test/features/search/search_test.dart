import 'package:flutter_test/flutter_test.dart';
import 'package:kavach_app/features/search/search_model.dart';

void main() {
  group('Search Modes', () {
    test('4 modes', () {
      expect(SearchMode.values.length, 4);
    });
    test('metadata first, federated last', () {
      expect(SearchMode.values.first, SearchMode.metadata);
      expect(SearchMode.values.last, SearchMode.federated);
    });
  });

  group('Data Classes', () {
    test('3 classes', () {
      expect(DataClass.values.length, 3);
    });
  });

  group('Provenance Locations', () {
    test('3 locations', () {
      expect(ProvenanceLocation.values.length, 3);
    });
    test('onDevice first', () {
      expect(ProvenanceLocation.values.first, ProvenanceLocation.onDevice);
    });
  });

  group('Search Result Types', () {
    test('7 types', () {
      expect(SearchResultType.values.length, 7);
    });
    test('includes document, consent, person, policy', () {
      expect(SearchResultType.values, contains(SearchResultType.document));
      expect(SearchResultType.values, contains(SearchResultType.consent));
      expect(SearchResultType.values, contains(SearchResultType.person));
      expect(SearchResultType.values, contains(SearchResultType.policy));
    });
  });

  group('Index Types', () {
    test('3 types: lexical, semantic, deviceContent', () {
      expect(IndexType.values.length, 3);
      expect(IndexType.values[0], IndexType.lexical);
      expect(IndexType.values[1], IndexType.semantic);
      expect(IndexType.values[2], IndexType.deviceContent);
    });
  });

  group('Index Statuses', () {
    test('5 statuses', () {
      expect(IndexStatus.values.length, 5);
    });
    test('building first, error last', () {
      expect(IndexStatus.values.first, IndexStatus.building);
      expect(IndexStatus.values.last, IndexStatus.error);
    });
  });

  group('Facet Types', () {
    test('6 facets', () {
      expect(FacetType.values.length, 6);
    });
  });

  group('Sort Options', () {
    test('4 options', () {
      expect(SortOption.values.length, 4);
    });
    test('relevance first', () {
      expect(SortOption.values.first, SortOption.relevance);
    });
  });

  group('Maturity Tiers', () {
    test('3 tiers', () {
      expect(SearchMaturityTier.values.length, 3);
    });
    test('ready, beta, preview', () {
      expect(SearchMaturityTier.values[0], SearchMaturityTier.ready);
      expect(SearchMaturityTier.values[1], SearchMaturityTier.beta);
      expect(SearchMaturityTier.values[2], SearchMaturityTier.preview);
    });
  });

  group('SearchResult with Provenance', () {
    test('constructs with provenance label', () {
      const r = SearchResult(
        id: 'r1',
        type: SearchResultType.document,
        title: 'Client PAN',
        snippet: '...PAN card...',
        score: 0.95,
        provenance: ProvenanceLabel(
          location: ProvenanceLocation.onDevice,
          dataClass: DataClass.class1,
        ),
        entityId: 'd1',
      );
      expect(r.provenance.location, ProvenanceLocation.onDevice);
      expect(r.provenance.dataClass, DataClass.class1);
      expect(r.provenance.maturity, SearchMaturityTier.ready);
      expect(r.highlights, isEmpty);
    });
  });

  group('FederatedSearchResponse', () {
    test('computes federated total', () {
      const resp = FederatedSearchResponse(
        query: 'aadhaar',
        serverResultCount: 3,
        deviceResultCount: 2,
      );
      expect(resp.federatedTotal, 5);
      expect(resp.mode, SearchMode.federated);
      expect(resp.results, isEmpty);
    });
  });

  group('SearchIndex', () {
    test('defaults to building', () {
      const idx = SearchIndex(
        id: 'idx1',
        workspaceId: 'w1',
        type: IndexType.semantic,
      );
      expect(idx.status, IndexStatus.building);
      expect(idx.isReady, false);
      expect(idx.maturity, SearchMaturityTier.ready);
    });

    test('isReady when ready', () {
      const idx = SearchIndex(
        id: 'idx2',
        workspaceId: 'w1',
        type: IndexType.lexical,
        status: IndexStatus.ready,
        entityCount: 1500,
      );
      expect(idx.isReady, true);
    });
  });
}
