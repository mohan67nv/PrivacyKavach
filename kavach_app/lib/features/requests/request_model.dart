import 'package:flutter/foundation.dart';

// ─── Request Statuses ─────────────────────────────────────────────────────────

enum RequestStatus { draft, sent, received, inProgress, fulfilled, expired, cancelled }

// ─── Request Types ────────────────────────────────────────────────────────────

enum RequestType { documentCollection, documentUpdate, informationRequest, verificationRequest }

// ─── Request Priorities ───────────────────────────────────────────────────────

enum RequestPriority { normal, high, urgent }

// ─── Request Item Statuses ────────────────────────────────────────────────────

enum RequestItemStatus { pending, submitted, accepted, rejected }

// ─── Report Types ─────────────────────────────────────────────────────────────

enum ReportType { privacySummary, clientSummary, documentInventory, consentAudit }

// ─── Report Format ────────────────────────────────────────────────────────────

enum ReportFormat { json, csv, pdf }

// ─── Document Request ─────────────────────────────────────────────────────────

@immutable
class DocumentRequest {
  final String id;
  final String workspaceId;
  final RequestType type;
  final RequestStatus status;
  final String requesterId;
  final String recipientId;
  final String title;
  final String purpose;
  final String dueDate;
  final RequestPriority priority;
  final String description;
  final int itemCount;
  final int fulfilledCount;
  final String? sentAt;
  final String? fulfilledAt;
  final String? cancelledAt;

  const DocumentRequest({
    required this.id,
    required this.workspaceId,
    required this.type,
    this.status = RequestStatus.draft,
    required this.requesterId,
    required this.recipientId,
    required this.title,
    required this.purpose,
    required this.dueDate,
    this.priority = RequestPriority.normal,
    this.description = '',
    this.itemCount = 0,
    this.fulfilledCount = 0,
    this.sentAt,
    this.fulfilledAt,
    this.cancelledAt,
  });
}

// ─── Request Item ─────────────────────────────────────────────────────────────

@immutable
class RequestItem {
  final String id;
  final String requestId;
  final String documentType;
  final String description;
  final bool required;
  final RequestItemStatus status;
  final String? documentId;
  final String? submittedAt;
  final String? reviewedAt;
  final String? reviewNote;

  const RequestItem({
    required this.id,
    required this.requestId,
    required this.documentType,
    this.description = '',
    this.required = true,
    this.status = RequestItemStatus.pending,
    this.documentId,
    this.submittedAt,
    this.reviewedAt,
    this.reviewNote,
  });
}

// ─── Request Response ─────────────────────────────────────────────────────────

@immutable
class RequestResponse {
  final String id;
  final String requestId;
  final String responderId;
  final String message;
  final String createdAt;

  const RequestResponse({
    required this.id,
    required this.requestId,
    required this.responderId,
    required this.message,
    required this.createdAt,
  });
}

// ─── Request Notification Type ────────────────────────────────────────────────

enum RequestNotificationType {
  requestSent,
  reminder,
  overdue,
  fulfilled,
  cancelled,
  itemSubmitted,
  itemReviewed,
}

// ─── Report Generation Request ────────────────────────────────────────────────

@immutable
class ReportGenerationRequest {
  final String workspaceId;
  final ReportType reportType;
  final String? targetId;
  final ReportFormat format;

  const ReportGenerationRequest({
    required this.workspaceId,
    required this.reportType,
    this.targetId,
    this.format = ReportFormat.pdf,
  });
}

// ─── Request Template ─────────────────────────────────────────────────────────

@immutable
class RequestTemplate {
  final String id;
  final String workspaceId;
  final String name;
  final RequestType type;
  final String purpose;
  final List<String> defaultItems;

  const RequestTemplate({
    required this.id,
    required this.workspaceId,
    required this.name,
    required this.type,
    this.purpose = '',
    this.defaultItems = const [],
  });
}
