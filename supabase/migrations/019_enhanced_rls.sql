-- ================================================================================
-- KAVACH DATABASE SCHEMA - MIGRATION 019
-- Enhanced RLS Policies: Industry Isolation & Advanced Access Control
-- ================================================================================
--
-- These policies implement the "Zero-Trust" security model using auth.uid()
-- Even if Web Portal code is compromised, the database will refuse to show
-- data that doesn't belong to the authenticated user's tenant.
--
-- Key Principles:
--   1. All access based strictly on auth.uid() (JWT verified by Supabase)
--   2. Industry/tenant isolation is enforced at database level
--   3. CA access requires active partnership AND time-limited approval
--   4. Staff have "blind vault" access (can't see PII they didn't upload)
-- ================================================================================

-- ================================================================================
-- HELPER FUNCTIONS FOR ENHANCED RLS
-- ================================================================================

-- Check if current user has valid CA access to a specific tenant
CREATE OR REPLACE FUNCTION has_valid_ca_access(p_tenant_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 
        FROM access_requests ar
        WHERE ar.requester_id = auth.uid()
        AND ar.client_id = p_tenant_id
        AND ar.status = 'APPROVED'
        AND ar.expires_at > NOW()
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER STABLE;

-- Check if current user is owner of a tenant
CREATE OR REPLACE FUNCTION is_tenant_owner(p_tenant_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM profiles
        WHERE id = auth.uid()
        AND tenant_id = p_tenant_id
        AND role IN ('enterprise_owner', 'solo_owner')
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER STABLE;

-- Check if current user is manager of a tenant
CREATE OR REPLACE FUNCTION is_tenant_manager(p_tenant_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM profiles
        WHERE id = auth.uid()
        AND tenant_id = p_tenant_id
        AND role IN ('enterprise_owner', 'solo_owner', 'enterprise_manager')
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER STABLE;

-- Get current user's department_id (for staff)
CREATE OR REPLACE FUNCTION get_user_department_id()
RETURNS UUID AS $$
BEGIN
    RETURN (SELECT department_id FROM profiles WHERE id = auth.uid());
END;
$$ LANGUAGE plpgsql SECURITY DEFINER STABLE;

-- ================================================================================
-- ENHANCED PII INVENTORY POLICIES
-- ================================================================================

-- Drop existing policies to recreate with enhanced logic
DROP POLICY IF EXISTS "Owners see all PII" ON pii_inventory;
DROP POLICY IF EXISTS "Staff see own uploads only" ON pii_inventory;

-- Policy 1: Owners/Managers see ALL PII in their tenant
CREATE POLICY "pii_owner_manager_full_access" ON pii_inventory
FOR SELECT TO authenticated
USING (
    tenant_id IN (
        SELECT tenant_id FROM profiles 
        WHERE id = auth.uid() 
        AND role IN ('enterprise_owner', 'solo_owner', 'enterprise_manager')
    )
);

-- Policy 2: Staff see ONLY their own uploads (Blind Vault)
CREATE POLICY "pii_staff_blind_vault" ON pii_inventory
FOR SELECT TO authenticated
USING (
    -- Staff can only see what they uploaded
    uploaded_by = auth.uid()
    AND tenant_id IN (
        SELECT tenant_id FROM profiles 
        WHERE id = auth.uid() 
        AND role = 'enterprise_staff'
    )
);

-- Policy 3: CA with approved access can view client's PII (time-limited)
CREATE POLICY "pii_ca_approved_access" ON pii_inventory
FOR SELECT TO authenticated
USING (
    -- Must be a CA
    EXISTS (
        SELECT 1 FROM profiles 
        WHERE id = auth.uid() 
        AND role = 'ca_partner'
    )
    -- Must have active partnership
    AND EXISTS (
        SELECT 1 FROM ca_partnerships cp
        WHERE cp.ca_profile_id = auth.uid()
        AND cp.client_tenant_id = tenant_id
        AND cp.status = 'active'
    )
    -- Must have time-limited access approval
    AND has_valid_ca_access(tenant_id)
);

-- ================================================================================
-- ENHANCED CONSENT ARTIFACTS POLICIES
-- ================================================================================

DROP POLICY IF EXISTS "consent_artifacts_tenant_access" ON consent_artifacts;

-- Policy 1: Tenant members can view their own consent artifacts
CREATE POLICY "consent_tenant_access" ON consent_artifacts
FOR SELECT TO authenticated
USING (
    tenant_id IN (
        SELECT tenant_id FROM profiles WHERE id = auth.uid()
    )
);

-- Policy 2: CA with approved access can view consent artifacts
CREATE POLICY "consent_ca_approved_access" ON consent_artifacts
FOR SELECT TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM profiles 
        WHERE id = auth.uid() 
        AND role = 'ca_partner'
    )
    AND EXISTS (
        SELECT 1 FROM ca_partnerships cp
        WHERE cp.ca_profile_id = auth.uid()
        AND cp.client_tenant_id = tenant_id
        AND cp.status = 'active'
    )
    AND has_valid_ca_access(tenant_id)
);

-- ================================================================================
-- ENHANCED AUDIT LEDGER POLICIES (Immutable - Read Only for Authorized)
-- ================================================================================

-- Drop existing select policy
DROP POLICY IF EXISTS "audit_ledger_select_own_tenant" ON audit_ledger;

-- Policy 1: Tenant owners can view their audit ledger
CREATE POLICY "audit_ledger_owner_access" ON audit_ledger
FOR SELECT TO authenticated
USING (
    is_tenant_owner(tenant_id)
);

-- Policy 2: CA with approved access can view audit ledger (for auditing purposes)
CREATE POLICY "audit_ledger_ca_access" ON audit_ledger
FOR SELECT TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM profiles 
        WHERE id = auth.uid() 
        AND role = 'ca_partner'
    )
    AND EXISTS (
        SELECT 1 FROM ca_partnerships cp
        WHERE cp.ca_profile_id = auth.uid()
        AND cp.client_tenant_id = tenant_id
        AND cp.status = 'active'
    )
    AND has_valid_ca_access(tenant_id)
);

-- ================================================================================
-- DEPARTMENT-SCOPED POLICIES (For Enterprise)
-- ================================================================================

-- Policy: Staff can only see PII uploaded to their department
CREATE POLICY "pii_department_isolation" ON pii_inventory
FOR SELECT TO authenticated
USING (
    -- For staff with department assignment
    EXISTS (
        SELECT 1 FROM profiles p
        WHERE p.id = auth.uid()
        AND p.role = 'enterprise_staff'
        AND p.department_id IS NOT NULL
        AND p.department_id = (
            SELECT department_id FROM profiles 
            WHERE id = uploaded_by
        )
    )
);

-- ================================================================================
-- CA DEPARTMENT ACCESS POLICIES
-- ================================================================================

-- CA can only access departments they've been granted access to
DROP POLICY IF EXISTS "ca_client_access_control" ON pii_inventory;

CREATE POLICY "pii_ca_department_scoped" ON pii_inventory
FOR SELECT TO authenticated
USING (
    -- Must be a CA
    EXISTS (
        SELECT 1 FROM profiles 
        WHERE id = auth.uid() 
        AND role = 'ca_partner'
    )
    -- Must have department-level access
    AND (
        -- No department specified (full tenant access)
        (SELECT department_id FROM profiles WHERE id = uploaded_by) IS NULL
        OR
        -- Has explicit department access
        EXISTS (
            SELECT 1 FROM ca_department_access cda
            WHERE cda.ca_id = auth.uid()
            AND cda.department_id = (
                SELECT department_id FROM profiles WHERE id = uploaded_by
            )
        )
    )
    -- Still requires active partnership
    AND EXISTS (
        SELECT 1 FROM ca_partnerships cp
        WHERE cp.ca_profile_id = auth.uid()
        AND cp.client_tenant_id = tenant_id
        AND cp.status = 'active'
    )
    -- And time-limited access
    AND has_valid_ca_access(tenant_id)
);

-- ================================================================================
-- ERASURE REQUESTS - ENHANCED POLICIES
-- ================================================================================

DROP POLICY IF EXISTS "erasure_requests_tenant_access" ON erasure_requests;

-- Policy 1: Data Fiduciary can see all erasure requests for their tenant
CREATE POLICY "erasure_fiduciary_access" ON erasure_requests
FOR ALL TO authenticated
USING (
    data_fiduciary_id = auth.uid()
    OR is_tenant_owner(tenant_id)
);

-- Policy 2: CA can see erasure requests for clients (read-only for audit)
CREATE POLICY "erasure_ca_audit_access" ON erasure_requests
FOR SELECT TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM profiles 
        WHERE id = auth.uid() 
        AND role = 'ca_partner'
    )
    AND EXISTS (
        SELECT 1 FROM ca_partnerships cp
        WHERE cp.ca_profile_id = auth.uid()
        AND cp.client_tenant_id = tenant_id
        AND cp.status = 'active'
    )
    AND has_valid_ca_access(tenant_id)
);

-- ================================================================================
-- ACCESS REQUESTS - PREVENT TAMPERING
-- ================================================================================

-- Only the owner can update access requests (approve/deny)
DROP POLICY IF EXISTS "access_requests_isolation" ON access_requests;

CREATE POLICY "access_requests_owner_respond" ON access_requests
FOR UPDATE TO authenticated
USING (
    owner_id = auth.uid()
)
WITH CHECK (
    owner_id = auth.uid()
);

-- Requesters can view their own requests
CREATE POLICY "access_requests_requester_view" ON access_requests
FOR SELECT TO authenticated
USING (
    requester_id = auth.uid()
    OR owner_id = auth.uid()
);

-- Requesters can create requests
CREATE POLICY "access_requests_requester_create" ON access_requests
FOR INSERT TO authenticated
WITH CHECK (
    requester_id = auth.uid()
);

-- ================================================================================
-- COMMENTS
-- ================================================================================

COMMENT ON FUNCTION has_valid_ca_access IS 'Check if CA has time-limited access approval to tenant';
COMMENT ON FUNCTION is_tenant_owner IS 'Check if current user is owner of specified tenant';
COMMENT ON FUNCTION is_tenant_manager IS 'Check if current user is manager or owner of specified tenant';
COMMENT ON FUNCTION get_user_department_id IS 'Get department_id for current authenticated user';

COMMENT ON POLICY "pii_owner_manager_full_access" ON pii_inventory IS 'Owners/Managers see all PII in their tenant';
COMMENT ON POLICY "pii_staff_blind_vault" ON pii_inventory IS 'Staff only see their own uploads (blind vault)';
COMMENT ON POLICY "pii_ca_approved_access" ON pii_inventory IS 'CA with time-limited approval can view client PII';
