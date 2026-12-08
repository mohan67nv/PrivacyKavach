import { assertEquals, assertExists, assert } from "https://deno.land/std@0.224.0/assert/mod.ts";
import {
  CONSENT_CAPTURE_CHANNELS,
  CONSENT_NOTICE_STATUSES,
  CONSENT_NOTICE_LOCALES,
  AGE_VERIFICATION_METHODS,
  MINOR_AGE_THRESHOLD,
  BULK_CONSENT_STATUSES,
  BULK_CONSENT_FORMATS,
  CONSENT_ACTIONS,
  WEBHOOK_VERIFICATION_STATUSES,
  CONSENT_CENTER_SECTIONS,
  CONSENT_CENTER_RPC,
  CONSENT_CENTER_RPC_COUNT,
} from "../../packages/platform/consent-center/index.ts";
import type {
  ConsentNotice,
  ConsentNoticeTranslation,
  GuardianConsent,
  BulkConsentJob,
  WebhookConsentPayload,
  ConsentTimelineEntry,
} from "../../packages/platform/consent-center/index.ts";

Deno.test("S2.3 Consent — Capture Channels", async (t) => {
  await t.step("6 capture channels", () => {
    assertEquals(CONSENT_CAPTURE_CHANNELS.length, 6);
  });

  await t.step("includes mobile, web, whatsapp, webhook, bulk, offline", () => {
    assert(CONSENT_CAPTURE_CHANNELS.includes("mobile_app"));
    assert(CONSENT_CAPTURE_CHANNELS.includes("web_portal"));
    assert(CONSENT_CAPTURE_CHANNELS.includes("whatsapp"));
    assert(CONSENT_CAPTURE_CHANNELS.includes("webhook"));
    assert(CONSENT_CAPTURE_CHANNELS.includes("bulk_import"));
    assert(CONSENT_CAPTURE_CHANNELS.includes("offline"));
  });
});

Deno.test("S2.3 Consent — Notices", async (t) => {
  await t.step("4 notice statuses", () => {
    assertEquals(CONSENT_NOTICE_STATUSES.length, 4);
  });

  await t.step("statuses: draft → published → superseded → archived", () => {
    assert(CONSENT_NOTICE_STATUSES.includes("draft"));
    assert(CONSENT_NOTICE_STATUSES.includes("published"));
    assert(CONSENT_NOTICE_STATUSES.includes("superseded"));
    assert(CONSENT_NOTICE_STATUSES.includes("archived"));
  });

  await t.step("10 supported locales", () => {
    assertEquals(CONSENT_NOTICE_LOCALES.length, 10);
  });

  await t.step("includes en and hi", () => {
    assert(CONSENT_NOTICE_LOCALES.includes("en"));
    assert(CONSENT_NOTICE_LOCALES.includes("hi"));
  });

  await t.step("ConsentNotice interface works", () => {
    const notice: ConsentNotice = {
      id: "n1",
      workspaceId: "w1",
      purposeCode: "ONBOARDING_KYC",
      version: 1,
      status: "published",
      title: "KYC Consent",
      defaultLocale: "en",
      publishedAt: "2026-07-13T00:00:00Z",
    };
    assertEquals(notice.version, 1);
    assertEquals(notice.status, "published");
  });

  await t.step("ConsentNoticeTranslation has body and summary", () => {
    const translation: ConsentNoticeTranslation = {
      noticeId: "n1",
      locale: "hi",
      title: "KYC सहमति",
      body: "यह एक सहमति सूचना है...",
      summary: "KYC के लिए सहमति",
    };
    assertExists(translation.body);
    assertExists(translation.summary);
    assertEquals(translation.locale, "hi");
  });
});

Deno.test("S2.3 Consent — Guardian / Minor", async (t) => {
  await t.step("4 age verification methods", () => {
    assertEquals(AGE_VERIFICATION_METHODS.length, 4);
  });

  await t.step("includes self_declaration, document_upload, guardian_attestation, digital_locker", () => {
    assert(AGE_VERIFICATION_METHODS.includes("self_declaration"));
    assert(AGE_VERIFICATION_METHODS.includes("document_upload"));
    assert(AGE_VERIFICATION_METHODS.includes("guardian_attestation"));
    assert(AGE_VERIFICATION_METHODS.includes("digital_locker"));
  });

  await t.step("minor age threshold is 18", () => {
    assertEquals(MINOR_AGE_THRESHOLD, 18);
  });

  await t.step("GuardianConsent interface works", () => {
    const gc: GuardianConsent = {
      consentId: "c1",
      guardianSubjectRef: "guardian-ref",
      minorSubjectRef: "minor-ref",
      verificationMethod: "guardian_attestation",
      verified: true,
      verifiedAt: "2026-07-13T00:00:00Z",
    };
    assert(gc.verified);
    assertEquals(gc.verificationMethod, "guardian_attestation");
  });
});

Deno.test("S2.3 Consent — Bulk Collection", async (t) => {
  await t.step("8 bulk consent statuses", () => {
    assertEquals(BULK_CONSENT_STATUSES.length, 8);
  });

  await t.step("statuses include draft, validating, processing, completed, partial_failure", () => {
    assert(BULK_CONSENT_STATUSES.includes("draft"));
    assert(BULK_CONSENT_STATUSES.includes("validating"));
    assert(BULK_CONSENT_STATUSES.includes("processing"));
    assert(BULK_CONSENT_STATUSES.includes("completed"));
    assert(BULK_CONSENT_STATUSES.includes("partial_failure"));
    assert(BULK_CONSENT_STATUSES.includes("cancelled"));
  });

  await t.step("3 bulk formats: csv, xlsx, json", () => {
    assertEquals(BULK_CONSENT_FORMATS.length, 3);
    assert(BULK_CONSENT_FORMATS.includes("csv"));
    assert(BULK_CONSENT_FORMATS.includes("xlsx"));
    assert(BULK_CONSENT_FORMATS.includes("json"));
  });

  await t.step("BulkConsentJob tracks progress", () => {
    const job: BulkConsentJob = {
      id: "bj1",
      workspaceId: "w1",
      purposeCode: "ONBOARDING_KYC",
      noticeId: "n1",
      captureChannel: "bulk_import",
      status: "processing",
      totalRecords: 500,
      processedRecords: 250,
      failedRecords: 3,
      format: "csv",
      createdBy: "u1",
    };
    assertEquals(job.totalRecords, 500);
    assertEquals(job.processedRecords, 250);
    assertEquals(job.failedRecords, 3);
  });
});

Deno.test("S2.3 Consent — Actions", async (t) => {
  await t.step("13 consent actions", () => {
    assertEquals(CONSENT_ACTIONS.length, 13);
  });

  await t.step("includes request/grant/deny/renew/withdraw", () => {
    assert(CONSENT_ACTIONS.includes("requested"));
    assert(CONSENT_ACTIONS.includes("granted"));
    assert(CONSENT_ACTIONS.includes("denied"));
    assert(CONSENT_ACTIONS.includes("renewed"));
    assert(CONSENT_ACTIONS.includes("withdrawn"));
  });

  await t.step("includes bulk_imported, webhook_received, guardian_verified", () => {
    assert(CONSENT_ACTIONS.includes("bulk_imported"));
    assert(CONSENT_ACTIONS.includes("webhook_received"));
    assert(CONSENT_ACTIONS.includes("guardian_verified"));
  });
});

Deno.test("S2.3 Consent — Webhook Evidence", async (t) => {
  await t.step("4 webhook verification statuses", () => {
    assertEquals(WEBHOOK_VERIFICATION_STATUSES.length, 4);
  });

  await t.step("includes pending, verified, rejected, expired", () => {
    assert(WEBHOOK_VERIFICATION_STATUSES.includes("pending"));
    assert(WEBHOOK_VERIFICATION_STATUSES.includes("verified"));
    assert(WEBHOOK_VERIFICATION_STATUSES.includes("rejected"));
    assert(WEBHOOK_VERIFICATION_STATUSES.includes("expired"));
  });

  await t.step("WebhookConsentPayload has evidence_hash", () => {
    const payload: WebhookConsentPayload = {
      subjectRef: "sub-ref",
      purposeCode: "ONBOARDING_KYC",
      decision: "grant",
      captureChannel: "webhook",
      noticeVersion: 2,
      evidenceHash: "sha256:abc123",
      timestamp: "2026-07-13T00:00:00Z",
    };
    assertExists(payload.evidenceHash);
    assertEquals(payload.captureChannel, "webhook");
  });
});

Deno.test("S2.3 Consent — Center Sections", async (t) => {
  await t.step("8 consent center sections", () => {
    assertEquals(CONSENT_CENTER_SECTIONS.length, 8);
  });

  await t.step("includes active_consents, pending_requests, history, notices, bulk, guardian", () => {
    assert(CONSENT_CENTER_SECTIONS.includes("active_consents"));
    assert(CONSENT_CENTER_SECTIONS.includes("pending_requests"));
    assert(CONSENT_CENTER_SECTIONS.includes("history"));
    assert(CONSENT_CENTER_SECTIONS.includes("notices"));
    assert(CONSENT_CENTER_SECTIONS.includes("bulk_operations"));
    assert(CONSENT_CENTER_SECTIONS.includes("guardian_consents"));
    assert(CONSENT_CENTER_SECTIONS.includes("analytics"));
    assert(CONSENT_CENTER_SECTIONS.includes("settings"));
  });
});

Deno.test("S2.3 Consent — Timeline", async (t) => {
  await t.step("ConsentTimelineEntry has action and status transition", () => {
    const entry: ConsentTimelineEntry = {
      id: "te1",
      consentId: "c1",
      action: "granted",
      fromStatus: "requested",
      toStatus: "active",
      captureChannel: "mobile_app",
      actorRef: "user-ref",
      occurredAt: "2026-07-13T00:00:00Z",
    };
    assertEquals(entry.action, "granted");
    assertEquals(entry.fromStatus, "requested");
    assertEquals(entry.toStatus, "active");
  });
});

Deno.test("S2.3 Consent — RPC Endpoints", async (t) => {
  await t.step("13 RPC endpoints", () => {
    assertEquals(CONSENT_CENTER_RPC_COUNT, 13);
  });

  await t.step("notice operations", () => {
    assertExists(CONSENT_CENTER_RPC.createNotice);
    assertExists(CONSENT_CENTER_RPC.publishNotice);
    assertExists(CONSENT_CENTER_RPC.addTranslation);
  });

  await t.step("capture and renew", () => {
    assertExists(CONSENT_CENTER_RPC.captureConsent);
    assertExists(CONSENT_CENTER_RPC.renewConsent);
  });

  await t.step("bulk operations", () => {
    assertExists(CONSENT_CENTER_RPC.startBulkImport);
    assertExists(CONSENT_CENTER_RPC.cancelBulkImport);
  });

  await t.step("guardian operations", () => {
    assertExists(CONSENT_CENTER_RPC.verifyGuardian);
    assertExists(CONSENT_CENTER_RPC.rejectGuardian);
  });

  await t.step("webhook operations", () => {
    assertExists(CONSENT_CENTER_RPC.registerWebhook);
    assertExists(CONSENT_CENTER_RPC.processWebhook);
  });

  await t.step("analytics and timeline", () => {
    assertExists(CONSENT_CENTER_RPC.getTimeline);
    assertExists(CONSENT_CENTER_RPC.getConsentStats);
  });
});
