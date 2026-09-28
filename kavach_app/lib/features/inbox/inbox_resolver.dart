import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'inbox_model.dart';

// ─── Inbox Tab Provider ───────────────────────────────────────────────────

final activeInboxTabProvider = StateProvider<InboxTab>((ref) => InboxTab.activity);

// ─── Message Provider ─────────────────────────────────────────────────────

final inboxMessageProvider =
    StateNotifierProvider<InboxMessageNotifier, List<InboxMessage>>((ref) {
  return InboxMessageNotifier();
});

class InboxMessageNotifier extends StateNotifier<List<InboxMessage>> {
  InboxMessageNotifier() : super(const []);

  void addMessage(InboxMessage msg) {
    state = [msg, ...state];
  }

  void markRead(String messageId) {
    state = [
      for (final m in state)
        if (m.id == messageId)
          InboxMessage(
            id: m.id,
            workspaceId: m.workspaceId,
            threadId: m.threadId,
            type: m.type,
            status: MessageStatus.read,
            senderId: m.senderId,
            recipientId: m.recipientId,
            subject: m.subject,
            body: m.body,
            mentions: m.mentions,
            labels: m.labels,
            assignedTo: m.assignedTo,
            priority: m.priority,
            sentAt: m.sentAt,
            readAt: DateTime.now().toIso8601String(),
          )
        else
          m,
    ];
  }

  void assignTo(String messageId, String userId) {
    state = [
      for (final m in state)
        if (m.id == messageId)
          InboxMessage(
            id: m.id,
            workspaceId: m.workspaceId,
            threadId: m.threadId,
            type: m.type,
            status: m.status,
            senderId: m.senderId,
            recipientId: m.recipientId,
            subject: m.subject,
            body: m.body,
            mentions: m.mentions,
            labels: m.labels,
            assignedTo: userId,
            priority: m.priority,
            sentAt: m.sentAt,
            readAt: m.readAt,
          )
        else
          m,
    ];
  }

  List<InboxMessage> search(String query) {
    final q = query.toLowerCase();
    return state.where((m) {
      return m.body.toLowerCase().contains(q) ||
          (m.subject?.toLowerCase().contains(q) ?? false);
    }).toList();
  }

  int get unreadCount =>
      state.where((m) => m.status != MessageStatus.read &&
          m.status != MessageStatus.archived).length;
}

// ─── Approval Provider ────────────────────────────────────────────────────

final approvalProvider =
    StateNotifierProvider<ApprovalNotifier, List<ApprovalRequest>>((ref) {
  return ApprovalNotifier();
});

class ApprovalNotifier extends StateNotifier<List<ApprovalRequest>> {
  ApprovalNotifier() : super(const []);

  void addRequest(ApprovalRequest req) {
    state = [...state, req];
  }

  void decide(String requestId, ApprovalStatus status, String decidedBy) {
    state = [
      for (final r in state)
        if (r.id == requestId)
          ApprovalRequest(
            id: r.id,
            workspaceId: r.workspaceId,
            type: r.type,
            requesterId: r.requesterId,
            approverId: r.approverId,
            status: status,
            title: r.title,
            description: r.description,
            entityType: r.entityType,
            entityId: r.entityId,
            expiresAt: r.expiresAt,
            decidedAt: DateTime.now().toIso8601String(),
            decidedBy: decidedBy,
          )
        else
          r,
    ];
  }

  int get pendingCount =>
      state.where((r) => r.status == ApprovalStatus.pending).length;
}

// ─── Notification Provider ────────────────────────────────────────────────

final notificationProvider =
    StateNotifierProvider<NotificationNotifier, List<NotificationEntry>>((ref) {
  return NotificationNotifier();
});

class NotificationNotifier extends StateNotifier<List<NotificationEntry>> {
  NotificationNotifier() : super(const []);

  void addNotification(NotificationEntry entry) {
    state = [entry, ...state];
  }

  void markRead(String notifId) {
    state = [
      for (final n in state)
        if (n.id == notifId)
          NotificationEntry(
            id: n.id,
            workspaceId: n.workspaceId,
            userId: n.userId,
            channel: n.channel,
            priority: n.priority,
            title: n.title,
            body: n.body,
            category: n.category,
            delivered: n.delivered,
            deliveredAt: n.deliveredAt,
            read: true,
            readAt: DateTime.now().toIso8601String(),
            actionUrl: n.actionUrl,
            fallbackUsed: n.fallbackUsed,
            fallbackChannel: n.fallbackChannel,
            createdAt: n.createdAt,
          )
        else
          n,
    ];
  }

  int get unreadCount => state.where((n) => !n.read).length;
}
