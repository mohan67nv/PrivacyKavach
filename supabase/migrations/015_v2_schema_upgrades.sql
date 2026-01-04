-- ================================================================================
-- KAVACH DATABASE SCHEMA - MIGRATION 015
-- V2 Schema Upgrades: Enhanced Profiles & WhatsApp Integration
-- ================================================================================

-- ================================================================================
-- NEW ENUM TYPES FOR V2
-- ================================================================================

-- User type for V2 (simplified from user_role)
DO $$ BEGIN
    CREATE TYPE user_type_v2 AS ENUM (
        'ca',               -- CA Partner (full access)
        'staff',            -- Staff member (limited access)
        'business_owner',   -- Business owner with optional Kavach app
        'solo'              -- Solo owner (full features)
    );
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- Client category for CA partners
DO $$ BEGIN
    CREATE TYPE client_category AS ENUM (
        'kavach_app',       -- Has Kavach app installed
        'non_kavach',       -- Web-only client (no app)
        'pending_app'       -- Invited to install app
    );
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- RBAC role level for granular permissions
DO $$ BEGIN
    CREATE TYPE rbac_role AS ENUM (
        'admin',            -- Full access (owner/CA)
        'manager',          -- Can manage team, view all data
        'operator',         -- Can process documents, limited delete
        'viewer',           -- Read-only access
        'blind_staff'       -- Blind vault only (no PII visible)
    );
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- WhatsApp message direction
DO $$ BEGIN
    CREATE TYPE whatsapp_direction AS ENUM (
        'inbound',          -- User -> Bot
        'outbound'          -- Bot -> User
    );
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- WhatsApp message status
DO $$ BEGIN
    CREATE TYPE whatsapp_status AS ENUM (
        'queued',
        'sent',
        'delivered',
        'read',
        'failed'
    );
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- ================================================================================
-- ALTER PROFILES TABLE FOR V2
-- ================================================================================

-- Add V2 columns to profiles (if not exist)
DO $$ BEGIN
    ALTER TABLE profiles ADD COLUMN user_type user_type_v2;
EXCEPTION
    WHEN duplicate_column THEN null;
END $$;

DO $$ BEGIN
    ALTER TABLE profiles ADD COLUMN parent_ca_id UUID REFERENCES profiles(id);
EXCEPTION
    WHEN duplicate_column THEN null;
END $$;

DO $$ BEGIN
    ALTER TABLE profiles ADD COLUMN has_kavach_app BOOLEAN DEFAULT false;
EXCEPTION
    WHEN duplicate_column THEN null;
END $$;

DO $$ BEGIN
    ALTER TABLE profiles ADD COLUMN rbac_role_v2 rbac_role DEFAULT 'viewer';
EXCEPTION
    WHEN duplicate_column THEN null;
END $$;

DO $$ BEGIN
    ALTER TABLE profiles ADD COLUMN client_categories client_category[] DEFAULT '{}';
EXCEPTION
    WHEN duplicate_column THEN null;
END $$;

DO $$ BEGIN
    ALTER TABLE profiles ADD COLUMN remote_wipe_pending BOOLEAN DEFAULT false;
EXCEPTION
    WHEN duplicate_column THEN null;
END $$;

DO $$ BEGIN
    ALTER TABLE profiles ADD COLUMN preferred_language VARCHAR(5) DEFAULT 'en';
EXCEPTION
    WHEN duplicate_column THEN null;
END $$;

DO $$ BEGIN
    ALTER TABLE profiles ADD COLUMN whatsapp_verified BOOLEAN DEFAULT false;
EXCEPTION
    WHEN duplicate_column THEN null;
END $$;

DO $$ BEGIN
    ALTER TABLE profiles ADD COLUMN last_2fa_at TIMESTAMPTZ;
EXCEPTION
    WHEN duplicate_column THEN null;
END $$;

-- Create index on user_type for faster role-based queries
CREATE INDEX IF NOT EXISTS idx_profiles_user_type ON profiles(user_type);
CREATE INDEX IF NOT EXISTS idx_profiles_parent_ca_id ON profiles(parent_ca_id);
CREATE INDEX IF NOT EXISTS idx_profiles_has_kavach_app ON profiles(has_kavach_app);

-- ================================================================================
-- WHATSAPP MESSAGES TABLE
-- ================================================================================

CREATE TABLE IF NOT EXISTS whatsapp_messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE,
    
    -- Message Details
    phone_number VARCHAR(15) NOT NULL,
    direction whatsapp_direction NOT NULL,
    message_type VARCHAR(50) NOT NULL DEFAULT 'text',
    content TEXT,
    template_name VARCHAR(100),
    template_params JSONB,
    
    -- Status Tracking
    status whatsapp_status DEFAULT 'queued',
    external_message_id VARCHAR(255),
    error_message TEXT,
    
    -- Context
    context_type VARCHAR(50),  -- 'consent_request', 'erasure_request', 'notification'
    context_id UUID,           -- Reference to consent/erasure request
    
    -- Timestamps
    sent_at TIMESTAMPTZ,
    delivered_at TIMESTAMPTZ,
    read_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for WhatsApp messages
CREATE INDEX IF NOT EXISTS idx_whatsapp_phone ON whatsapp_messages(phone_number);
CREATE INDEX IF NOT EXISTS idx_whatsapp_tenant ON whatsapp_messages(tenant_id);
CREATE INDEX IF NOT EXISTS idx_whatsapp_context ON whatsapp_messages(context_type, context_id);
CREATE INDEX IF NOT EXISTS idx_whatsapp_status ON whatsapp_messages(status);

-- ================================================================================
-- CA ACCESS LOGS TABLE (Transparency for Business Owners)
-- ================================================================================

CREATE TABLE IF NOT EXISTS ca_access_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    
    -- Who accessed
    ca_profile_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    staff_profile_id UUID REFERENCES profiles(id),  -- If staff acted on behalf of CA
    
    -- What was accessed
    client_tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    pii_document_id UUID REFERENCES pii_inventory(id) ON DELETE SET NULL,
    
    -- Action Details
    action_type VARCHAR(50) NOT NULL,  -- 'view', 'download', 'delete', 'share', 'export'
    action_description TEXT,
    ip_address INET,
    user_agent TEXT,
    
    -- Timestamps
    accessed_at TIMESTAMPTZ DEFAULT NOW(),
    
    -- Hash for audit chain
    previous_hash VARCHAR(64),
    current_hash VARCHAR(64) NOT NULL
);

-- Indexes for CA access logs
CREATE INDEX IF NOT EXISTS idx_ca_access_ca ON ca_access_logs(ca_profile_id);
CREATE INDEX IF NOT EXISTS idx_ca_access_client ON ca_access_logs(client_tenant_id);
CREATE INDEX IF NOT EXISTS idx_ca_access_time ON ca_access_logs(accessed_at DESC);

-- ================================================================================
-- 2FA CHALLENGE LOG TABLE
-- ================================================================================

CREATE TABLE IF NOT EXISTS twofa_challenge_log (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    
    -- Challenge Details
    profile_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    challenge_type VARCHAR(50) NOT NULL,  -- 'sensitive_action', 'login', 'delete_request'
    challenge_description TEXT,
    
    -- Status
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'denied', 'expired')),
    responded_at TIMESTAMPTZ,
    expires_at TIMESTAMPTZ NOT NULL,
    
    -- Context
    action_context JSONB,  -- Details about what action requires approval
    ip_address INET,
    
    -- Timestamps
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index for 2FA challenges
CREATE INDEX IF NOT EXISTS idx_2fa_profile ON twofa_challenge_log(profile_id);
CREATE INDEX IF NOT EXISTS idx_2fa_status ON twofa_challenge_log(status) WHERE status = 'pending';

-- ================================================================================
-- RLS POLICIES FOR NEW TABLES
-- ================================================================================

-- Enable RLS
ALTER TABLE whatsapp_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE ca_access_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE twofa_challenge_log ENABLE ROW LEVEL SECURITY;

-- WhatsApp Messages: Tenant members can view their messages
CREATE POLICY whatsapp_tenant_policy ON whatsapp_messages
    FOR SELECT
    USING (
        tenant_id IN (
            SELECT tenant_id FROM profiles WHERE id = auth.uid()
        )
    );

-- CA Access Logs: Only client (business owner) can see their access logs
CREATE POLICY ca_access_owner_policy ON ca_access_logs
    FOR SELECT
    USING (
        client_tenant_id IN (
            SELECT tenant_id FROM profiles 
            WHERE id = auth.uid() AND role IN ('enterprise_owner', 'solo_owner')
        )
    );

-- 2FA Challenges: Users can only see their own challenges
CREATE POLICY twofa_own_policy ON twofa_challenge_log
    FOR ALL
    USING (profile_id = auth.uid());

-- ================================================================================
-- FUNCTIONS FOR V2
-- ================================================================================

-- Function to compute hash for CA access log chain
CREATE OR REPLACE FUNCTION compute_ca_access_hash()
RETURNS TRIGGER AS $$
DECLARE
    prev_hash VARCHAR(64);
BEGIN
    -- Get the hash of the previous record for this client
    SELECT current_hash INTO prev_hash
    FROM ca_access_logs
    WHERE client_tenant_id = NEW.client_tenant_id
    ORDER BY accessed_at DESC
    LIMIT 1;
    
    NEW.previous_hash := COALESCE(prev_hash, '0000000000000000000000000000000000000000000000000000000000000000');
    
    -- Compute current hash
    NEW.current_hash := encode(
        digest(
            COALESCE(NEW.previous_hash, '') || 
            NEW.ca_profile_id::text || 
            NEW.client_tenant_id::text || 
            NEW.action_type || 
            COALESCE(NEW.pii_document_id::text, '') ||
            NOW()::text,
            'sha256'
        ),
        'hex'
    );
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger for hash chain
DROP TRIGGER IF EXISTS ca_access_hash_trigger ON ca_access_logs;
CREATE TRIGGER ca_access_hash_trigger
    BEFORE INSERT ON ca_access_logs
    FOR EACH ROW
    EXECUTE FUNCTION compute_ca_access_hash();

-- Function to sync user_type from role
CREATE OR REPLACE FUNCTION sync_user_type()
RETURNS TRIGGER AS $$
BEGIN
    -- Map legacy role to user_type_v2
    IF NEW.role = 'ca_partner' THEN
        NEW.user_type := 'ca';
    ELSIF NEW.role = 'enterprise_staff' THEN
        NEW.user_type := 'staff';
    ELSIF NEW.role = 'enterprise_owner' OR NEW.role = 'enterprise_manager' THEN
        NEW.user_type := 'business_owner';
    ELSIF NEW.role = 'solo_owner' THEN
        NEW.user_type := 'solo';
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to auto-sync user_type on insert/update
DROP TRIGGER IF EXISTS sync_user_type_trigger ON profiles;
CREATE TRIGGER sync_user_type_trigger
    BEFORE INSERT OR UPDATE OF role ON profiles
    FOR EACH ROW
    EXECUTE FUNCTION sync_user_type();

-- ================================================================================
-- COMMENTS
-- ================================================================================

COMMENT ON COLUMN profiles.user_type IS 'V2 simplified user type for role-based UI routing';
COMMENT ON COLUMN profiles.parent_ca_id IS 'For staff: references their CA partner profile';
COMMENT ON COLUMN profiles.has_kavach_app IS 'Whether user has Kavach mobile app installed';
COMMENT ON COLUMN profiles.rbac_role_v2 IS 'Granular RBAC role for permissions';
COMMENT ON COLUMN profiles.client_categories IS 'For CA: array of client categories they serve';
COMMENT ON COLUMN profiles.remote_wipe_pending IS 'Flag for pending remote wipe action';

COMMENT ON TABLE whatsapp_messages IS 'Log of all WhatsApp bot interactions';
COMMENT ON TABLE ca_access_logs IS 'Audit trail of CA access to client data - visible to business owners';
COMMENT ON TABLE twofa_challenge_log IS 'Log of 2FA challenges for sensitive actions';
