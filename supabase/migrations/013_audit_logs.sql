-- ============================================
-- DPDP 2026 Compliant Audit Logging System
-- ============================================

-- Audit Log Table for tracking all CA/Staff access
CREATE TABLE IF NOT EXISTS audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID REFERENCES tenants(id) NOT NULL,
    actor_id UUID REFERENCES profiles(id),
    actor_name TEXT NOT NULL,
    actor_role TEXT NOT NULL,
    action_type TEXT NOT NULL CHECK (action_type IN (
        'VIEW_DASHBOARD',
        'VIEW_CLIENT_DETAILS', 
        'REQUEST_AUDIT_ACCESS',
        'AUDIT_ACCESS_GRANTED',
        'AUDIT_ACCESS_DENIED',
        'AUDIT_ACCESS_EXPIRED',
        'VIEW_DOCUMENT',
        'DOWNLOAD_REPORT',
        'EXPORT_DATA',
        'GENERATE_ROPA',
        'MODIFY_CLIENT',
        'DELETE_CLIENT',
        'SEND_REMINDER'
    )),
    client_affected UUID REFERENCES tenants(id),
    client_name TEXT,
    metadata JSONB DEFAULT '{}'::jsonb,
    ip_address INET,
    user_agent TEXT,
    outcome TEXT DEFAULT 'SUCCESS' CHECK (outcome IN ('SUCCESS', 'DENIED', 'PENDING', 'EXPIRED')),
    created_at TIMESTAMPTZ DEFAULT now()
);

-- Index for fast queries by tenant or actor
CREATE INDEX IF NOT EXISTS idx_audit_logs_tenant ON audit_logs(tenant_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_actor ON audit_logs(actor_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_client ON audit_logs(client_affected);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created ON audit_logs(created_at DESC);

-- ============================================
-- Access Request Table (Permission Workflow)
-- ============================================

CREATE TABLE IF NOT EXISTS access_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    requester_id UUID REFERENCES profiles(id) NOT NULL,
    requester_name TEXT NOT NULL,
    requester_role TEXT NOT NULL,
    client_id UUID REFERENCES tenants(id) NOT NULL,
    client_name TEXT NOT NULL,
    owner_id UUID REFERENCES profiles(id) NOT NULL,
    
    -- Request details
    access_type TEXT NOT NULL CHECK (access_type IN (
        'DOCUMENT_VERIFICATION',
        'FULL_AUDIT',
        'COMPLIANCE_CHECK',
        'ROPA_GENERATION'
    )),
    purpose TEXT NOT NULL,
    requested_duration_minutes INTEGER DEFAULT 60,
    
    -- Status tracking
    status TEXT DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'APPROVED', 'DENIED', 'EXPIRED', 'REVOKED')),
    
    -- Timestamps
    requested_at TIMESTAMPTZ DEFAULT now(),
    responded_at TIMESTAMPTZ,
    expires_at TIMESTAMPTZ,
    
    -- Response details
    response_method TEXT CHECK (response_method IN ('BIOMETRIC', 'PIN', 'WHATSAPP')),
    response_metadata JSONB DEFAULT '{}'::jsonb
);

-- Index for fast status lookups
CREATE INDEX IF NOT EXISTS idx_access_requests_status ON access_requests(status);
CREATE INDEX IF NOT EXISTS idx_access_requests_owner ON access_requests(owner_id);
CREATE INDEX IF NOT EXISTS idx_access_requests_requester ON access_requests(requester_id);

-- ============================================
-- Row Level Security (RLS) Policies
-- ============================================

-- Enable RLS
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE access_requests ENABLE ROW LEVEL SECURITY;

-- Audit logs: Users can only see logs for their tenant or where they are the actor
DROP POLICY IF EXISTS audit_logs_tenant_isolation ON audit_logs;
CREATE POLICY audit_logs_tenant_isolation ON audit_logs
    FOR SELECT
    USING (
        tenant_id IN (
            SELECT tenant_id FROM profiles WHERE id = auth.uid()
        )
        OR actor_id = auth.uid()
    );

-- Access requests: Owners can see requests for their clients, requesters can see their own
DROP POLICY IF EXISTS access_requests_isolation ON access_requests;
CREATE POLICY access_requests_isolation ON access_requests
    FOR SELECT
    USING (
        owner_id = auth.uid() 
        OR requester_id = auth.uid()
    );

-- ============================================
-- Function to log audit events
-- ============================================

CREATE OR REPLACE FUNCTION log_audit_event(
    p_tenant_id UUID,
    p_action_type TEXT,
    p_client_affected UUID DEFAULT NULL,
    p_client_name TEXT DEFAULT NULL,
    p_metadata JSONB DEFAULT '{}'::jsonb,
    p_outcome TEXT DEFAULT 'SUCCESS'
)
RETURNS UUID AS $$
DECLARE
    v_actor_id UUID;
    v_actor_name TEXT;
    v_actor_role TEXT;
    v_log_id UUID;
BEGIN
    -- Get actor info from current session
    SELECT id, full_name, role 
    INTO v_actor_id, v_actor_name, v_actor_role
    FROM profiles 
    WHERE id = auth.uid();
    
    -- Insert log entry
    INSERT INTO audit_logs (
        tenant_id, actor_id, actor_name, actor_role,
        action_type, client_affected, client_name,
        metadata, outcome
    ) VALUES (
        p_tenant_id, v_actor_id, COALESCE(v_actor_name, 'Unknown'),
        COALESCE(v_actor_role, 'unknown'), p_action_type,
        p_client_affected, p_client_name, p_metadata, p_outcome
    ) RETURNING id INTO v_log_id;
    
    RETURN v_log_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================
-- Function to create access request
-- ============================================

CREATE OR REPLACE FUNCTION create_access_request(
    p_client_id UUID,
    p_access_type TEXT,
    p_purpose TEXT,
    p_duration_minutes INTEGER DEFAULT 60
)
RETURNS UUID AS $$
DECLARE
    v_requester_id UUID;
    v_requester_name TEXT;
    v_requester_role TEXT;
    v_client_name TEXT;
    v_owner_id UUID;
    v_request_id UUID;
BEGIN
    -- Get requester info
    SELECT id, full_name, role 
    INTO v_requester_id, v_requester_name, v_requester_role
    FROM profiles 
    WHERE id = auth.uid();
    
    -- Get client info
    SELECT business_name 
    INTO v_client_name
    FROM tenants 
    WHERE id = p_client_id;
    
    -- Get owner (enterprise_owner of the tenant)
    SELECT id INTO v_owner_id
    FROM profiles
    WHERE tenant_id = p_client_id AND role = 'enterprise_owner'
    LIMIT 1;
    
    -- Create request
    INSERT INTO access_requests (
        requester_id, requester_name, requester_role,
        client_id, client_name, owner_id,
        access_type, purpose, requested_duration_minutes
    ) VALUES (
        v_requester_id, v_requester_name, v_requester_role,
        p_client_id, v_client_name, v_owner_id,
        p_access_type, p_purpose, p_duration_minutes
    ) RETURNING id INTO v_request_id;
    
    -- Log the request
    PERFORM log_audit_event(
        p_client_id,
        'REQUEST_AUDIT_ACCESS',
        p_client_id,
        v_client_name,
        jsonb_build_object(
            'request_id', v_request_id,
            'access_type', p_access_type,
            'purpose', p_purpose
        ),
        'PENDING'
    );
    
    RETURN v_request_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================
-- Function to approve/deny access request
-- ============================================

CREATE OR REPLACE FUNCTION respond_to_access_request(
    p_request_id UUID,
    p_approved BOOLEAN,
    p_response_method TEXT DEFAULT 'BIOMETRIC'
)
RETURNS BOOLEAN AS $$
DECLARE
    v_request RECORD;
    v_expires_at TIMESTAMPTZ;
BEGIN
    -- Get request
    SELECT * INTO v_request 
    FROM access_requests 
    WHERE id = p_request_id AND owner_id = auth.uid();
    
    IF NOT FOUND THEN
        RETURN FALSE;
    END IF;
    
    -- Calculate expiry if approved
    IF p_approved THEN
        v_expires_at := now() + (v_request.requested_duration_minutes || ' minutes')::INTERVAL;
    END IF;
    
    -- Update request
    UPDATE access_requests SET
        status = CASE WHEN p_approved THEN 'APPROVED' ELSE 'DENIED' END,
        responded_at = now(),
        expires_at = v_expires_at,
        response_method = p_response_method
    WHERE id = p_request_id;
    
    -- Log the response
    PERFORM log_audit_event(
        v_request.client_id,
        CASE WHEN p_approved THEN 'AUDIT_ACCESS_GRANTED' ELSE 'AUDIT_ACCESS_DENIED' END,
        v_request.client_id,
        v_request.client_name,
        jsonb_build_object(
            'request_id', p_request_id,
            'requester', v_request.requester_name,
            'expires_at', v_expires_at
        ),
        CASE WHEN p_approved THEN 'SUCCESS' ELSE 'DENIED' END
    );
    
    RETURN TRUE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================
-- Function to check if CA has active access
-- ============================================

CREATE OR REPLACE FUNCTION check_active_access(
    p_client_id UUID
)
RETURNS TABLE (
    has_access BOOLEAN,
    expires_at TIMESTAMPTZ,
    minutes_remaining INTEGER
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        TRUE as has_access,
        ar.expires_at,
        EXTRACT(EPOCH FROM (ar.expires_at - now()))::INTEGER / 60 as minutes_remaining
    FROM access_requests ar
    WHERE ar.client_id = p_client_id
      AND ar.requester_id = auth.uid()
      AND ar.status = 'APPROVED'
      AND ar.expires_at > now()
    ORDER BY ar.expires_at DESC
    LIMIT 1;
    
    -- If no rows returned, return false
    IF NOT FOUND THEN
        RETURN QUERY SELECT FALSE, NULL::TIMESTAMPTZ, 0;
    END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
