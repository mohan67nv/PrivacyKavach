-- ================================================================================
-- KAVACH DATABASE SCHEMA - MIGRATION 009
-- Create Erasure Requests Table (Right to Deletion Workflow)
-- ================================================================================

CREATE TABLE erasure_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  
  -- Requester (Data Principal)
  requester_phone TEXT NOT NULL,  -- Who asked for deletion (+91XXXXXXXXXX)
  requester_name TEXT,
  request_channel TEXT NOT NULL CHECK (request_channel IN (
    'whatsapp_bot', 'kavach_app', 'web_portal', 'email', 'verbal'
  )),
  
  -- Target (Data Fiduciary)
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  data_fiduciary_id UUID NOT NULL REFERENCES profiles(id),  -- CA/Owner
  
  -- What to delete
  document_ids UUID[],       -- Specific documents (if known)
  delete_all BOOLEAN DEFAULT false,  -- Delete ALL data for this phone
  
  -- Workflow status
  status TEXT DEFAULT 'pending' CHECK (status IN (
    'pending',        -- Waiting for CA approval
    'approved',       -- CA approved, deletion in progress
    'completed',      -- All data deleted
    'rejected',       -- CA rejected (with reason)
    'partial'         -- Some data deleted, some retained (legal hold)
  )),
  
  -- Approval workflow
  approved_by UUID REFERENCES profiles(id),
  approved_at TIMESTAMPTZ,
  rejection_reason TEXT,
  
  -- Execution details
  files_deleted INTEGER DEFAULT 0,
  files_retained INTEGER DEFAULT 0,  -- If legal hold
  retention_reason TEXT,             -- Why some files were retained
  
  -- Certificate
  deletion_certificate_url TEXT,  -- S3 path to PDF certificate
  certificate_generated_at TIMESTAMPTZ,
  
  -- Timing (DPDP requires response within X days)
  requested_at TIMESTAMPTZ DEFAULT NOW(),
  deadline_at TIMESTAMPTZ,  -- DPDP deadline
  completed_at TIMESTAMPTZ,
  
  -- Audit
  request_metadata JSONB,
  /*
    Example:
    {
      "whatsapp_message_id": "wamid.xxx",
      "original_message": "DELETE my data",
      "language": "hi",
      "ip_address": "103.x.x.x"
    }
  */
  
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_erasure_requests_phone ON erasure_requests(requester_phone);
CREATE INDEX idx_erasure_requests_status ON erasure_requests(status);
CREATE INDEX idx_erasure_requests_tenant ON erasure_requests(tenant_id);
CREATE INDEX idx_erasure_requests_deadline ON erasure_requests(deadline_at) WHERE status = 'pending';
CREATE INDEX idx_erasure_requests_fiduciary ON erasure_requests(data_fiduciary_id);

-- RLS
ALTER TABLE erasure_requests ENABLE ROW LEVEL SECURITY;

CREATE POLICY "erasure_requests_tenant_access" ON erasure_requests
  FOR ALL USING (
    tenant_id IN (
      SELECT tenant_id FROM profiles WHERE id = auth.uid()
    )
  );

-- Updated_at trigger
CREATE TRIGGER update_erasure_requests_updated_at
    BEFORE UPDATE ON erasure_requests
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

COMMENT ON TABLE erasure_requests IS 'Right to Erasure workflow for DPDP compliance';
COMMENT ON COLUMN erasure_requests.deadline_at IS 'DPDP mandated response deadline';
