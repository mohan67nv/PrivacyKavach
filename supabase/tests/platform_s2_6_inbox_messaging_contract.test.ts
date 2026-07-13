// =============================================================================
// Platform S2.6 — Inbox, Client Messaging + Notifications · Deno contract tests
// =============================================================================
import {
  assertEquals,
  assertExists,
} from "https://deno.land/std@0.224.0/assert/mod.ts";

import {
  INBOX_TABS,
  MESSAGE_TYPES,
  MESSAGE_STATUSES,
  DEFAULT_LABELS,
  BULK_ACTIONS,
  APPROVAL_TYPES,
  APPROVAL_STATUSES,
  NOTIFICATION_CHANNELS,
  NOTIFICATION_PRIORITIES,
  DIGEST_FREQUENCIES,
  INBOX_RPC,
  INBOX_RPC_COUNT,
  type InboxTab,
  type MessageType,
  type MessageStatus,
  type BulkAction,
  type ApprovalType,
  type ApprovalStatus,
  type NotificationChannel,
  type NotificationPriority,
  type DigestFrequency,
  type InboxMessage,
  type MessageThread,
  type ApprovalRequest,
  type NotificationRouting,
  type NotificationPreference,
  type NotificationEntry,
} from "../../packages/platform/inbox/index.ts";

import { EVENT_CATALOG_V1 } from "../../packages/platform/events/catalog.ts";

Deno.test("Inbox Tabs", async (t) => {
  await t.step("7 tabs", () => {
    assertEquals(INBOX_TABS.length, 7);
  });

  await t.step("includes all required tabs", () => {
    const tabs = INBOX_TABS as readonly string[];
    for (const expected of [
      "activity", "requests", "approvals", "ai_alerts",
      "organizations", "clients", "messages",
    ]) {
      assertEquals(tabs.includes(expected), true, `missing ${expected}`);
    }
  });

  await t.step("type guard works", () => {
    const t2: InboxTab = "approvals";
    assertEquals(t2, "approvals");
  });
});

Deno.test("Message Types", async (t) => {
  await t.step("7 types", () => {
    assertEquals(MESSAGE_TYPES.length, 7);
  });

  await t.step("includes direct, approval_request, system_alert", () => {
    const types = MESSAGE_TYPES as readonly string[];
    assertEquals(types.includes("direct"), true);
    assertEquals(types.includes("approval_request"), true);
    assertEquals(types.includes("system_alert"), true);
    assertEquals(types.includes("consent_request"), true);
  });

  await t.step("5 statuses", () => {
    assertEquals(MESSAGE_STATUSES.length, 5);
  });

  await t.step("draft first, archived last", () => {
    assertEquals(MESSAGE_STATUSES[0], "draft");
    assertEquals(MESSAGE_STATUSES[4], "archived");
  });
});

Deno.test("Labels and Bulk Actions", async (t) => {
  await t.step("5 default labels", () => {
    assertEquals(DEFAULT_LABELS.length, 5);
  });

  await t.step("includes important, follow_up, completed", () => {
    const labels = DEFAULT_LABELS as readonly string[];
    assertEquals(labels.includes("important"), true);
    assertEquals(labels.includes("follow_up"), true);
    assertEquals(labels.includes("completed"), true);
  });

  await t.step("8 bulk actions", () => {
    assertEquals(BULK_ACTIONS.length, 8);
  });

  await t.step("includes mark_read, archive, assign, delete", () => {
    const actions = BULK_ACTIONS as readonly string[];
    assertEquals(actions.includes("mark_read"), true);
    assertEquals(actions.includes("archive"), true);
    assertEquals(actions.includes("assign"), true);
    assertEquals(actions.includes("delete"), true);
  });
});

Deno.test("Approval Types", async (t) => {
  await t.step("6 approval types", () => {
    assertEquals(APPROVAL_TYPES.length, 6);
  });

  await t.step("includes document_share, consent_request, role_change", () => {
    const types = APPROVAL_TYPES as readonly string[];
    assertEquals(types.includes("document_share"), true);
    assertEquals(types.includes("consent_request"), true);
    assertEquals(types.includes("role_change"), true);
    assertEquals(types.includes("data_export"), true);
  });

  await t.step("5 approval statuses", () => {
    assertEquals(APPROVAL_STATUSES.length, 5);
  });

  await t.step("pending first, cancelled last", () => {
    assertEquals(APPROVAL_STATUSES[0], "pending");
    assertEquals(APPROVAL_STATUSES[4], "cancelled");
  });
});

Deno.test("Notification Channels and Routing", async (t) => {
  await t.step("5 channels", () => {
    assertEquals(NOTIFICATION_CHANNELS.length, 5);
  });

  await t.step("includes in_app, push, email, sms, whatsapp", () => {
    const chs = NOTIFICATION_CHANNELS as readonly string[];
    for (const ch of ["in_app", "push", "email", "sms", "whatsapp"]) {
      assertEquals(chs.includes(ch), true, `missing ${ch}`);
    }
  });

  await t.step("4 priorities", () => {
    assertEquals(NOTIFICATION_PRIORITIES.length, 4);
  });

  await t.step("low first, critical last", () => {
    assertEquals(NOTIFICATION_PRIORITIES[0], "low");
    assertEquals(NOTIFICATION_PRIORITIES[3], "critical");
  });

  await t.step("5 digest frequencies", () => {
    assertEquals(DIGEST_FREQUENCIES.length, 5);
  });

  await t.step("immediate first, off last", () => {
    assertEquals(DIGEST_FREQUENCIES[0], "immediate");
    assertEquals(DIGEST_FREQUENCIES[4], "off");
  });
});

Deno.test("Inbox RPC", async (t) => {
  await t.step("16 RPC endpoints", () => {
    assertEquals(INBOX_RPC_COUNT, 16);
  });

  await t.step("includes all expected endpoints", () => {
    assertExists(INBOX_RPC.getInbox);
    assertExists(INBOX_RPC.sendMessage);
    assertExists(INBOX_RPC.searchMessages);
    assertExists(INBOX_RPC.bulkAction);
    assertExists(INBOX_RPC.getApprovals);
    assertExists(INBOX_RPC.decideApproval);
    assertExists(INBOX_RPC.getNotifications);
    assertExists(INBOX_RPC.updateNotificationPrefs);
    assertExists(INBOX_RPC.getDigestPreview);
  });
});

Deno.test("Interface contracts compile", async (t) => {
  await t.step("InboxMessage interface", () => {
    const msg: InboxMessage = {
      id: "m1",
      workspaceId: "w1",
      type: "direct",
      status: "sent",
      senderId: "u1",
      recipientId: "u2",
      body: "Hello",
      mentions: [],
      labels: [],
      priority: "normal",
    };
    assertEquals(msg.status, "sent");
    assertEquals(msg.threadId, undefined);
  });

  await t.step("MessageThread interface", () => {
    const thread: MessageThread = {
      id: "t1",
      workspaceId: "w1",
      subject: "Document review",
      participantIds: ["u1", "u2"],
      lastMessageAt: "2026-07-13T00:00:00Z",
      messageCount: 5,
      unreadCount: 2,
      archived: false,
    };
    assertEquals(thread.messageCount, 5);
  });

  await t.step("ApprovalRequest interface", () => {
    const req: ApprovalRequest = {
      id: "a1",
      workspaceId: "w1",
      type: "document_share",
      requesterId: "u1",
      status: "pending",
      title: "Share document with client",
      description: "Requesting approval to share Aadhaar doc",
    };
    assertEquals(req.status, "pending");
    assertEquals(req.decidedBy, undefined);
  });

  await t.step("NotificationRouting interface", () => {
    const routing: NotificationRouting = {
      channel: "push",
      priority: "high",
      enabled: true,
      fallbackChannel: "email",
    };
    assertEquals(routing.fallbackChannel, "email");
  });

  await t.step("NotificationPreference interface", () => {
    const pref: NotificationPreference = {
      category: "consent",
      channels: ["in_app", "push"],
      digestFrequency: "daily",
      quietHoursEnabled: true,
      quietHoursStart: "22:00",
      quietHoursEnd: "08:00",
    };
    assertEquals(pref.channels.length, 2);
    assertEquals(pref.quietHoursEnabled, true);
  });

  await t.step("NotificationEntry interface", () => {
    const entry: NotificationEntry = {
      id: "n1",
      workspaceId: "w1",
      userId: "u1",
      channel: "in_app",
      priority: "normal",
      title: "New document shared",
      body: "A document was shared with you",
      category: "document",
      delivered: true,
      deliveredAt: "2026-07-13T00:00:00Z",
      read: false,
      fallbackUsed: false,
      createdAt: "2026-07-13T00:00:00Z",
    };
    assertEquals(entry.delivered, true);
    assertEquals(entry.read, false);
    assertEquals(entry.fallbackUsed, false);
  });
});

Deno.test("Event catalog lockstep", async (t) => {
  await t.step("catalog has >= 210 entries", () => {
    assertEquals(EVENT_CATALOG_V1.length >= 210, true);
  });

  await t.step(">= 12 inbox/approval/notification events", () => {
    const newEvents = EVENT_CATALOG_V1.filter((e) =>
      e.type.startsWith("inbox.") ||
      e.type.startsWith("approval.") ||
      e.type.startsWith("notification.")
    );
    assertEquals(newEvents.length >= 12, true);
  });

  await t.step("new events use valid lanes", () => {
    const newEvents = EVENT_CATALOG_V1.filter((e) =>
      e.type.startsWith("inbox.") ||
      e.type.startsWith("approval.") ||
      e.type.startsWith("notification.")
    );
    for (const ev of newEvents) {
      assertEquals(
        ["domain", "audit", "analytics"].includes(ev.lane),
        true,
        `${ev.type} has invalid lane ${ev.lane}`,
      );
    }
  });
});
