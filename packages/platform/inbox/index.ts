// =============================================================================
// Platform · B5 Inbox, Client Messaging + Notifications (S2.6)
//
// Unified inbox with Activity/Requests/Approvals/AI Alerts/Organizations/
// Clients/Messages tabs. Secure workspace-scoped messaging with assignment,
// mentions, labels, search, bulk actions. Multi-channel notification routing.
// =============================================================================

// ─── Inbox Tabs ────────────────────────────────────────────────────────────

export const INBOX_TABS = [
  "activity",
  "requests",
  "approvals",
  "ai_alerts",
  "organizations",
  "clients",
  "messages",
] as const;
export type InboxTab = typeof INBOX_TABS[number];

// ─── Message Types ─────────────────────────────────────────────────────────

export const MESSAGE_TYPES = [
  "direct",
  "request_response",
  "approval_request",
  "system_alert",
  "ai_recommendation",
  "document_share",
  "consent_request",
] as const;
export type MessageType = typeof MESSAGE_TYPES[number];

// ─── Message Statuses ──────────────────────────────────────────────────────

export const MESSAGE_STATUSES = [
  "draft",
  "sent",
  "delivered",
  "read",
  "archived",
] as const;
export type MessageStatus = typeof MESSAGE_STATUSES[number];

// ─── Message Interface ─────────────────────────────────────────────────────

export interface InboxMessage {
  id: string;
  workspaceId: string;
  threadId?: string;
  type: MessageType;
  status: MessageStatus;
  senderId: string;
  recipientId: string;
  subject?: string;
  body: string;
  mentions: string[];
  labels: string[];
  assignedTo?: string;
  priority: "normal" | "high" | "urgent";
  sentAt?: string;
  readAt?: string;
}

// ─── Thread Interface ──────────────────────────────────────────────────────

export interface MessageThread {
  id: string;
  workspaceId: string;
  subject: string;
  participantIds: string[];
  lastMessageAt: string;
  messageCount: number;
  unreadCount: number;
  archived: boolean;
}

// ─── Labels ────────────────────────────────────────────────────────────────

export const DEFAULT_LABELS = [
  "important",
  "follow_up",
  "waiting",
  "delegated",
  "completed",
] as const;
export type DefaultLabel = typeof DEFAULT_LABELS[number];

// ─── Bulk Actions ──────────────────────────────────────────────────────────

export const BULK_ACTIONS = [
  "mark_read",
  "mark_unread",
  "archive",
  "unarchive",
  "label",
  "unlabel",
  "assign",
  "delete",
] as const;
export type BulkAction = typeof BULK_ACTIONS[number];

// ─── Approval Types ────────────────────────────────────────────────────────

export const APPROVAL_TYPES = [
  "document_share",
  "consent_request",
  "role_change",
  "data_export",
  "account_deletion",
  "bulk_operation",
] as const;
export type ApprovalType = typeof APPROVAL_TYPES[number];

export const APPROVAL_STATUSES = [
  "pending",
  "approved",
  "rejected",
  "expired",
  "cancelled",
] as const;
export type ApprovalStatus = typeof APPROVAL_STATUSES[number];

export interface ApprovalRequest {
  id: string;
  workspaceId: string;
  type: ApprovalType;
  requesterId: string;
  approverId?: string;
  status: ApprovalStatus;
  title: string;
  description: string;
  entityType?: string;
  entityId?: string;
  expiresAt?: string;
  decidedAt?: string;
  decidedBy?: string;
}

// ─── Notification Channels ─────────────────────────────────────────────────

export const NOTIFICATION_CHANNELS = [
  "in_app",
  "push",
  "email",
  "sms",
  "whatsapp",
] as const;
export type NotificationChannel = typeof NOTIFICATION_CHANNELS[number];

// ─── Notification Routing ──────────────────────────────────────────────────

export const NOTIFICATION_PRIORITIES = [
  "low",
  "normal",
  "high",
  "critical",
] as const;
export type NotificationPriority = typeof NOTIFICATION_PRIORITIES[number];

export interface NotificationRouting {
  channel: NotificationChannel;
  priority: NotificationPriority;
  enabled: boolean;
  fallbackChannel?: NotificationChannel;
}

// ─── Notification Preferences ──────────────────────────────────────────────

export const DIGEST_FREQUENCIES = [
  "immediate",
  "hourly",
  "daily",
  "weekly",
  "off",
] as const;
export type DigestFrequency = typeof DIGEST_FREQUENCIES[number];

export interface NotificationPreference {
  category: string;
  channels: NotificationChannel[];
  digestFrequency: DigestFrequency;
  quietHoursEnabled: boolean;
  quietHoursStart?: string;
  quietHoursEnd?: string;
}

// ─── Notification Entry ────────────────────────────────────────────────────

export interface NotificationEntry {
  id: string;
  workspaceId: string;
  userId: string;
  channel: NotificationChannel;
  priority: NotificationPriority;
  title: string;
  body: string;
  category: string;
  delivered: boolean;
  deliveredAt?: string;
  read: boolean;
  readAt?: string;
  actionUrl?: string;
  fallbackUsed: boolean;
  fallbackChannel?: NotificationChannel;
  createdAt: string;
}

// ─── Inbox RPC ─────────────────────────────────────────────────────────────

export const INBOX_RPC = {
  getInbox: "get_inbox",
  getThread: "get_thread",
  sendMessage: "send_message",
  replyToThread: "reply_to_thread",
  assignMessage: "assign_message",
  addMention: "add_mention",
  addLabel: "add_label",
  removeLabel: "remove_label",
  searchMessages: "search_messages",
  bulkAction: "bulk_action",
  getApprovals: "get_approvals",
  decideApproval: "decide_approval",
  getNotifications: "get_notifications",
  updateNotificationPrefs: "update_notification_prefs",
  markNotificationRead: "mark_notification_read",
  getDigestPreview: "get_digest_preview",
} as const;

export const INBOX_RPC_COUNT = Object.keys(INBOX_RPC).length;
