import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'vault_model.dart';

final vaultViewModeProvider = StateProvider<VaultViewMode>(
  (ref) => VaultViewMode.list,
);

final vaultSortFieldProvider = StateProvider<VaultSortField>(
  (ref) => VaultSortField.updatedAt,
);

final vaultSortOrderProvider = StateProvider<VaultSortOrder>(
  (ref) => VaultSortOrder.desc,
);

final vaultFolderProvider =
    StateNotifierProvider<VaultFolderNotifier, List<VaultFolder>>((ref) {
  return VaultFolderNotifier();
});

class VaultFolderNotifier extends StateNotifier<List<VaultFolder>> {
  VaultFolderNotifier() : super(const []);

  void addFolder(VaultFolder folder) {
    state = [...state, folder];
  }

  void removeFolder(String folderId) {
    state = state.where((f) => f.id != folderId).toList();
  }

  void moveFolder(String folderId, String? newParentId) {
    state = [
      for (final f in state)
        if (f.id == folderId)
          VaultFolder(
            id: f.id,
            workspaceId: f.workspaceId,
            parentId: newParentId,
            name: f.name,
            depth: newParentId == null
                ? 0
                : (state
                        .firstWhere((p) => p.id == newParentId,
                            orElse: () => f)
                        .depth +
                    1),
            documentCount: f.documentCount,
          )
        else
          f,
    ];
  }

  List<VaultFolder> childrenOf(String? parentId) {
    return state.where((f) => f.parentId == parentId).toList();
  }

  int get rootCount => state.where((f) => f.parentId == null).length;
}

final vaultTagProvider =
    StateNotifierProvider<VaultTagNotifier, List<VaultTag>>((ref) {
  return VaultTagNotifier();
});

class VaultTagNotifier extends StateNotifier<List<VaultTag>> {
  VaultTagNotifier() : super(const []);

  void addTag(VaultTag tag) {
    state = [...state, tag];
  }

  void removeTag(String tagId) {
    state = state.where((t) => t.id != tagId).toList();
  }
}

final smartCollectionProvider =
    StateNotifierProvider<SmartCollectionNotifier, List<SmartCollection>>((ref) {
  return SmartCollectionNotifier();
});

class SmartCollectionNotifier extends StateNotifier<List<SmartCollection>> {
  SmartCollectionNotifier() : super(const []);

  void addCollection(SmartCollection collection) {
    state = [...state, collection];
  }

  void removeCollection(String collectionId) {
    state = state.where((c) => c.id != collectionId).toList();
  }

  void updateCollection(SmartCollection updated) {
    state = [
      for (final c in state)
        if (c.id == updated.id) updated else c,
    ];
  }
}

final documentRelationshipProvider = StateNotifierProvider<
    DocumentRelationshipNotifier, List<DocumentRelationship>>((ref) {
  return DocumentRelationshipNotifier();
});

class DocumentRelationshipNotifier
    extends StateNotifier<List<DocumentRelationship>> {
  DocumentRelationshipNotifier() : super(const []);

  void addRelationship(DocumentRelationship rel) {
    state = [...state, rel];
  }

  void removeRelationship(String relId) {
    state = state.where((r) => r.id != relId).toList();
  }

  List<DocumentRelationship> forDocument(String documentId) {
    return state
        .where((r) =>
            r.sourceDocumentId == documentId ||
            r.targetDocumentId == documentId)
        .toList();
  }

  int duplicateCount(String documentId) {
    return forDocument(documentId)
        .where((r) => r.relationshipType == DocumentRelationshipType.duplicate)
        .length;
  }
}
