import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'request_model.dart';

// ─── Document Request Provider ───────────────────────────────────────────────

final documentRequestProvider =
    StateNotifierProvider<DocumentRequestNotifier, List<DocumentRequest>>((ref) {
  return DocumentRequestNotifier();
});

class DocumentRequestNotifier extends StateNotifier<List<DocumentRequest>> {
  DocumentRequestNotifier() : super(const []);

  void addRequest(DocumentRequest req) {
    state = [...state, req];
  }

  void sendRequest(String requestId) {
    state = [
      for (final r in state)
        if (r.id == requestId)
          DocumentRequest(
            id: r.id,
            workspaceId: r.workspaceId,
            type: r.type,
            status: RequestStatus.sent,
            requesterId: r.requesterId,
            recipientId: r.recipientId,
            title: r.title,
            purpose: r.purpose,
            dueDate: r.dueDate,
            priority: r.priority,
            description: r.description,
            itemCount: r.itemCount,
            fulfilledCount: r.fulfilledCount,
            sentAt: DateTime.now().toIso8601String(),
          )
        else
          r,
    ];
  }

  void cancelRequest(String requestId) {
    state = [
      for (final r in state)
        if (r.id == requestId)
          DocumentRequest(
            id: r.id,
            workspaceId: r.workspaceId,
            type: r.type,
            status: RequestStatus.cancelled,
            requesterId: r.requesterId,
            recipientId: r.recipientId,
            title: r.title,
            purpose: r.purpose,
            dueDate: r.dueDate,
            priority: r.priority,
            description: r.description,
            itemCount: r.itemCount,
            fulfilledCount: r.fulfilledCount,
            cancelledAt: DateTime.now().toIso8601String(),
          )
        else
          r,
    ];
  }

  void markFulfilled(String requestId) {
    state = [
      for (final r in state)
        if (r.id == requestId)
          DocumentRequest(
            id: r.id,
            workspaceId: r.workspaceId,
            type: r.type,
            status: RequestStatus.fulfilled,
            requesterId: r.requesterId,
            recipientId: r.recipientId,
            title: r.title,
            purpose: r.purpose,
            dueDate: r.dueDate,
            priority: r.priority,
            description: r.description,
            itemCount: r.itemCount,
            fulfilledCount: r.itemCount,
            fulfilledAt: DateTime.now().toIso8601String(),
          )
        else
          r,
    ];
  }

  List<DocumentRequest> forRecipient(String userId) =>
      state.where((r) => r.recipientId == userId).toList();

  int get pendingCount =>
      state.where((r) => r.status == RequestStatus.sent ||
          r.status == RequestStatus.received ||
          r.status == RequestStatus.inProgress).length;
}

// ─── Request Item Provider ───────────────────────────────────────────────────

final requestItemProvider =
    StateNotifierProvider<RequestItemNotifier, List<RequestItem>>((ref) {
  return RequestItemNotifier();
});

class RequestItemNotifier extends StateNotifier<List<RequestItem>> {
  RequestItemNotifier() : super(const []);

  void addItem(RequestItem item) {
    state = [...state, item];
  }

  void submitItem(String itemId, String documentId) {
    state = [
      for (final i in state)
        if (i.id == itemId)
          RequestItem(
            id: i.id,
            requestId: i.requestId,
            documentType: i.documentType,
            description: i.description,
            required: i.required,
            status: RequestItemStatus.submitted,
            documentId: documentId,
            submittedAt: DateTime.now().toIso8601String(),
          )
        else
          i,
    ];
  }

  void reviewItem(String itemId, RequestItemStatus status, {String? note}) {
    state = [
      for (final i in state)
        if (i.id == itemId)
          RequestItem(
            id: i.id,
            requestId: i.requestId,
            documentType: i.documentType,
            description: i.description,
            required: i.required,
            status: status,
            documentId: i.documentId,
            submittedAt: i.submittedAt,
            reviewedAt: DateTime.now().toIso8601String(),
            reviewNote: note,
          )
        else
          i,
    ];
  }

  List<RequestItem> forRequest(String requestId) =>
      state.where((i) => i.requestId == requestId).toList();

  int pendingCount(String requestId) =>
      forRequest(requestId).where((i) => i.status == RequestItemStatus.pending).length;
}
