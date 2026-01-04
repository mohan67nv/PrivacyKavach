-- ================================================================================
-- KAVACH DATABASE SCHEMA - MIGRATION 008
-- Create Consent Artifacts Table (Verifiable Consent Records)
-- ================================================================================

CREATE TABLE consent_artifacts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  
  -- Consent identity
  consent_type TEXT NOT NULL CHECK (consent_type IN (
    'whatsapp_bot',      -- Consent via WhatsApp
    'kavach_app',        -- Consent via Kavach App
    'web_upload_link',   -- Consent via browser upload
    'verbal_recorded',   -- Verbal consent (logged by CA)
    'paper_scanned'      -- Paper consent (scanned and uploaded)
  )),
  
  -- WHO gave consent (Data Principal)
  data_principal_phone TEXT NOT NULL,  -- THE PRIMARY KEY (+91XXXXXXXXXX)
  data_principal_name TEXT,
  data_principal_email TEXT,
  
  -- WHO is the fiduciary (Data Fiduciary)
  data_fiduciary_id UUID NOT NULL REFERENCES profiles(id),  -- CA/Business Owner
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  
  -- WHAT are they consenting to
  purpose_code TEXT NOT NULL,
  purpose_description TEXT NOT NULL,
  document_ids UUID[],  -- List of documents covered by this consent
  
  -- The ARTIFACT itself (proof)
  artifact_json JSONB NOT NULL,
  /*
    Example artifact_json:
    {
      "ip_address": "103.x.x.x",
      "device_type": "mobile_browser",
      "device_os": "Android 14",
      "browser": "Chrome 120",
      "timestamp": "2026-01-15T10:30:00Z",
      "consent_text_shown": "I consent to...",
      "language": "en",
      "checkbox_clicked": true,
      "button_text": "I Agree & Upload",
      "geolocation": {"lat": 12.97, "lng": 77.59}
    }
  */
  
  -- For WhatsApp consent
  whatsapp_message_id TEXT,
  whatsapp_response TEXT,  -- 'AGREE', 'DETAILS', 'DELETE'
  
  -- Status
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'revoked', 'expired')),
  revoked_at TIMESTAMPTZ,
  revoked_reason TEXT,
  
  -- Validity
  valid_from TIMESTAMPTZ DEFAULT NOW(),
  valid_until TIMESTAMPTZ,  -- NULL = indefinite
  
  -- Digital signature for integrity
  artifact_hash TEXT NOT NULL,  -- SHA-256 of artifact_json
  
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_consent_artifacts_phone ON consent_artifacts(data_principal_phone);
CREATE INDEX idx_consent_artifacts_fiduciary ON consent_artifacts(data_fiduciary_id);
CREATE INDEX idx_consent_artifacts_status ON consent_artifacts(status);
CREATE INDEX idx_consent_artifacts_tenant ON consent_artifacts(tenant_id);
CREATE INDEX idx_consent_artifacts_type ON consent_artifacts(consent_type);

-- RLS
ALTER TABLE consent_artifacts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "consent_artifacts_tenant_access" ON consent_artifacts
  FOR ALL USING (
    tenant_id IN (
      SELECT tenant_id FROM profiles WHERE id = auth.uid()
    )
  );

-- Updated_at trigger
CREATE TRIGGER update_consent_artifacts_updated_at
    BEFORE UPDATE ON consent_artifacts
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

COMMENT ON TABLE consent_artifacts IS 'Verifiable consent records for DPDP compliance';
COMMENT ON COLUMN consent_artifacts.data_principal_phone IS 'Normalized phone of person giving consent';
COMMENT ON COLUMN consent_artifacts.artifact_hash IS 'SHA-256 hash of artifact_json for integrity';
