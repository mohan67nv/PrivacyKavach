-- ================================================================================
-- KAVACH DATABASE SCHEMA - MIGRATION 010
-- Create Authenticator Sessions Table (2FA Security Key)
-- ================================================================================

CREATE TABLE authenticator_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  
  -- Who is authenticating
  user_id UUID NOT NULL REFERENCES profiles(id),
  
  -- Session type (what action requires 2FA)
  session_type TEXT NOT NULL CHECK (session_type IN (
    'web_login',          -- Logging into dashboard
    'document_access',    -- Accessing sensitive document
    'document_download',  -- Downloading document
    'bulk_export',        -- Exporting multiple documents
    'deletion_approval',  -- Approving deletion request
    'staff_management',   -- Adding/removing staff
    'settings_change'     -- Changing security settings
  )),
  
  -- Challenge
  challenge_token TEXT NOT NULL UNIQUE,  -- Sent to mobile app via push
  challenge_expires_at TIMESTAMPTZ NOT NULL,
  
  -- Context (shown on mobile app for user awareness)
  context_title TEXT NOT NULL,  -- "Login Request"
  context_description TEXT,     -- "CA Priya is trying to access..."
  context_metadata JSONB,
  /*
    Example:
    {
      "target_document": "Rahul_Aadhaar.pdf",
      "purpose": "GST Filing",
      "requesting_device": "Chrome on Windows",
      "requesting_ip": "103.x.x.x",
      "geo_location": {"city": "Bangalore", "country": "India"}
    }
  */
  
  -- Response
  status TEXT DEFAULT 'pending' CHECK (status IN (
    'pending',   -- Waiting for app approval
    'approved',  -- User approved on app
    'denied',    -- User denied on app
    'expired',   -- Challenge timed out
    'cancelled'  -- User cancelled on web
  )),
  
  -- Approval details
  approved_at TIMESTAMPTZ,
  approved_device_id TEXT,  -- Which device approved
  biometric_type TEXT CHECK (biometric_type IN ('face_id', 'fingerprint', 'pin', NULL)),
  
  -- Web session token (issued after approval)
  access_token TEXT,
  access_token_expires_at TIMESTAMPTZ,
  
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_auth_sessions_user ON authenticator_sessions(user_id, status);
CREATE INDEX idx_auth_sessions_token ON authenticator_sessions(challenge_token);
CREATE INDEX idx_auth_sessions_pending ON authenticator_sessions(status, challenge_expires_at) 
  WHERE status = 'pending';

-- RLS
ALTER TABLE authenticator_sessions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "auth_sessions_own_user" ON authenticator_sessions
  FOR ALL USING (user_id = auth.uid());

-- Updated_at trigger
CREATE TRIGGER update_authenticator_sessions_updated_at
    BEFORE UPDATE ON authenticator_sessions
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Cleanup old sessions (run periodically)
CREATE OR REPLACE FUNCTION cleanup_expired_auth_sessions()
RETURNS void AS $$
BEGIN
  UPDATE authenticator_sessions 
  SET status = 'expired'
  WHERE status = 'pending' 
    AND challenge_expires_at < NOW();
END;
$$ LANGUAGE plpgsql;

COMMENT ON TABLE authenticator_sessions IS '2FA sessions using Kavach app as security key';
COMMENT ON COLUMN authenticator_sessions.challenge_token IS 'Token sent to mobile app via FCM push';
