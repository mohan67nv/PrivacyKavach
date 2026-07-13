import 'package:flutter_test/flutter_test.dart';
import 'package:kavach_app/features/requests/request_model.dart';

void main() {
  group('Request Statuses', () {
    test('7 statuses', () {
      expect(RequestStatus.values.length, 7);
    });

    test('draft first, cancelled last', () {
      expect(RequestStatus.values.first, RequestStatus.draft);
      expect(RequestStatus.values.last, RequestStatus.cancelled);
    });
  });

  group('Request Types', () {
    test('4 types', () {
      expect(RequestType.values.length, 4);
    });

    test('includes all types', () {
      expect(RequestType.values, contains(RequestType.documentCollection));
      expect(RequestType.values, contains(RequestType.documentUpdate));
      expect(RequestType.values, contains(RequestType.informationRequest));
      expect(RequestType.values, contains(RequestType.verificationRequest));
    });
  });

  group('Request Priorities', () {
    test('3 priorities', () {
      expect(RequestPriority.values.length, 3);
    });

    test('normal first, urgent last', () {
      expect(RequestPriority.values.first, RequestPriority.normal);
      expect(RequestPriority.values.last, RequestPriority.urgent);
    });
  });

  group('Request Item Statuses', () {
    test('4 statuses', () {
      expect(RequestItemStatus.values.length, 4);
    });

    test('pending first, rejected last', () {
      expect(RequestItemStatus.values.first, RequestItemStatus.pending);
      expect(RequestItemStatus.values.last, RequestItemStatus.rejected);
    });
  });

  group('Report Types', () {
    test('4 report types', () {
      expect(ReportType.values.length, 4);
    });

    test('includes privacy_summary, client_summary', () {
      expect(ReportType.values, contains(ReportType.privacySummary));
      expect(ReportType.values, contains(ReportType.clientSummary));
      expect(ReportType.values, contains(ReportType.documentInventory));
      expect(ReportType.values, contains(ReportType.consentAudit));
    });
  });

  group('Report Format', () {
    test('3 formats', () {
      expect(ReportFormat.values.length, 3);
    });

    test('json first, pdf last', () {
      expect(ReportFormat.values.first, ReportFormat.json);
      expect(ReportFormat.values.last, ReportFormat.pdf);
    });
  });

  group('Request Notification Types', () {
    test('7 notification types', () {
      expect(RequestNotificationType.values.length, 7);
    });

    test('requestSent first, itemReviewed last', () {
      expect(RequestNotificationType.values.first, RequestNotificationType.requestSent);
      expect(RequestNotificationType.values.last, RequestNotificationType.itemReviewed);
    });
  });

  group('DocumentRequest', () {
    test('constructs with defaults', () {
      const req = DocumentRequest(
        id: 'r1',
        workspaceId: 'w1',
        type: RequestType.documentCollection,
        requesterId: 'u1',
        recipientId: 'u2',
        title: 'ITR Filing Documents',
        purpose: 'Annual tax filing for FY 2025-26',
        dueDate: '2026-07-31',
      );
      expect(req.status, RequestStatus.draft);
      expect(req.priority, RequestPriority.normal);
      expect(req.itemCount, 0);
      expect(req.fulfilledCount, 0);
      expect(req.description, '');
      expect(req.sentAt, isNull);
      expect(req.fulfilledAt, isNull);
      expect(req.cancelledAt, isNull);
    });

    test('constructs with all fields', () {
      const req = DocumentRequest(
        id: 'r2',
        workspaceId: 'w1',
        type: RequestType.verificationRequest,
        status: RequestStatus.sent,
        requesterId: 'u1',
        recipientId: 'u2',
        title: 'KYC Verification',
        purpose: 'Identity verification',
        dueDate: '2026-08-15',
        priority: RequestPriority.urgent,
        description: 'Please submit KYC documents',
        itemCount: 3,
        fulfilledCount: 1,
        sentAt: '2026-07-13T10:00:00Z',
      );
      expect(req.priority, RequestPriority.urgent);
      expect(req.itemCount, 3);
      expect(req.sentAt, isNotNull);
    });
  });

  group('RequestItem', () {
    test('constructs with defaults', () {
      const item = RequestItem(
        id: 'i1',
        requestId: 'r1',
        documentType: 'pan',
      );
      expect(item.description, '');
      expect(item.required, true);
      expect(item.status, RequestItemStatus.pending);
      expect(item.documentId, isNull);
      expect(item.submittedAt, isNull);
      expect(item.reviewedAt, isNull);
      expect(item.reviewNote, isNull);
    });

    test('constructs with submitted state', () {
      const item = RequestItem(
        id: 'i2',
        requestId: 'r1',
        documentType: 'aadhaar',
        description: 'Front and back of Aadhaar card',
        required: true,
        status: RequestItemStatus.submitted,
        documentId: 'd1',
        submittedAt: '2026-07-14T10:00:00Z',
      );
      expect(item.documentId, 'd1');
      expect(item.status, RequestItemStatus.submitted);
    });
  });

  group('RequestResponse', () {
    test('constructs correctly', () {
      const resp = RequestResponse(
        id: 'resp1',
        requestId: 'r1',
        responderId: 'u2',
        message: 'I will upload by Friday',
        createdAt: '2026-07-13T10:00:00Z',
      );
      expect(resp.responderId, 'u2');
      expect(resp.message, 'I will upload by Friday');
    });
  });

  group('ReportGenerationRequest', () {
    test('constructs with defaults', () {
      const gen = ReportGenerationRequest(
        workspaceId: 'w1',
        reportType: ReportType.clientSummary,
      );
      expect(gen.format, ReportFormat.pdf);
      expect(gen.targetId, isNull);
    });

    test('constructs with target', () {
      const gen = ReportGenerationRequest(
        workspaceId: 'w1',
        reportType: ReportType.privacySummary,
        targetId: 'u2',
        format: ReportFormat.csv,
      );
      expect(gen.targetId, 'u2');
      expect(gen.format, ReportFormat.csv);
    });
  });

  group('RequestTemplate', () {
    test('constructs with defaults', () {
      const tmpl = RequestTemplate(
        id: 't1',
        workspaceId: 'w1',
        name: 'ITR Filing Template',
        type: RequestType.documentCollection,
      );
      expect(tmpl.purpose, '');
      expect(tmpl.defaultItems, isEmpty);
    });

    test('constructs with items', () {
      const tmpl = RequestTemplate(
        id: 't2',
        workspaceId: 'w1',
        name: 'KYC Template',
        type: RequestType.verificationRequest,
        purpose: 'Identity verification',
        defaultItems: ['pan', 'aadhaar', 'address_proof'],
      );
      expect(tmpl.defaultItems.length, 3);
    });
  });
}
