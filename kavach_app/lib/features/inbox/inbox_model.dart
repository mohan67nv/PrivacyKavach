import 'package:flutter/foundation.dart';

// ─── Inbox Tabs ────────────────────────────────────────────────────────────

enum InboxTab {
  activity,
  requests,
  approvals,
  aiAlerts,
  organizations,
  clients,
  messages,
}

// ─── Message Types ─────────────────────────────────────────────────────────

enum MessageType {
  direct,
  requestResponse,
  approvalRequest,
  systemAlert,
  aiRecommendation,
  documentShare,
  consentRequest,
}

// ─── Message Statuses ──────────────────────────────────────────────────────

enum MessageStatus { draft, sent, delivered, read, archived }

// ─── Message Priority ──────────────────────────────────────────────────────

enum MessagePriority { normal, high, urgent }

// ─── Inbox Message ─────────────────────────────────────────────────────────

@immutable
class InboxMessage {
  final String id;
  final String workspaceId;
  final String? threadId;
  final MessageType type;
  final MessageStatus status;
  final String senderId;
  final String recipientId;
  final String? subject;
  final String body;
  final List<String> mentions;
  final List<String> labels;
  final String? assignedTo;
  final MessagePriority priority;
  final String? sentAt;
  final String? readAt;

  const InboxMessage({
    required this.id,
    required this.workspaceId,
    this.threadId,
    required this.type,
    this.status = MessageStatus.sent,
    required this.senderId,
    required this.recipientId,
    this.subject,
    required this.body,
    this.mentions = const [],
    this.labels = const [],
    this.assignedTo,
    this.priority = MessagePriority.normal,
    this.sentAt,
    this.readAt,
  });
}

// ─── Message Thread ────────────────────────────────────────────────────────

@immutable
class MessageThread {
  final String id;
  final String workspaceId;
  final String subject;
  final List<String> participantIds;
  final String lastMessageAt;
  final int messageCount;
  final int unreadCount;
  final bool archived;

  const MessageThread({
    required this.id,
    required this.workspaceId,
    required this.subject,
    this.participantIds = const [],
    required this.lastMessageAt,
    this.messageCount = 0,
    this.unreadCount = 0,
    this.archived = false,
  });
}

// ─── Default Labels ────────────────────────────────────────────────────────

const kDefaultLabels = ['important', 'follow_up', 'waiting', 'delegated', 'completed'];

// ─── Bulk Actions ──────────────────────────────────────────────────────────

enum BulkAction {
  markRead,
  markUnread,
  archive,
  unarchive,
  label,
  unlabel,
  assign,
  delete,
}

// ─── Approval Types ────────────────────────────────────────────────────────

enum ApprovalType {
  documentShare,
  consentRequest,
  roleChange,
  dataExport,
  accountDeletion,
  bulkOperation,
}

enum ApprovalStatus { pending, approved, rejected, expired, cancelled }

@immutable
class ApprovalRequest {
  final String id;
  final String workspaceId;
  final ApprovalType type;
  final String requesterId;
  final String? approverId;
  final ApprovalStatus status;
  final String title;
  final String description;
  final String? entityType;
  final String? entityId;
  final String? expiresAt;
  final String? decidedAt;
  final String? decidedBy;

  const ApprovalRequest({
    required this.id,
    required this.workspaceId,
    required this.type,
    required this.requesterId,
    this.approverId,
    this.status = ApprovalStatus.pending,
    required this.title,
    this.description = '',
    this.entityType,
    this.entityId,
    this.expiresAt,
    this.decidedAt,
    this.decidedBy,
  });
}

// ─── Notification Channels ─────────────────────────────────────────────────

enum NotificationChannel { inApp, push, email, sms, whatsapp }

// ─── Notification Priority ─────────────────────────────────────────────────

enum NotificationPriority { low, normal, high, critical }

// ─── Digest Frequency ──────────────────────────────────────────────────────

enum DigestFrequency { immediate, hourly, daily, weekly, off }

// ─── Notification Entry ────────────────────────────────────────────────────

@immutable
class NotificationEntry {
  final String id;
  final String workspaceId;
  final String userId;
  final NotificationChannel channel;
  final NotificationPriority priority;
  final String title;
  final String body;
  final String category;
  final bool delivered;
  final String? deliveredAt;
  final bool read;
  final String? readAt;
  final String? actionUrl;
  final bool fallbackUsed;
  final NotificationChannel? fallbackChannel;
  final String createdAt;

  const NotificationEntry({
    required this.id,
    required this.workspaceId,
    required this.userId,
    required this.channel,
    this.priority = NotificationPriority.normal,
    required this.title,
    this.body = '',
    this.category = 'system',
    this.delivered = false,
    this.deliveredAt,
    this.read = false,
    this.readAt,
    this.actionUrl,
    this.fallbackUsed = false,
    this.fallbackChannel,
    required this.createdAt,
  });
}

// ─── Notification Preference ───────────────────────────────────────────────

@immutable
class NotificationPreference {
  final String category;
  final List<NotificationChannel> channels;
  final DigestFrequency digestFrequency;
  final bool quietHoursEnabled;
  final String? quietHoursStart;
  final String? quietHoursEnd;

  const NotificationPreference({
    required this.category,
    this.channels = const [NotificationChannel.inApp],
    this.digestFrequency = DigestFrequency.immediate,
    this.quietHoursEnabled = false,
    this.quietHoursStart,
    this.quietHoursEnd,
  });
}
