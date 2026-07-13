import 'package:flutter_test/flutter_test.dart';
import 'package:kavach_app/features/inbox/inbox_model.dart';

void main() {
  group('Inbox Tabs', () {
    test('7 tabs', () {
      expect(InboxTab.values.length, 7);
    });

    test('activity first, messages last', () {
      expect(InboxTab.values.first, InboxTab.activity);
      expect(InboxTab.values.last, InboxTab.messages);
    });

    test('includes all required tabs', () {
      expect(InboxTab.values, contains(InboxTab.requests));
      expect(InboxTab.values, contains(InboxTab.approvals));
      expect(InboxTab.values, contains(InboxTab.aiAlerts));
      expect(InboxTab.values, contains(InboxTab.organizations));
      expect(InboxTab.values, contains(InboxTab.clients));
    });
  });

  group('Message Types', () {
    test('7 types', () {
      expect(MessageType.values.length, 7);
    });

    test('includes direct, system_alert, consent_request', () {
      expect(MessageType.values, contains(MessageType.direct));
      expect(MessageType.values, contains(MessageType.systemAlert));
      expect(MessageType.values, contains(MessageType.consentRequest));
      expect(MessageType.values, contains(MessageType.approvalRequest));
    });
  });

  group('Message Statuses', () {
    test('5 statuses', () {
      expect(MessageStatus.values.length, 5);
    });

    test('draft first, archived last', () {
      expect(MessageStatus.values.first, MessageStatus.draft);
      expect(MessageStatus.values.last, MessageStatus.archived);
    });
  });

  group('Message Priority', () {
    test('3 priorities', () {
      expect(MessagePriority.values.length, 3);
    });

    test('normal first, urgent last', () {
      expect(MessagePriority.values.first, MessagePriority.normal);
      expect(MessagePriority.values.last, MessagePriority.urgent);
    });
  });

  group('Default Labels', () {
    test('5 labels', () {
      expect(kDefaultLabels.length, 5);
    });

    test('includes important, follow_up, completed', () {
      expect(kDefaultLabels, contains('important'));
      expect(kDefaultLabels, contains('follow_up'));
      expect(kDefaultLabels, contains('completed'));
    });
  });

  group('Bulk Actions', () {
    test('8 actions', () {
      expect(BulkAction.values.length, 8);
    });

    test('includes mark_read, archive, assign, delete', () {
      expect(BulkAction.values, contains(BulkAction.markRead));
      expect(BulkAction.values, contains(BulkAction.archive));
      expect(BulkAction.values, contains(BulkAction.assign));
      expect(BulkAction.values, contains(BulkAction.delete));
    });
  });

  group('Approval Types', () {
    test('6 types', () {
      expect(ApprovalType.values.length, 6);
    });

    test('includes document_share, consent_request, role_change', () {
      expect(ApprovalType.values, contains(ApprovalType.documentShare));
      expect(ApprovalType.values, contains(ApprovalType.consentRequest));
      expect(ApprovalType.values, contains(ApprovalType.roleChange));
    });
  });

  group('Approval Statuses', () {
    test('5 statuses', () {
      expect(ApprovalStatus.values.length, 5);
    });

    test('pending first, cancelled last', () {
      expect(ApprovalStatus.values.first, ApprovalStatus.pending);
      expect(ApprovalStatus.values.last, ApprovalStatus.cancelled);
    });
  });

  group('Notification Channels', () {
    test('5 channels', () {
      expect(NotificationChannel.values.length, 5);
    });

    test('includes all channels', () {
      expect(NotificationChannel.values, contains(NotificationChannel.inApp));
      expect(NotificationChannel.values, contains(NotificationChannel.push));
      expect(NotificationChannel.values, contains(NotificationChannel.email));
      expect(NotificationChannel.values, contains(NotificationChannel.sms));
      expect(NotificationChannel.values, contains(NotificationChannel.whatsapp));
    });
  });

  group('Notification Priority', () {
    test('4 priorities', () {
      expect(NotificationPriority.values.length, 4);
    });

    test('low first, critical last', () {
      expect(NotificationPriority.values.first, NotificationPriority.low);
      expect(NotificationPriority.values.last, NotificationPriority.critical);
    });
  });

  group('Digest Frequency', () {
    test('5 frequencies', () {
      expect(DigestFrequency.values.length, 5);
    });

    test('immediate first, off last', () {
      expect(DigestFrequency.values.first, DigestFrequency.immediate);
      expect(DigestFrequency.values.last, DigestFrequency.off);
    });
  });

  group('InboxMessage', () {
    test('constructs with defaults', () {
      const msg = InboxMessage(
        id: 'm1',
        workspaceId: 'w1',
        type: MessageType.direct,
        senderId: 'u1',
        recipientId: 'u2',
        body: 'Hello',
      );
      expect(msg.status, MessageStatus.sent);
      expect(msg.priority, MessagePriority.normal);
      expect(msg.mentions, isEmpty);
      expect(msg.labels, isEmpty);
      expect(msg.threadId, isNull);
      expect(msg.assignedTo, isNull);
    });

    test('constructs with all fields', () {
      const msg = InboxMessage(
        id: 'm2',
        workspaceId: 'w1',
        threadId: 't1',
        type: MessageType.approvalRequest,
        status: MessageStatus.delivered,
        senderId: 'u1',
        recipientId: 'u2',
        subject: 'Document approval',
        body: 'Please approve this document',
        mentions: ['u3'],
        labels: ['important'],
        assignedTo: 'u2',
        priority: MessagePriority.urgent,
      );
      expect(msg.threadId, 't1');
      expect(msg.mentions.length, 1);
      expect(msg.priority, MessagePriority.urgent);
    });
  });

  group('MessageThread', () {
    test('constructs correctly', () {
      const thread = MessageThread(
        id: 't1',
        workspaceId: 'w1',
        subject: 'Document review',
        participantIds: ['u1', 'u2'],
        lastMessageAt: '2026-07-13T00:00:00Z',
        messageCount: 5,
        unreadCount: 2,
      );
      expect(thread.messageCount, 5);
      expect(thread.archived, false);
    });
  });

  group('ApprovalRequest', () {
    test('constructs with defaults', () {
      const req = ApprovalRequest(
        id: 'a1',
        workspaceId: 'w1',
        type: ApprovalType.documentShare,
        requesterId: 'u1',
        title: 'Share Aadhaar',
      );
      expect(req.status, ApprovalStatus.pending);
      expect(req.decidedBy, isNull);
      expect(req.description, '');
    });
  });

  group('NotificationEntry', () {
    test('constructs with defaults', () {
      const entry = NotificationEntry(
        id: 'n1',
        workspaceId: 'w1',
        userId: 'u1',
        channel: NotificationChannel.inApp,
        title: 'New message',
        createdAt: '2026-07-13T00:00:00Z',
      );
      expect(entry.priority, NotificationPriority.normal);
      expect(entry.delivered, false);
      expect(entry.read, false);
      expect(entry.fallbackUsed, false);
      expect(entry.fallbackChannel, isNull);
    });

    test('constructs with fallback', () {
      const entry = NotificationEntry(
        id: 'n2',
        workspaceId: 'w1',
        userId: 'u1',
        channel: NotificationChannel.push,
        priority: NotificationPriority.high,
        title: 'Urgent alert',
        delivered: true,
        fallbackUsed: true,
        fallbackChannel: NotificationChannel.email,
        createdAt: '2026-07-13T00:00:00Z',
      );
      expect(entry.fallbackUsed, true);
      expect(entry.fallbackChannel, NotificationChannel.email);
    });
  });

  group('NotificationPreference', () {
    test('constructs with defaults', () {
      const pref = NotificationPreference(category: 'consent');
      expect(pref.channels.length, 1);
      expect(pref.channels.first, NotificationChannel.inApp);
      expect(pref.digestFrequency, DigestFrequency.immediate);
      expect(pref.quietHoursEnabled, false);
    });

    test('constructs with quiet hours', () {
      const pref = NotificationPreference(
        category: 'security',
        channels: [NotificationChannel.inApp, NotificationChannel.push],
        digestFrequency: DigestFrequency.daily,
        quietHoursEnabled: true,
        quietHoursStart: '22:00',
        quietHoursEnd: '08:00',
      );
      expect(pref.channels.length, 2);
      expect(pref.quietHoursEnabled, true);
    });
  });
}
