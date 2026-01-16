-- ================================================================================
-- KAVACH DATABASE SCHEMA - MIGRATION 012
-- Create Staff Activity Log Table (Behavior Tracking)
-- ================================================================================

CREATE TABLE staff_activity_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  
  staff_id UUID NOT NULL REFERENCES profiles(id),
  ca_id UUID NOT NULL REFERENCES profiles(id),  -- Their supervising CA
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  
  -- Activity metrics (aggregated daily)
  activity_date DATE NOT NULL,
  
  -- Document activities
  documents_scanned INTEGER DEFAULT 0,
  documents_viewed INTEGER DEFAULT 0,
  documents_downloaded INTEGER DEFAULT 0,  -- Should be 0 for most staff
  
  -- Consent activities
  consent_requests_sent INTEGER DEFAULT 0,
  consent_requests_successful INTEGER DEFAULT 0,
  
  -- Access patterns
  login_count INTEGER DEFAULT 0,
  total_session_minutes INTEGER DEFAULT 0,
  
  -- Risk indicators (for anomaly detection)
  after_hours_access BOOLEAN DEFAULT false,      -- Access outside 6am-10pm
  unusual_location_access BOOLEAN DEFAULT false, -- Access from new location
  bulk_view_flag BOOLEAN DEFAULT false,          -- Viewed >50 docs in a day
  screenshot_attempt_blocked INTEGER DEFAULT 0,  -- Security breach attempts
  
  -- Device info
  primary_device_id TEXT,
  device_changed BOOLEAN DEFAULT false,  -- Used different device than usual
  
  created_at TIMESTAMPTZ DEFAULT NOW(),
  
  -- One record per staff per day
  UNIQUE(staff_id, activity_date)
);

-- Indexes
CREATE INDEX idx_staff_activity_staff ON staff_activity_log(staff_id, activity_date DESC);
CREATE INDEX idx_staff_activity_ca ON staff_activity_log(ca_id, activity_date DESC);
CREATE INDEX idx_staff_activity_tenant ON staff_activity_log(tenant_id, activity_date DESC);
CREATE INDEX idx_staff_activity_risk ON staff_activity_log(ca_id, activity_date) 
  WHERE bulk_view_flag = true OR after_hours_access = true OR unusual_location_access = true;

-- RLS
ALTER TABLE staff_activity_log ENABLE ROW LEVEL SECURITY;

-- Staff can see their own activity
CREATE POLICY "staff_activity_own" ON staff_activity_log
  FOR SELECT USING (staff_id = auth.uid());

-- CA can see all their staff activity
CREATE POLICY "staff_activity_ca_view" ON staff_activity_log
  FOR SELECT USING (
    ca_id = auth.uid() OR
    tenant_id IN (
      SELECT tenant_id FROM profiles WHERE id = auth.uid() AND user_type = 'ca'
    )
  );

-- Function to aggregate daily stats
CREATE OR REPLACE FUNCTION upsert_staff_activity(
  p_staff_id UUID,
  p_activity_type TEXT,
  p_count INTEGER DEFAULT 1
)
RETURNS void AS $$
DECLARE
  v_ca_id UUID;
  v_tenant_id UUID;
BEGIN
  -- Get CA and tenant for this staff
  SELECT parent_ca_id, tenant_id INTO v_ca_id, v_tenant_id
  FROM profiles WHERE id = p_staff_id;
  
  -- Upsert activity
  INSERT INTO staff_activity_log (staff_id, ca_id, tenant_id, activity_date)
  VALUES (p_staff_id, v_ca_id, v_tenant_id, CURRENT_DATE)
  ON CONFLICT (staff_id, activity_date) DO UPDATE SET
    documents_scanned = CASE WHEN p_activity_type = 'scan' 
      THEN staff_activity_log.documents_scanned + p_count ELSE staff_activity_log.documents_scanned END,
    documents_viewed = CASE WHEN p_activity_type = 'view' 
      THEN staff_activity_log.documents_viewed + p_count ELSE staff_activity_log.documents_viewed END,
    documents_downloaded = CASE WHEN p_activity_type = 'download' 
      THEN staff_activity_log.documents_downloaded + p_count ELSE staff_activity_log.documents_downloaded END,
    consent_requests_sent = CASE WHEN p_activity_type = 'consent_sent' 
      THEN staff_activity_log.consent_requests_sent + p_count ELSE staff_activity_log.consent_requests_sent END,
    consent_requests_successful = CASE WHEN p_activity_type = 'consent_success' 
      THEN staff_activity_log.consent_requests_successful + p_count ELSE staff_activity_log.consent_requests_successful END,
    login_count = CASE WHEN p_activity_type = 'login' 
      THEN staff_activity_log.login_count + p_count ELSE staff_activity_log.login_count END;
END;
$$ LANGUAGE plpgsql;

COMMENT ON TABLE staff_activity_log IS 'Daily aggregated activity for staff behavior monitoring';
COMMENT ON COLUMN staff_activity_log.bulk_view_flag IS 'True if staff viewed >50 documents in a day';
