-- ================================================================================
-- KAVACH DATABASE SCHEMA - MIGRATION 007
-- Create Upload Links Table for Non-Kavach Users
-- ================================================================================

CREATE TABLE upload_links (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  
  -- Link identity
  link_code TEXT UNIQUE NOT NULL,  -- Short code: 'rahul-traders-2024-abc123'
  full_url TEXT NOT NULL,          -- 'kavach.in/u/rahul-traders-2024-abc123'
  
  -- Who created it
  created_by UUID NOT NULL REFERENCES profiles(id),  -- CA or Staff
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  
  -- For whom
  client_name TEXT NOT NULL,
  client_phone TEXT NOT NULL,  -- THE PRIMARY KEY for document mapping (+91XXXXXXXXXX)
  client_email TEXT,
  client_gstin TEXT,
  
  -- Purpose tracking
  purpose_code TEXT NOT NULL,  -- 'GST_FILING', 'INCOME_TAX', etc.
  purpose_description TEXT,
  
  -- Link settings
  expires_at TIMESTAMPTZ NOT NULL,  -- Links should expire (7 days default)
  max_uploads INTEGER DEFAULT 10,
  uploads_used INTEGER DEFAULT 0,
  
  -- Consent artifact settings
  consent_text TEXT NOT NULL,         -- The consent message to show
  consent_language TEXT DEFAULT 'en', -- 'en', 'hi', 'kn', 'ta', etc.
  require_explicit_consent BOOLEAN DEFAULT true,
  
  -- Status
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'expired', 'revoked', 'completed')),
  
  -- Metadata
  created_at TIMESTAMPTZ DEFAULT NOW(),
  last_used_at TIMESTAMPTZ,
  
  -- Analytics
  total_views INTEGER DEFAULT 0,
  successful_uploads INTEGER DEFAULT 0
);

-- Indexes
CREATE INDEX idx_upload_links_phone ON upload_links(client_phone);
CREATE INDEX idx_upload_links_code ON upload_links(link_code);
CREATE INDEX idx_upload_links_created_by ON upload_links(created_by);
CREATE INDEX idx_upload_links_tenant ON upload_links(tenant_id);
CREATE INDEX idx_upload_links_status ON upload_links(status);
CREATE INDEX idx_upload_links_expires ON upload_links(expires_at) WHERE status = 'active';

-- RLS
ALTER TABLE upload_links ENABLE ROW LEVEL SECURITY;

CREATE POLICY "upload_links_tenant_access" ON upload_links
  FOR ALL USING (
    tenant_id IN (
      SELECT tenant_id FROM profiles WHERE id = auth.uid()
    )
  );

COMMENT ON TABLE upload_links IS 'Web upload links for non-Kavach app clients';
COMMENT ON COLUMN upload_links.client_phone IS 'Normalized phone (+91XXXXXXXXXX) - primary key for document mapping';
