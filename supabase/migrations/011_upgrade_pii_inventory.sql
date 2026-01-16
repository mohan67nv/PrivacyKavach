-- ================================================================================
-- KAVACH DATABASE SCHEMA - MIGRATION 011
-- Upgrade PII Inventory for V2 (Phone Mapping)
-- ================================================================================

-- Add phone mapping for document-to-customer linking
ALTER TABLE pii_inventory ADD COLUMN IF NOT EXISTS 
  data_principal_name TEXT;

-- Track upload source
ALTER TABLE pii_inventory ADD COLUMN IF NOT EXISTS 
  uploaded_via TEXT DEFAULT 'kavach_app'
  CHECK (uploaded_via IN ('kavach_app', 'whatsapp_scan', 'web_upload_link', 'manual'));

-- Link to upload_link if uploaded via web
ALTER TABLE pii_inventory ADD COLUMN IF NOT EXISTS 
  upload_link_id UUID REFERENCES upload_links(id);

-- Link to consent artifact
ALTER TABLE pii_inventory ADD COLUMN IF NOT EXISTS 
  consent_artifact_id UUID REFERENCES consent_artifacts(id);

-- If staff uploaded on behalf of CA
ALTER TABLE pii_inventory ADD COLUMN IF NOT EXISTS 
  uploaded_by_staff_id UUID REFERENCES profiles(id);

-- Deletion workflow status
ALTER TABLE pii_inventory ADD COLUMN IF NOT EXISTS 
  deletion_status TEXT DEFAULT 'active'
  CHECK (deletion_status IN ('active', 'deletion_pending', 'deleted'));

ALTER TABLE pii_inventory ADD COLUMN IF NOT EXISTS 
  deleted_at TIMESTAMPTZ;

-- Link to erasure request that deleted this document
ALTER TABLE pii_inventory ADD COLUMN IF NOT EXISTS 
  deletion_certificate_id UUID REFERENCES erasure_requests(id);

-- Create index for phone-based lookups (CRITICAL for erasure requests)
CREATE INDEX IF NOT EXISTS idx_pii_inventory_data_phone ON pii_inventory(data_principal_phone);
CREATE INDEX IF NOT EXISTS idx_pii_inventory_uploaded_via ON pii_inventory(uploaded_via);
CREATE INDEX IF NOT EXISTS idx_pii_inventory_deletion_status ON pii_inventory(deletion_status);
CREATE INDEX IF NOT EXISTS idx_pii_inventory_upload_link ON pii_inventory(upload_link_id);
CREATE INDEX IF NOT EXISTS idx_pii_inventory_staff ON pii_inventory(uploaded_by_staff_id);

COMMENT ON COLUMN pii_inventory.data_principal_phone IS 'Normalized phone (+91XXXXXXXXXX) of document owner - primary key for erasure';
COMMENT ON COLUMN pii_inventory.uploaded_via IS 'Source: kavach_app, whatsapp_scan, web_upload_link, manual';
COMMENT ON COLUMN pii_inventory.deletion_status IS 'Lifecycle: active, deletion_pending, deleted';
