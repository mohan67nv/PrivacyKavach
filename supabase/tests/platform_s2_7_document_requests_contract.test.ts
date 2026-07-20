// =============================================================================
// Platform S2.7 — Document Requests + Minimal Reports · Deno contract tests
// =============================================================================
import {
  assertEquals,
  assertExists,
} from "https://deno.land/std@0.224.0/assert/mod.ts";

import {
  REQUEST_STATUSES,
  REQUEST_TYPES,
  REQUEST_PRIORITIES,
  REQUEST_ITEM_STATUSES,
  REPORT_TYPES,
  REQUESTS_RPC,
  REQUESTS_RPC_COUNT,
  type RequestStatus,
  type RequestType,
  type RequestPriority,
  type RequestItemStatus,
  type ReportType,
  type DocumentRequest,
  type RequestItem,
  type RequestResponse,
  type ReportGenerationRequest,
} from "../../packages/platform/requests/index.ts";

import { EVENT_CATALOG_V1 } from "../../packages/platform/events/catalog.ts";

Deno.test("Request Statuses", async (t) => {
  await t.step("7 statuses", () => {
    assertEquals(REQUEST_STATUSES.length, 7);
  });

  await t.step("draft first, cancelled last", () => {
    assertEquals(REQUEST_STATUSES[0], "draft");
    assertEquals(REQUEST_STATUSES[6], "cancelled");
  });

  await t.step("includes sent, received, fulfilled", () => {
    const statuses = REQUEST_STATUSES as readonly string[];
    assertEquals(statuses.includes("sent"), true);
    assertEquals(statuses.includes("received"), true);
    assertEquals(statuses.includes("fulfilled"), true);
    assertEquals(statuses.includes("expired"), true);
  });

  await t.step("type guard works", () => {
    const s: RequestStatus = "in_progress";
    assertEquals(s, "in_progress");
  });
});

Deno.test("Request Types", async (t) => {
  await t.step("4 types", () => {
    assertEquals(REQUEST_TYPES.length, 4);
  });

  await t.step("includes all types", () => {
    const types = REQUEST_TYPES as readonly string[];
    for (const expected of [
      "document_collection", "document_update",
      "information_request", "verification_request",
    ]) {
      assertEquals(types.includes(expected), true, `missing ${expected}`);
    }
  });
});

Deno.test("Request Priorities", async (t) => {
  await t.step("3 priorities", () => {
    assertEquals(REQUEST_PRIORITIES.length, 3);
  });

  await t.step("normal first, urgent last", () => {
    assertEquals(REQUEST_PRIORITIES[0], "normal");
    assertEquals(REQUEST_PRIORITIES[2], "urgent");
  });
});

Deno.test("Request Item Statuses", async (t) => {
  await t.step("4 statuses", () => {
    assertEquals(REQUEST_ITEM_STATUSES.length, 4);
  });

  await t.step("pending first, rejected last", () => {
    assertEquals(REQUEST_ITEM_STATUSES[0], "pending");
    assertEquals(REQUEST_ITEM_STATUSES[3], "rejected");
  });

  await t.step("includes submitted and accepted", () => {
    const statuses = REQUEST_ITEM_STATUSES as readonly string[];
    assertEquals(statuses.includes("submitted"), true);
    assertEquals(statuses.includes("accepted"), true);
  });
});

Deno.test("Report Types", async (t) => {
  await t.step("4 report types", () => {
    assertEquals(REPORT_TYPES.length, 4);
  });

  await t.step("includes privacy_summary and client_summary", () => {
    const types = REPORT_TYPES as readonly string[];
    assertEquals(types.includes("privacy_summary"), true);
    assertEquals(types.includes("client_summary"), true);
    assertEquals(types.includes("document_inventory"), true);
    assertEquals(types.includes("consent_audit"), true);
  });

  await t.step("type guard works", () => {
    const rt: ReportType = "client_summary";
    assertEquals(rt, "client_summary");
  });
});

Deno.test("RPC Endpoints", async (t) => {
  await t.step("14 endpoints", () => {
    assertEquals(REQUESTS_RPC_COUNT, 14);
  });

  await t.step("includes request workflow endpoints", () => {
    assertExists(REQUESTS_RPC.createRequest);
    assertExists(REQUESTS_RPC.getRequest);
    assertExists(REQUESTS_RPC.listRequests);
    assertExists(REQUESTS_RPC.sendRequest);
    assertExists(REQUESTS_RPC.cancelRequest);
  });

  await t.step("includes item endpoints", () => {
    assertExists(REQUESTS_RPC.addItem);
    assertExists(REQUESTS_RPC.submitItem);
    assertExists(REQUESTS_RPC.reviewItem);
    assertExists(REQUESTS_RPC.listItems);
  });

  await t.step("includes report endpoints", () => {
    assertExists(REQUESTS_RPC.generateReport);
    assertExists(REQUESTS_RPC.getReport);
    assertExists(REQUESTS_RPC.listReports);
    assertExists(REQUESTS_RPC.downloadReport);
  });
});

Deno.test("Interface contracts compile", async (t) => {
  await t.step("DocumentRequest interface", () => {
    const req: DocumentRequest = {
      id: "r1",
      workspaceId: "w1",
      type: "document_collection",
      status: "draft",
      requesterId: "u1",
      recipientId: "u2",
      title: "ITR Filing Documents",
      purpose: "Annual tax filing for FY 2025-26",
      dueDate: "2026-07-31",
      priority: "high",
      itemCount: 3,
      fulfilledCount: 0,
    };
    assertEquals(req.status, "draft");
    assertEquals(req.fulfilledAt, undefined);
  });

  await t.step("RequestItem interface", () => {
    const item: RequestItem = {
      id: "i1",
      requestId: "r1",
      documentType: "pan",
      description: "PAN card copy",
      required: true,
      status: "pending",
    };
    assertEquals(item.required, true);
    assertEquals(item.documentId, undefined);
  });

  await t.step("RequestResponse interface", () => {
    const resp: RequestResponse = {
      id: "resp1",
      requestId: "r1",
      responderId: "u2",
      message: "I will upload the documents by Friday",
      createdAt: "2026-07-13T10:00:00Z",
    };
    assertEquals(resp.responderId, "u2");
  });

  await t.step("ReportGenerationRequest interface", () => {
    const gen: ReportGenerationRequest = {
      workspaceId: "w1",
      reportType: "client_summary",
      targetId: "u2",
      format: "pdf",
    };
    assertEquals(gen.reportType, "client_summary");
    assertEquals(gen.parameters, undefined);
  });
});

Deno.test("Event catalog lockstep", async (t) => {
  await t.step("catalog has >= 220 entries", () => {
    assertEquals(EVENT_CATALOG_V1.length >= 220, true);
  });

  await t.step(">= 10 request/report.downloaded events", () => {
    const newEvents = EVENT_CATALOG_V1.filter((e) =>
      e.type.startsWith("request.") ||
      e.type === "report.downloaded"
    );
    assertEquals(newEvents.length >= 10, true);
  });

  await t.step("new events use valid lanes", () => {
    const newEvents = EVENT_CATALOG_V1.filter((e) =>
      e.type.startsWith("request.") ||
      e.type === "report.downloaded"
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
