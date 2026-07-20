# PrivacyKavach Data Architecture
# 2031 Vision — PostgreSQL Schema Strategy

Date: 2026-07-08

---

## Design Principles

1. Every table is tenant-scoped with tenant_id as a primary partition.
2. Compliance events are append-only. Never delete compliance history.
3. Evidence and audit are immutable once written.
4. RLS enforces tenant isolation at the database layer.
5. Soft deletes for business data. Hard deletes only for DPDP erasure requests.
6. All status fields use explicit enums, not raw strings.
7. Every table has created_at + updated_at triggers.

---

## Schema Map by Context

### Identity Context (existing — preserve and extend)

```sql
-- EXISTING (keep as-is)
tenants (id, business_name, gstin, industry, onboarding_type, ...)
profiles (id, tenant_id, role, email_hash, phone_hash, ...)
ca_partnerships (id, ca_profile_id, client_tenant_id, ...)
departments (id, tenant_id, name, invite_code, ...)
authenticator_sessions (id, tenant_id, profile_id, ...)

-- ADD (Phase 1)
tenant_settings (
  id, tenant_id,
  portal_logo_url, portal_display_name, portal_contact_email,
  webhook_url, webhook_secret, webhook_events text[],
  created_at, updated_at
)
-- Purpose: Branded public portal config and webhook registration

sla_rules (
  id, tenant_id, request_type, due_days, escalation_days,
  escalation_contact_id, created_at
)
-- Purpose: SLA timer config per tenant per request type. Defaults: 7-day rights, 30-day grievance.
```

---

### Discovery Context (extend existing pii_inventory)

```sql
-- EXISTING (keep, extend)
pii_inventory (
  id, tenant_id, uploaded_by, document_type, file_source,
  file_hash_sha256, s3_key, encryption_iv, ai_confidence,
  consent_status, is_vaulted, is_local_deleted, retention_until,
  deleted_at, ...
)

-- ADD status field to pii_inventory
ALTER TABLE pii_inventory ADD COLUMN IF NOT EXISTS
  scan_status text CHECK (scan_status IN (
    'pending_review',    -- Low confidence, needs human review
    'classified',        -- Auto-classified with high confidence
    'vaulted',           -- Encrypted and stored
    'rejected',          -- Not PII / user chose not to vault
    'erased'             -- DPDP erasure completed
  )) DEFAULT 'classified';

-- NEW: Scan jobs (for connector-based and batch discovery)
scan_jobs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  connector_type text,        -- 'manual' | 'upload' | 's3' | 'gdrive' | 'onedrive'
  connector_config JSONB,     -- Source-specific config (sanitized, no creds)
  status text DEFAULT 'queued', -- 'queued' | 'running' | 'completed' | 'failed'
  total_files int DEFAULT 0,
  processed_files int DEFAULT 0,
  findings_count int DEFAULT 0,
  started_at timestamptz,
  completed_at timestamptz,
  error_message text,
  created_at timestamptz DEFAULT now()
)

-- NEW: Review queue for low-confidence findings
review_queue (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  pii_inventory_id UUID REFERENCES pii_inventory(id),
  assigned_to UUID REFERENCES profiles(id),
  status text DEFAULT 'pending', -- 'pending' | 'approved' | 'rejected'
  reviewer_note text,
  reviewed_at timestamptz,
  created_at timestamptz DEFAULT now()
)
```

---

### Consent Context (extend existing)

```sql
-- EXISTING (keep)
consent_artifacts (id, tenant_id, data_principal_phone, purpose_code, artifact_json, ...)
consent_logs (id, tenant_id, previous_log_hash, log_hash_sha256, action, ...)

-- NEW: Purpose catalog
purpose_catalog (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID,                    -- NULL = platform-wide template
  code text NOT NULL,
  display_name_en text,
  display_name_hi text,
  display_name_kn text,
  display_name_ta text,
  display_name_te text,
  description text,
  retention_days int,
  is_sensitive boolean DEFAULT false,
  version int DEFAULT 1,
  created_at timestamptz DEFAULT now()
)

-- NEW: Consent templates
consent_templates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID,                    -- NULL = platform-wide
  purpose_code text NOT NULL,
  channel text NOT NULL,             -- 'whatsapp' | 'web' | 'sdk' | 'mobile'
  language_code text NOT NULL DEFAULT 'en',
  consent_text text NOT NULL,
  version int DEFAULT 1,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
)
```

---

### Rights and Grievance Context (redesign from partial)

```sql
-- KEEP: grievance_tickets (existing, add missing fields)
ALTER TABLE grievance_tickets
  ADD COLUMN IF NOT EXISTS due_at timestamptz,
  ADD COLUMN IF NOT EXISTS escalated_at timestamptz,
  ADD COLUMN IF NOT EXISTS verification_token text,
  ADD COLUMN IF NOT EXISTS verified_at timestamptz;

-- NEW: Rights requests (separate from grievances)
rights_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  request_type text NOT NULL CHECK (request_type IN (
    'access', 'correction', 'erasure', 'nomination', 'consent_withdrawal'
  )),

  -- Principal identity
  principal_email text NOT NULL,
  principal_phone text,
  principal_name text,

  -- Verification
  verification_token text,
  verified_at timestamptz,
  verification_method text,      -- 'otp_email' | 'otp_sms' | 'biometric'

  -- Workflow state
  status text DEFAULT 'pending' CHECK (status IN (
    'pending',          -- Created, not yet verified
    'verified',         -- Identity confirmed
    'in_progress',      -- Operator working on it
    'fulfilled',        -- Completed successfully
    'rejected',         -- Rejected with reason
    'overdue',          -- SLA exceeded
    'escalated',        -- Escalated to higher authority
    'withdrawn'         -- Principal withdrew the request
  )),

  -- Content
  description text,
  correction_details JSONB,   -- For correction requests
  nominee_name text,          -- For nomination requests
  nominee_email text,

  -- Processing
  assigned_to UUID REFERENCES profiles(id),
  resolution text,
  resolved_at timestamptz,

  -- SLA
  due_at timestamptz,
  escalated_at timestamptz,

  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
)

-- NEW: Verification sessions for rights requests
verification_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  rights_request_id UUID REFERENCES rights_requests(id),
  grievance_id UUID REFERENCES grievance_tickets(id),
  email text NOT NULL,
  otp_hash text NOT NULL,           -- SHA-256(otp + salt)
  expires_at timestamptz NOT NULL,  -- 10 minutes
  attempt_count int DEFAULT 0,
  verified boolean DEFAULT false,
  verified_at timestamptz,
  created_at timestamptz DEFAULT now()
)
```

---

### Evidence and Obligations Context (all new)

```sql
-- NEW: DPDP Obligation catalog
dpdp_obligations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code text NOT NULL UNIQUE,    -- e.g., 'DPDP-S6-CONSENT'
  section text,                 -- e.g., 'Section 6'
  title text NOT NULL,
  description text,
  severity text DEFAULT 'high', -- 'critical' | 'high' | 'medium' | 'low'
  applies_to text[],            -- industries or ALL
  version int DEFAULT 1,
  effective_date date,
  created_at timestamptz DEFAULT now()
)

-- NEW: Controls mapped to obligations
compliance_controls (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  obligation_id UUID NOT NULL REFERENCES dpdp_obligations(id),
  code text NOT NULL,
  title text NOT NULL,
  description text,
  evidence_types text[],   -- what evidence satisfies this control
  automation_available boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
)

-- NEW: Evidence items per tenant
evidence_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  control_id UUID REFERENCES compliance_controls(id),
  obligation_id UUID REFERENCES dpdp_obligations(id),

  -- Evidence source
  evidence_type text NOT NULL,  -- 'consent_artifact' | 'audit_log' | 'rights_fulfillment' | 'policy' | 'training' | 'manual'
  source_id UUID,               -- ID of the source record (consent artifact, rights request, etc.)
  source_table text,            -- Which table the source lives in

  -- State
  status text DEFAULT 'current' CHECK (status IN (
    'current',   -- Valid and up to date
    'stale',     -- Exists but needs review
    'missing',   -- Required but not present
    'failed'     -- Evidence failed validation
  )),

  -- Content
  description text,
  artifact_url text,      -- Signed URL to evidence document if applicable
  artifact_hash text,     -- SHA-256 for tamper detection

  -- Lifecycle
  valid_from timestamptz DEFAULT now(),
  valid_until timestamptz,   -- NULL = no expiry
  collected_at timestamptz DEFAULT now(),
  reviewed_at timestamptz,
  reviewed_by UUID REFERENCES profiles(id),

  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
)

-- NEW: Evidence bundles for audit output
evidence_bundles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  bundle_name text,
  scope text,                -- 'full' | 'obligation' | 'period'
  period_start date,
  period_end date,
  evidence_ids UUID[],       -- Array of evidence_items.id included
  missing_evidence JSONB,    -- List of missing controls and obligations
  generated_by UUID REFERENCES profiles(id),
  bundle_hash text,          -- SHA-256 of full bundle content
  created_at timestamptz DEFAULT now()
)
```

---

### Compliance Timeline Context (all new)

```sql
-- NEW: Compliance event stream (append-only)
compliance_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL,
  event_type text NOT NULL,
  actor_id UUID,
  actor_role text,
  subject_type text,
  subject_id UUID,
  payload JSONB DEFAULT '{}',
  ip_address inet,
  device_id text,
  immutable boolean DEFAULT true,
  occurred_at timestamptz DEFAULT now()
) PARTITION BY LIST (tenant_id);
-- Note: Partition by tenant_id for query performance and archival

-- RLS: Only tenant's own events. No deletes.
ALTER TABLE compliance_events ENABLE ROW LEVEL SECURITY;
CREATE POLICY "compliance_events_tenant" ON compliance_events
  FOR SELECT USING (tenant_id IN (SELECT tenant_id FROM profiles WHERE id = auth.uid()));
-- Block all writes from client side. Only Edge Functions can write via service role.

-- NEW: Compliance snapshots for dashboard performance
compliance_snapshots (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) UNIQUE,
  score int DEFAULT 0,
  score_breakdown JSONB DEFAULT '{}',
  total_obligations int DEFAULT 0,
  obligations_with_evidence int DEFAULT 0,
  critical_violations int DEFAULT 0,
  pending_rights int DEFAULT 0,
  overdue_rights int DEFAULT 0,
  active_consents int DEFAULT 0,
  expired_consents int DEFAULT 0,
  last_computed_at timestamptz DEFAULT now()
)
-- Updated by materialized view or scheduled job, not real-time
```

---

### Vendor Context (all new)

```sql
-- NEW: Vendor registry
vendors (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  name text NOT NULL,
  category text,           -- 'cloud_storage' | 'analytics' | 'crm' | 'whatsapp' | etc.
  website text,
  data_residency text[],   -- ['IN', 'SG'] etc.
  dpa_status text DEFAULT 'missing' CHECK (dpa_status IN (
    'missing', 'pending', 'signed', 'expired'
  )),
  dpa_expiry date,
  risk_tier text DEFAULT 'medium' CHECK (risk_tier IN (
    'critical', 'high', 'medium', 'low'
  )),
  security_certs text[],   -- ['ISO27001', 'SOC2'] etc.
  last_reviewed_at timestamptz,
  next_review_at timestamptz,
  notes text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
)

-- NEW: Processing activities linking vendors and data
processing_activities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  vendor_id UUID REFERENCES vendors(id),
  name text NOT NULL,
  purpose text,
  data_categories text[],
  legal_basis text,
  retention_period_days int,
  is_cross_border boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
)
```

---

### Knowledge Graph Context (Phase 2-3)

```sql
-- NEW: Graph nodes and edges (Postgres projection, not graph DB)
knowledge_nodes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL,
  node_type text NOT NULL,    -- 'organization' | 'department' | 'asset' | 'vendor' | 'obligation' | 'control' | 'risk'
  ref_id UUID,                -- Foreign key to the actual entity table
  ref_table text,             -- Which table
  label text,
  properties JSONB DEFAULT '{}',
  confidence float DEFAULT 1.0,
  valid_from timestamptz DEFAULT now(),
  valid_until timestamptz,
  created_at timestamptz DEFAULT now()
)

knowledge_edges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL,
  from_node_id UUID NOT NULL REFERENCES knowledge_nodes(id),
  to_node_id UUID NOT NULL REFERENCES knowledge_nodes(id),
  relationship text NOT NULL,  -- 'USES' | 'STORES' | 'PROCESSES' | 'REQUIRES' | 'EVIDENCED_BY'
  properties JSONB DEFAULT '{}',
  confidence float DEFAULT 1.0,
  created_at timestamptz DEFAULT now()
)
-- Index: GIN on properties for flexible filtering
-- Index: (tenant_id, from_node_id), (tenant_id, to_node_id) for traversal
```

---

## Index Strategy

```sql
-- Frequently queried
CREATE INDEX idx_pii_inventory_tenant_status ON pii_inventory(tenant_id, consent_status);
CREATE INDEX idx_pii_inventory_tenant_scan ON pii_inventory(tenant_id, scan_status);
CREATE INDEX idx_rights_requests_tenant_status ON rights_requests(tenant_id, status);
CREATE INDEX idx_rights_requests_due ON rights_requests(due_at) WHERE status NOT IN ('fulfilled', 'rejected', 'withdrawn');
CREATE INDEX idx_compliance_events_tenant_type ON compliance_events(tenant_id, event_type, occurred_at DESC);
CREATE INDEX idx_evidence_items_tenant_control ON evidence_items(tenant_id, control_id, status);
CREATE INDEX idx_vendors_tenant ON vendors(tenant_id);
```

---

## Migration Strategy

1. All new tables are additive. No existing tables are dropped.
2. ALTER TABLE statements use IF NOT EXISTS to be idempotent.
3. Every migration has a rollback comment.
4. Schema changes are reviewed against all edge functions before deployment.
5. RLS policies are tested in the Audit-Test suite before every release.
