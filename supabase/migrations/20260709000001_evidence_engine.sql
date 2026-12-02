-- ================================================================================
-- KAVACH DATABASE SCHEMA - MIGRATION 010
-- Evidence Engine Schema
-- ================================================================================
-- Description: Creates the core Evidence Engine framework for tracking DPDP
-- compliance across obligations, controls, and events.

-- 1. DPDP Obligation catalog
CREATE TABLE dpdp_obligations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL UNIQUE,    -- e.g., 'DPDP-S6-CONSENT'
  section TEXT,                 -- e.g., 'Section 6'
  title TEXT NOT NULL,
  description TEXT,
  severity TEXT DEFAULT 'high' CHECK (severity IN ('critical', 'high', 'medium', 'low')),
  applies_to TEXT[],            -- industries or ALL
  version INT DEFAULT 1,
  effective_date DATE,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 2. Controls mapped to obligations
CREATE TABLE compliance_controls (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  obligation_id UUID NOT NULL REFERENCES dpdp_obligations(id),
  code TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  evidence_types TEXT[],   -- what evidence satisfies this control
  automation_available BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 3. Evidence items per tenant
CREATE TABLE evidence_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  control_id UUID REFERENCES compliance_controls(id),
  obligation_id UUID REFERENCES dpdp_obligations(id),

  -- Evidence source
  evidence_type TEXT NOT NULL,  -- 'consent_artifact' | 'audit_log' | 'rights_fulfillment' | 'policy' | 'training' | 'manual'
  source_id UUID,               -- ID of the source record (consent artifact, rights request, etc.)
  source_table TEXT,            -- Which table the source lives in

  -- State
  status TEXT DEFAULT 'current' CHECK (status IN (
    'current',   -- Valid and up to date
    'stale',     -- Exists but needs review
    'missing',   -- Required but not present
    'failed'     -- Evidence failed validation
  )),

  -- Content
  description TEXT,
  artifact_url TEXT,      -- Signed URL to evidence document if applicable
  artifact_hash TEXT,     -- SHA-256 for tamper detection

  -- Lifecycle
  valid_from TIMESTAMPTZ DEFAULT now(),
  valid_until TIMESTAMPTZ,   -- NULL = no expiry
  collected_at TIMESTAMPTZ DEFAULT now(),
  reviewed_at TIMESTAMPTZ,
  reviewed_by UUID REFERENCES profiles(id),

  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- 4. Evidence bundles for audit output
CREATE TABLE evidence_bundles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  bundle_name TEXT,
  scope TEXT,                -- 'full' | 'obligation' | 'period'
  period_start DATE,
  period_end DATE,
  evidence_ids UUID[],       -- Array of evidence_items.id included
  missing_evidence JSONB,    -- List of missing controls and obligations
  generated_by UUID REFERENCES profiles(id),
  bundle_hash TEXT,          -- SHA-256 of full bundle content
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 5. Compliance event stream (append-only)
--
-- Sprint 8 fix: this originally tried to CREATE TABLE ... PARTITION BY
-- LIST (tenant_id) with a bare `id UUID PRIMARY KEY` -- Postgres hard-
-- rejects that outright ("unique constraint on partitioned table must
-- include all partitioning columns"), so this migration has always
-- failed at that exact statement on any environment that stops on the
-- first error (verified by replaying every migration from scratch
-- against a clean local Postgres instance). The file's own next
-- statements (a DROP TABLE + a second, plain, non-partitioned CREATE
-- TABLE) were an in-file workaround for this, but were unreachable
-- because the script aborts before getting there under ON_ERROR_STOP.
-- Collapsed to just the working plain-table definition.
CREATE TABLE compliance_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  event_type TEXT NOT NULL,
  actor_id UUID,
  actor_role TEXT,
  subject_type TEXT,
  subject_id UUID,
  payload JSONB DEFAULT '{}',
  ip_address INET,
  device_id TEXT,
  immutable BOOLEAN DEFAULT true,
  occurred_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_compliance_events_tenant_type ON compliance_events(tenant_id, event_type, occurred_at DESC);
CREATE INDEX idx_evidence_items_tenant_control ON evidence_items(tenant_id, control_id, status);

-- Enable RLS
ALTER TABLE dpdp_obligations ENABLE ROW LEVEL SECURITY;
ALTER TABLE compliance_controls ENABLE ROW LEVEL SECURITY;
ALTER TABLE evidence_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE evidence_bundles ENABLE ROW LEVEL SECURITY;
ALTER TABLE compliance_events ENABLE ROW LEVEL SECURITY;

-- Read-only policies for reference data
CREATE POLICY "obligations_read_all" ON dpdp_obligations FOR SELECT USING (true);
CREATE POLICY "controls_read_all" ON compliance_controls FOR SELECT USING (true);

-- Tenant isolation policies
CREATE POLICY "evidence_items_tenant" ON evidence_items FOR SELECT USING (tenant_id IN (SELECT tenant_id FROM profiles WHERE id = auth.uid()));
CREATE POLICY "evidence_bundles_tenant" ON evidence_bundles FOR SELECT USING (tenant_id IN (SELECT tenant_id FROM profiles WHERE id = auth.uid()));
CREATE POLICY "compliance_events_tenant" ON compliance_events FOR SELECT USING (tenant_id IN (SELECT tenant_id FROM profiles WHERE id = auth.uid()));

-- ================================================================================
-- POSTGRESQL TRIGGERS FOR EVIDENCE ENGINE
-- ================================================================================

-- Trigger Function: Log Consent Activity
--
-- Sprint 8 fix: this referenced NEW.purpose_code and NEW.channel, neither
-- of which is a column on consent_logs (see 001_initial_schema.sql) --
-- every single INSERT into consent_logs has always raised an error here
-- (AFTER trigger, so the whole statement/transaction fails) on any
-- environment where this migration ran, confirmed by testing a real
-- insert against a clean local Postgres replay of the full migration
-- chain. Callers (trigger-consent-bot/index.ts) never check this
-- insert's error, so the failure was silently swallowed -- the caller
-- reports success and the WhatsApp message sends, but the consent audit
-- log row is never actually written. purpose_code has no equivalent
-- column on consent_logs (dropped); channel is consent_method.
CREATE OR REPLACE FUNCTION trg_log_consent_compliance_event()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO compliance_events (
    tenant_id, event_type, subject_type, subject_id, payload
  ) VALUES (
    NEW.tenant_id,
    'CONSENT_' || UPPER(NEW.action),
    'consent_logs',
    NEW.id,
    jsonb_build_object(
      'data_principal_phone_hash', NEW.data_principal_phone_hash,
      'consent_method', NEW.consent_method,
      'log_hash_sha256', NEW.log_hash_sha256
    )
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_consent_log_inserted
AFTER INSERT ON consent_logs
FOR EACH ROW EXECUTE FUNCTION trg_log_consent_compliance_event();

-- Trigger Function: Log Rights Activity
--
-- Sprint 9 fix: referenced NEW.request_type, but the real rights_requests
-- column (created earlier by 20260708204500_rights_workflow.sql) is
-- right_type -- this file's own CREATE TABLE IF NOT EXISTS below (with
-- its own, wrong "request_type" column) never actually ran, since the
-- real table already existed by the time this migration got here, so
-- that mismatch was never caught at CREATE TABLE time. Every INSERT/
-- status-UPDATE on rights_requests has always violated this trigger and
-- aborted the write. Found for real: building Sprint 9's tenant-
-- isolation fuzz test seed data hit this on the first rights_requests
-- insert against a clean local replay.
CREATE OR REPLACE FUNCTION trg_log_rights_compliance_event()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    INSERT INTO compliance_events (tenant_id, event_type, subject_type, subject_id, payload)
    VALUES (NEW.tenant_id, 'RIGHTS_REQUEST_CREATED', 'rights_requests', NEW.id, jsonb_build_object('right_type', NEW.right_type, 'status', NEW.status));
  ELSIF TG_OP = 'UPDATE' AND OLD.status IS DISTINCT FROM NEW.status THEN
    INSERT INTO compliance_events (tenant_id, event_type, subject_type, subject_id, payload)
    VALUES (NEW.tenant_id, 'RIGHTS_REQUEST_STATUS_CHANGED', 'rights_requests', NEW.id, jsonb_build_object('right_type', NEW.right_type, 'old_status', OLD.status, 'new_status', NEW.status));
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_rights_request_changed
AFTER INSERT OR UPDATE ON rights_requests
FOR EACH ROW EXECUTE FUNCTION trg_log_rights_compliance_event();

-- Dead code, kept for history rather than deleted: this CREATE TABLE IF
-- NOT EXISTS never actually runs (the real rights_requests table, with
-- a right_type column not request_type, already exists by this point
-- from 20260708204500_rights_workflow.sql) -- this is exactly why the
-- trigger above referenced the wrong column name for so long without
-- being caught at migration-apply time.
CREATE TABLE IF NOT EXISTS rights_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  request_type TEXT NOT NULL,
  status TEXT DEFAULT 'pending',
  principal_email TEXT,
  principal_phone TEXT,
  due_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);
