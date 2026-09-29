// =============================================================================
// Platform · Document Requests + Minimal Reports (S2.7, PFA §B5/§C2)
//
// The flagship CA→client request workflow:
//   1. CA creates a purpose/due-date request listing required document types
//   2. Client receives it (inbox notification)
//   3. Client fulfills each item by uploading documents
//   4. CA reviews fulfillments (accept/reject per item)
//
// Minimal report generation extends C2 internal-BETA (S0.7) with two
// permission-scoped report types: privacy_summary and client_summary.
// =============================================================================

// ─── Request Statuses ─────────────────────────────────────────────────────────

export const REQUEST_STATUSES = [
  "draft",
  "sent",
  "received",
  "in_progress",
  "fulfilled",
  "expired",
  "cancelled",
] as const;
export type RequestStatus = (typeof REQUEST_STATUSES)[number];

// ─── Request Types ────────────────────────────────────────────────────────────

export const REQUEST_TYPES = [
  "document_collection",
  "document_update",
  "information_request",
  "verification_request",
] as const;
export type RequestType = (typeof REQUEST_TYPES)[number];

// ─── Request Priorities ───────────────────────────────────────────────────────

export const REQUEST_PRIORITIES = [
  "normal",
  "high",
  "urgent",
] as const;
export type RequestPriority = (typeof REQUEST_PRIORITIES)[number];

// ─── Request Item Statuses ────────────────────────────────────────────────────

export const REQUEST_ITEM_STATUSES = [
  "pending",
  "submitted",
  "accepted",
  "rejected",
] as const;
export type RequestItemStatus = (typeof REQUEST_ITEM_STATUSES)[number];

// ─── Report Types (extending C2) ─────────────────────────────────────────────

export const REPORT_TYPES = [
  "privacy_summary",
  "client_summary",
  "document_inventory",
  "consent_audit",
] as const;
export type ReportType = (typeof REPORT_TYPES)[number];

// ─── Document Request Interface ───────────────────────────────────────────────

export interface DocumentRequest {
  readonly id: string;
  readonly workspaceId: string;
  readonly type: RequestType;
  readonly status: RequestStatus;
  readonly requesterId: string;
  readonly recipientId: string;
  readonly title: string;
  readonly purpose: string;
  readonly dueDate: string;
  readonly priority: RequestPriority;
  readonly description?: string;
  readonly itemCount: number;
  readonly fulfilledCount: number;
  readonly sentAt?: string;
  readonly fulfilledAt?: string;
  readonly cancelledAt?: string;
}

// ─── Request Item Interface ───────────────────────────────────────────────────

export interface RequestItem {
  readonly id: string;
  readonly requestId: string;
  readonly documentType: string;
  readonly description: string;
  readonly required: boolean;
  readonly status: RequestItemStatus;
  readonly documentId?: string;
  readonly submittedAt?: string;
  readonly reviewedAt?: string;
  readonly reviewNote?: string;
}

// ─── Request Response Interface ───────────────────────────────────────────────

export interface RequestResponse {
  readonly id: string;
  readonly requestId: string;
  readonly responderId: string;
  readonly message: string;
  readonly createdAt: string;
}

// ─── Report Generation Request ────────────────────────────────────────────────

export interface ReportGenerationRequest {
  readonly workspaceId: string;
  readonly reportType: ReportType;
  readonly targetId?: string;
  readonly format: "json" | "csv" | "pdf";
  readonly parameters?: Record<string, unknown>;
}

// ─── RPC Endpoints ────────────────────────────────────────────────────────────

export const REQUESTS_RPC = {
  createRequest: "create_document_request",
  getRequest: "get_document_request",
  listRequests: "list_document_requests",
  sendRequest: "send_document_request",
  cancelRequest: "cancel_document_request",
  addItem: "add_request_item",
  submitItem: "submit_request_item",
  reviewItem: "review_request_item",
  listItems: "list_request_items",
  respond: "respond_to_request",
  generateReport: "generate_report",
  getReport: "get_report",
  listReports: "list_reports",
  downloadReport: "download_report",
} as const;

export const REQUESTS_RPC_COUNT = Object.keys(REQUESTS_RPC).length; // 14
