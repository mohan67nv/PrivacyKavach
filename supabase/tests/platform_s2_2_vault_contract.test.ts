import { assertEquals, assertExists, assert } from "https://deno.land/std@0.224.0/assert/mod.ts";
import {
  VAULT_FOLDER_DEPTH_LIMIT,
  TAG_COLOR_PALETTE,
  VAULT_CATEGORIES,
  SMART_COLLECTION_OPERATORS,
  SMART_COLLECTION_FIELDS,
  DOCUMENT_RELATIONSHIP_TYPES,
  VAULT_SOURCES,
  VAULT_ACTIONS,
  DATA_CLASS_LABELS,
  ACCESS_LEVELS,
  VAULT_VIEW_MODES,
  VAULT_SORT_FIELDS,
  VAULT_SORT_ORDERS,
  VAULT_PAGE_SECTIONS,
  VAULT_RPC,
  VAULT_RPC_COUNT,
} from "../../packages/platform/vault/index.ts";
import type {
  VaultFolder,
  VaultTag,
  SmartCollection,
  SmartCollectionFilter,
  DocumentRelationship,
  DocumentMetadata,
  DocumentSummary,
  AccessIndicator,
  ClassIndicator,
} from "../../packages/platform/vault/index.ts";

Deno.test("S2.2 Vault — Folders", async (t) => {
  await t.step("depth limit is 5", () => {
    assertEquals(VAULT_FOLDER_DEPTH_LIMIT, 5);
  });

  await t.step("VaultFolder interface has required fields", () => {
    const folder: VaultFolder = {
      id: "f1",
      workspaceId: "w1",
      parentId: null,
      name: "Root",
      depth: 0,
      documentCount: 0,
      createdBy: "u1",
    };
    assertExists(folder.id);
    assertEquals(folder.parentId, null);
    assertEquals(folder.depth, 0);
  });
});

Deno.test("S2.2 Vault — Tags", async (t) => {
  await t.step("10 tag colors", () => {
    assertEquals(TAG_COLOR_PALETTE.length, 10);
  });

  await t.step("includes standard colors", () => {
    assert(TAG_COLOR_PALETTE.includes("red"));
    assert(TAG_COLOR_PALETTE.includes("blue"));
    assert(TAG_COLOR_PALETTE.includes("gray"));
  });

  await t.step("VaultTag interface works", () => {
    const tag: VaultTag = {
      id: "t1",
      workspaceId: "w1",
      label: "Important",
      color: "red",
    };
    assertEquals(tag.color, "red");
  });
});

Deno.test("S2.2 Vault — Categories", async (t) => {
  await t.step("16 categories matching scanner DocumentType", () => {
    assertEquals(VAULT_CATEGORIES.length, 16);
  });

  await t.step("includes aadhaar, pan, unknown", () => {
    assert(VAULT_CATEGORIES.includes("aadhaar"));
    assert(VAULT_CATEGORIES.includes("pan"));
    assert(VAULT_CATEGORIES.includes("unknown"));
  });

  await t.step("includes all ID types", () => {
    assert(VAULT_CATEGORIES.includes("passport"));
    assert(VAULT_CATEGORIES.includes("voter_id"));
    assert(VAULT_CATEGORIES.includes("driving_license"));
  });
});

Deno.test("S2.2 Vault — Smart Collections", async (t) => {
  await t.step("13 operators", () => {
    assertEquals(SMART_COLLECTION_OPERATORS.length, 13);
  });

  await t.step("includes comparison and set operators", () => {
    assert(SMART_COLLECTION_OPERATORS.includes("eq"));
    assert(SMART_COLLECTION_OPERATORS.includes("contains"));
    assert(SMART_COLLECTION_OPERATORS.includes("in"));
    assert(SMART_COLLECTION_OPERATORS.includes("between"));
    assert(SMART_COLLECTION_OPERATORS.includes("is_null"));
  });

  await t.step("14 filterable fields", () => {
    assertEquals(SMART_COLLECTION_FIELDS.length, 14);
  });

  await t.step("fields include category, tag, folder, state, confidence", () => {
    assert(SMART_COLLECTION_FIELDS.includes("category"));
    assert(SMART_COLLECTION_FIELDS.includes("tag"));
    assert(SMART_COLLECTION_FIELDS.includes("folder"));
    assert(SMART_COLLECTION_FIELDS.includes("state"));
    assert(SMART_COLLECTION_FIELDS.includes("confidence"));
    assert(SMART_COLLECTION_FIELDS.includes("pii_fields"));
  });

  await t.step("SmartCollection interface works", () => {
    const filter: SmartCollectionFilter = {
      field: "category",
      operator: "eq",
      value: "aadhaar",
    };
    const collection: SmartCollection = {
      id: "sc1",
      workspaceId: "w1",
      name: "Aadhaar cards",
      filters: [filter],
      matchAll: true,
      createdBy: "u1",
    };
    assertEquals(collection.filters.length, 1);
    assert(collection.matchAll);
  });
});

Deno.test("S2.2 Vault — Document Relationships", async (t) => {
  await t.step("5 relationship types", () => {
    assertEquals(DOCUMENT_RELATIONSHIP_TYPES.length, 5);
  });

  await t.step("includes duplicate and supersedes", () => {
    assert(DOCUMENT_RELATIONSHIP_TYPES.includes("duplicate"));
    assert(DOCUMENT_RELATIONSHIP_TYPES.includes("supersedes"));
    assert(DOCUMENT_RELATIONSHIP_TYPES.includes("parent_child"));
    assert(DOCUMENT_RELATIONSHIP_TYPES.includes("related"));
    assert(DOCUMENT_RELATIONSHIP_TYPES.includes("references"));
  });

  await t.step("DocumentRelationship interface works", () => {
    const rel: DocumentRelationship = {
      id: "r1",
      sourceDocumentId: "d1",
      targetDocumentId: "d2",
      relationshipType: "duplicate",
      confidence: 0.95,
      createdBy: "u1",
    };
    assertEquals(rel.relationshipType, "duplicate");
    assertEquals(rel.confidence, 0.95);
  });
});

Deno.test("S2.2 Vault — Sources", async (t) => {
  await t.step("7 vault sources", () => {
    assertEquals(VAULT_SOURCES.length, 7);
  });

  await t.step("includes all scanner sources", () => {
    assert(VAULT_SOURCES.includes("scanner_camera"));
    assert(VAULT_SOURCES.includes("scanner_gallery"));
    assert(VAULT_SOURCES.includes("scanner_file"));
    assert(VAULT_SOURCES.includes("scanner_pdf"));
  });

  await t.step("includes non-scanner sources", () => {
    assert(VAULT_SOURCES.includes("connector_import"));
    assert(VAULT_SOURCES.includes("manual_upload"));
    assert(VAULT_SOURCES.includes("migration"));
  });
});

Deno.test("S2.2 Vault — Actions (audit trail)", async (t) => {
  await t.step("18 vault actions", () => {
    assertEquals(VAULT_ACTIONS.length, 18);
  });

  await t.step("includes view/download/preview", () => {
    assert(VAULT_ACTIONS.includes("viewed"));
    assert(VAULT_ACTIONS.includes("downloaded"));
    assert(VAULT_ACTIONS.includes("previewed"));
  });

  await t.step("includes tag/move/categorize", () => {
    assert(VAULT_ACTIONS.includes("tagged"));
    assert(VAULT_ACTIONS.includes("moved"));
    assert(VAULT_ACTIONS.includes("categorized"));
  });

  await t.step("includes share/delete/erase", () => {
    assert(VAULT_ACTIONS.includes("shared"));
    assert(VAULT_ACTIONS.includes("deleted"));
    assert(VAULT_ACTIONS.includes("erased"));
  });
});

Deno.test("S2.2 Vault — Access & Class Indicators", async (t) => {
  await t.step("3 data class labels", () => {
    assertEquals(Object.keys(DATA_CLASS_LABELS).length, 3);
    assertEquals(DATA_CLASS_LABELS[1], "E2EE");
    assertEquals(DATA_CLASS_LABELS[2], "Encrypted");
    assertEquals(DATA_CLASS_LABELS[3], "Standard");
  });

  await t.step("3 access levels", () => {
    assertEquals(ACCESS_LEVELS.length, 3);
    assert(ACCESS_LEVELS.includes("owner"));
    assert(ACCESS_LEVELS.includes("workspace_member"));
    assert(ACCESS_LEVELS.includes("shared_recipient"));
  });

  await t.step("AccessIndicator has canRead/canWrite/canShare/canDelete", () => {
    const indicator: AccessIndicator = {
      canRead: true,
      canWrite: true,
      canShare: false,
      canDelete: false,
      accessLevel: "workspace_member",
      sharedWith: 3,
      activeShares: 1,
    };
    assert(indicator.canRead);
    assertEquals(indicator.accessLevel, "workspace_member");
  });

  await t.step("ClassIndicator has dataClass and legalHold", () => {
    const ci: ClassIndicator = {
      dataClass: 1,
      label: "E2EE",
      legalHold: false,
      retentionState: "active",
      consentStatus: "granted",
    };
    assertEquals(ci.dataClass, 1);
    assertEquals(ci.label, "E2EE");
  });
});

Deno.test("S2.2 Vault — DocumentSummary", async (t) => {
  await t.step("DocumentSummary carries access and class indicators", () => {
    const summary: DocumentSummary = {
      id: "doc1",
      workspaceId: "w1",
      state: "vaulted",
      category: "aadhaar",
      classification: "aadhaar",
      confidence: 0.95,
      currentVersion: 2,
      legalHold: false,
      dataClass: 1,
      folderId: "f1",
      tags: [{ id: "t1", workspaceId: "w1", label: "Important", color: "red" }],
      source: "scanner_camera",
      originalFilename: "scan_001.jpg",
      createdAt: "2026-07-13T00:00:00Z",
      updatedAt: "2026-07-13T00:00:00Z",
      accessIndicator: {
        canRead: true, canWrite: true, canShare: true, canDelete: true,
        accessLevel: "owner", sharedWith: 0, activeShares: 0,
      },
      classIndicator: {
        dataClass: 1, label: "E2EE", legalHold: false,
      },
      duplicateCount: 1,
      relationshipCount: 2,
      shareCount: 0,
      versionCount: 2,
    };
    assertExists(summary.accessIndicator);
    assertExists(summary.classIndicator);
    assertEquals(summary.tags.length, 1);
    assertEquals(summary.duplicateCount, 1);
  });
});

Deno.test("S2.2 Vault — View Preferences", async (t) => {
  await t.step("3 view modes", () => {
    assertEquals(VAULT_VIEW_MODES.length, 3);
    assert(VAULT_VIEW_MODES.includes("list"));
    assert(VAULT_VIEW_MODES.includes("grid"));
    assert(VAULT_VIEW_MODES.includes("detail"));
  });

  await t.step("7 sort fields", () => {
    assertEquals(VAULT_SORT_FIELDS.length, 7);
    assert(VAULT_SORT_FIELDS.includes("created_at"));
    assert(VAULT_SORT_FIELDS.includes("updated_at"));
    assert(VAULT_SORT_FIELDS.includes("confidence"));
  });

  await t.step("asc and desc sort orders", () => {
    assertEquals(VAULT_SORT_ORDERS.length, 2);
  });
});

Deno.test("S2.2 Vault — Page Sections", async (t) => {
  await t.step("8 vault page sections", () => {
    assertEquals(VAULT_PAGE_SECTIONS.length, 8);
  });

  await t.step("includes overview, versions, shares, consent, retention, history", () => {
    assert(VAULT_PAGE_SECTIONS.includes("overview"));
    assert(VAULT_PAGE_SECTIONS.includes("versions"));
    assert(VAULT_PAGE_SECTIONS.includes("shares"));
    assert(VAULT_PAGE_SECTIONS.includes("consent"));
    assert(VAULT_PAGE_SECTIONS.includes("retention"));
    assert(VAULT_PAGE_SECTIONS.includes("history"));
    assert(VAULT_PAGE_SECTIONS.includes("relationships"));
  });
});

Deno.test("S2.2 Vault — RPC Endpoints", async (t) => {
  await t.step("18 RPC endpoints", () => {
    assertEquals(VAULT_RPC_COUNT, 18);
  });

  await t.step("folder CRUD", () => {
    assertExists(VAULT_RPC.createFolder);
    assertExists(VAULT_RPC.moveFolder);
    assertExists(VAULT_RPC.renameFolder);
    assertExists(VAULT_RPC.deleteFolder);
  });

  await t.step("tag operations", () => {
    assertExists(VAULT_RPC.createTag);
    assertExists(VAULT_RPC.assignTag);
    assertExists(VAULT_RPC.removeTag);
    assertExists(VAULT_RPC.deleteTag);
  });

  await t.step("move and categorize", () => {
    assertExists(VAULT_RPC.moveToFolder);
    assertExists(VAULT_RPC.categorize);
  });

  await t.step("smart collection operations", () => {
    assertExists(VAULT_RPC.createCollection);
    assertExists(VAULT_RPC.updateCollection);
    assertExists(VAULT_RPC.deleteCollection);
  });

  await t.step("relationship operations", () => {
    assertExists(VAULT_RPC.createRelationship);
    assertExists(VAULT_RPC.removeRelationship);
  });

  await t.step("metadata update", () => {
    assertExists(VAULT_RPC.updateMetadata);
  });

  await t.step("view actions (audit events)", () => {
    assertExists(VAULT_RPC.recordView);
    assertExists(VAULT_RPC.recordDownload);
  });
});

Deno.test("S2.2 Vault — DocumentMetadata", async (t) => {
  await t.step("DocumentMetadata captures OCR and scanner provenance", () => {
    const meta: DocumentMetadata = {
      documentId: "d1",
      source: "scanner_camera",
      originalFilename: "photo_001.jpg",
      mimeType: "image/jpeg",
      ocrText: "GOVERNMENT OF INDIA\nAadhaar Number: 1234 5678 9012",
      ocrLanguage: "en",
      piiFields: ["aadhaar_number", "name", "photo"],
      scannerSessionId: "ss1",
      pageCount: 1,
      thumbnailPath: "thumbs/d1.jpg",
    };
    assertExists(meta.ocrText);
    assertEquals(meta.piiFields!.length, 3);
    assertEquals(meta.source, "scanner_camera");
  });
});
