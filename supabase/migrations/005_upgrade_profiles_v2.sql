-- ================================================================================
-- KAVACH DATABASE SCHEMA - MIGRATION 005
-- Upgrade Profiles for V2 Architecture
-- ================================================================================

-- Add user_type column for role-based access
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS user_type TEXT NOT NULL DEFAULT 'solo'
  CHECK (user_type IN ('ca', 'staff', 'business_owner', 'solo'));

-- Add parent_ca_id for hierarchy
-- For staff: points to their CA
-- For business_owner: points to their CA (if CA-managed)
-- For CA/solo: NULL
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS parent_ca_id UUID REFERENCES profiles(id);

-- Track if user has installed Kavach app
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS has_kavach_app BOOLEAN DEFAULT false;

-- Unique device identifier for app installation
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS app_device_id TEXT;

-- RBAC role for staff under CA
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS rbac_role TEXT DEFAULT 'viewer'
  CHECK (rbac_role IN ('admin', 'editor', 'viewer'));

-- Client categories staff can access (for RBAC)
-- Example: ['real_estate', 'healthcare']
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS client_category TEXT[];

-- Flag for remote wipe when staff leaves
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS remote_wipe_pending BOOLEAN DEFAULT false;

-- Track app connectivity
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS last_app_heartbeat TIMESTAMPTZ;

-- Is this profile using Kavach app as 2FA?
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS authenticator_enabled BOOLEAN DEFAULT false;

-- Create index for parent_ca lookups
CREATE INDEX IF NOT EXISTS idx_profiles_parent_ca ON profiles(parent_ca_id);

-- Create index for user_type lookups
CREATE INDEX IF NOT EXISTS idx_profiles_user_type ON profiles(user_type);

-- Create index for app heartbeat monitoring
CREATE INDEX IF NOT EXISTS idx_profiles_heartbeat ON profiles(last_app_heartbeat);

COMMENT ON COLUMN profiles.user_type IS 'V2 role type: ca, staff, business_owner, solo';
COMMENT ON COLUMN profiles.parent_ca_id IS 'For staff/owners: references their supervising CA';
COMMENT ON COLUMN profiles.rbac_role IS 'RBAC role for staff: admin, editor, viewer';
COMMENT ON COLUMN profiles.client_category IS 'Array of client categories staff can access';
COMMENT ON COLUMN profiles.remote_wipe_pending IS 'True when remote wipe is queued for this device';
COMMENT ON COLUMN profiles.authenticator_enabled IS 'True when using Kavach app as 2FA';
