-- =============================================================================
-- S2.1 — Scanner + On-Device Pipeline
-- The user-facing scan feature surface atop §A3 Unified Ingestion.
-- Extends ingestion_sessions/items with scanner-specific columns and adds
-- device-tier budgets, scan statistics, and scanner events.
-- =============================================================================

-- ─── Device Tier Budgets ─────────────────────────────────────────────────────
-- Performance budgets per device tier (D8); the on-device pipeline throttles
-- OCR concurrency, batch size, and model selection based on these.

CREATE TABLE IF NOT EXISTS platform.device_tier_budgets (
  tier             TEXT PRIMARY KEY CHECK (tier IN ('low','mid','high')),
  max_scan_time_ms INTEGER NOT NULL,
  max_memory_mb    INTEGER NOT NULL,
  max_batch_size   INTEGER NOT NULL,
  ocr_concurrency  INTEGER NOT NULL,
  model_size       TEXT NOT NULL CHECK (model_size IN ('tiny','small','full')),
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now()
);

INSERT INTO platform.device_tier_budgets (tier, max_scan_time_ms, max_memory_mb, max_batch_size, ocr_concurrency, model_size) VALUES
  ('low',  5000, 128,  3, 1, 'tiny'),
  ('mid',  3000, 256, 10, 2, 'small'),
  ('high', 1500, 512, 25, 4, 'full')
ON CONFLICT (tier) DO NOTHING;

-- ─── Scanner Sessions ────────────────────────────────────────────────────────
-- Extends ingestion_sessions with scanner-specific metadata.

CREATE TABLE IF NOT EXISTS platform.scanner_sessions (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ingestion_session_id UUID NOT NULL REFERENCES platform.ingestion_sessions(id),
  workspace_id   UUID NOT NULL REFERENCES public.workspaces(id),
  user_id        UUID NOT NULL REFERENCES auth.users(id),
  source         TEXT NOT NULL CHECK (source IN ('camera','gallery','file','pdf')),
  device_tier    TEXT NOT NULL REFERENCES platform.device_tier_budgets(tier),
  status         TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active','processing','awaiting_decision','completed','cancelled')),
  item_count     INTEGER NOT NULL DEFAULT 0,
  pipeline_ms    INTEGER,
  started_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
  completed_at   TIMESTAMPTZ,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE platform.scanner_sessions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own_sessions" ON platform.scanner_sessions
  FOR ALL USING (user_id = auth.uid());

-- ─── Scanner Items (per-document pipeline result) ────────────────────────────

CREATE TABLE IF NOT EXISTS platform.scanner_items (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id          UUID NOT NULL REFERENCES platform.scanner_sessions(id),
  ingestion_item_id   UUID REFERENCES platform.ingestion_items(id),
  workspace_id        UUID NOT NULL REFERENCES public.workspaces(id),
  user_id             UUID NOT NULL REFERENCES auth.users(id),
  source              TEXT NOT NULL CHECK (source IN ('camera','gallery','file','pdf')),
  document_type       TEXT NOT NULL DEFAULT 'unknown',
  confidence          NUMERIC(5,4) NOT NULL DEFAULT 0,
  confidence_level    TEXT NOT NULL DEFAULT 'uncertain' CHECK (confidence_level IN ('high','medium','low','uncertain')),
  pii_fields          TEXT[] NOT NULL DEFAULT '{}',
  recommendation      TEXT NOT NULL DEFAULT 'ignore' CHECK (recommendation IN ('protect','review','ignore')),
  decision            TEXT CHECK (decision IN ('protect','delete','ignore','move','encrypt','archive')),
  language_detected   TEXT,
  ocr_text_preview    TEXT,
  dedup_match         UUID,
  person_match        TEXT,
  preprocess_ops      TEXT[] NOT NULL DEFAULT '{}',
  pipeline_ms         INTEGER NOT NULL DEFAULT 0,
  decided_by          UUID REFERENCES auth.users(id),
  decided_at          TIMESTAMPTZ,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE platform.scanner_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own_items" ON platform.scanner_items
  FOR ALL USING (user_id = auth.uid());

-- ─── Confidence Calibration ─────────────────────────────────────────────────
-- Per-workspace confidence thresholds, adjustable by the user/admin.

CREATE TABLE IF NOT EXISTS platform.confidence_calibration (
  workspace_id  UUID PRIMARY KEY REFERENCES public.workspaces(id),
  high          NUMERIC(5,4) NOT NULL DEFAULT 0.90,
  medium        NUMERIC(5,4) NOT NULL DEFAULT 0.70,
  low           NUMERIC(5,4) NOT NULL DEFAULT 0.50,
  reject        NUMERIC(5,4) NOT NULL DEFAULT 0.30,
  updated_by    UUID REFERENCES auth.users(id),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE platform.confidence_calibration ENABLE ROW LEVEL SECURITY;
CREATE POLICY "workspace_calibration" ON platform.confidence_calibration
  FOR ALL USING (
    workspace_id IN (
      SELECT workspace_id FROM public.memberships WHERE user_id = auth.uid()
    )
  );

-- ─── Scan Statistics (per-workspace aggregate) ──────────────────────────────

CREATE TABLE IF NOT EXISTS platform.scan_statistics (
  workspace_id        UUID NOT NULL REFERENCES public.workspaces(id),
  period              TEXT NOT NULL CHECK (period IN ('day','week','month','all_time')),
  scans_total         INTEGER NOT NULL DEFAULT 0,
  items_total         INTEGER NOT NULL DEFAULT 0,
  items_protected     INTEGER NOT NULL DEFAULT 0,
  items_deleted       INTEGER NOT NULL DEFAULT 0,
  items_ignored       INTEGER NOT NULL DEFAULT 0,
  avg_confidence      NUMERIC(5,4) NOT NULL DEFAULT 0,
  avg_pipeline_ms     INTEGER NOT NULL DEFAULT 0,
  top_document_type   TEXT,
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (workspace_id, period)
);

ALTER TABLE platform.scan_statistics ENABLE ROW LEVEL SECURITY;
CREATE POLICY "workspace_stats" ON platform.scan_statistics
  FOR SELECT USING (
    workspace_id IN (
      SELECT workspace_id FROM public.memberships WHERE user_id = auth.uid()
    )
  );

-- ─── Events ──────────────────────────────────────────────────────────────────

INSERT INTO platform.event_types (type, version, lane, description) VALUES
  ('scanner.session_started',    1, 'domain',    'Scan session started (D15: source + device_tier only)'),
  ('scanner.session_completed',  1, 'domain',    'Scan session completed'),
  ('scanner.item_classified',    1, 'domain',    'Item classified by on-device pipeline'),
  ('scanner.item_decided',       1, 'audit',     'User made a decision on a scanned item'),
  ('scanner.batch_decided',      1, 'audit',     'User decided a batch of scanned items'),
  ('scanner.dedup_matched',      1, 'analytics', 'Duplicate detected during scan'),
  ('scanner.confidence_calibrated', 1, 'audit',  'Confidence thresholds recalibrated'),
  ('scanner.pipeline_budget_exceeded', 1, 'analytics', 'On-device pipeline exceeded tier budget')
ON CONFLICT (type) DO NOTHING;

-- ─── Preference Keys ────────────────────────────────────────────────────────

INSERT INTO public.preference_definitions (key, description, value_type, default_value, category, lockable)
VALUES
  ('scanner_auto_deskew',   'Automatically deskew scanned images',          'boolean', 'true',     'advanced', false),
  ('scanner_default_source','Default scanner source (camera/gallery/file)', 'text',    '"camera"', 'advanced', false),
  ('scanner_batch_mode',    'Enable batch scanning mode',                   'boolean', 'false',    'advanced', false)
ON CONFLICT (key) DO NOTHING;
