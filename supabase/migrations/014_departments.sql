-- ============================================
-- Enterprise Department Management System
-- DPDP 2026 Compliant - Multi-Tier Audit Logging
-- ============================================

-- Enterprise Departments Table
CREATE TABLE IF NOT EXISTS enterprise_departments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID REFERENCES tenants(id) NOT NULL,
    name TEXT NOT NULL,
    code TEXT UNIQUE NOT NULL,
    description TEXT,
    manager_id UUID REFERENCES profiles(id),
    wipe_policy_hours INTEGER DEFAULT 24,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- Index for tenant lookup
CREATE INDEX IF NOT EXISTS idx_departments_tenant ON enterprise_departments(tenant_id);

-- Department Invite Codes (for QR onboarding)
CREATE TABLE IF NOT EXISTS department_invite_codes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    department_id UUID REFERENCES enterprise_departments(id) ON DELETE CASCADE NOT NULL,
    code TEXT UNIQUE NOT NULL,
    qr_data TEXT, -- Encoded deep-link: kavach://onboard?token=XXX&dept=CODE
    expires_at TIMESTAMPTZ,
    max_uses INTEGER DEFAULT 100,
    uses_count INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_by UUID REFERENCES profiles(id),
    created_at TIMESTAMPTZ DEFAULT now()
);

-- Index for code lookup
CREATE INDEX IF NOT EXISTS idx_invite_codes_code ON department_invite_codes(code);
CREATE INDEX IF NOT EXISTS idx_invite_codes_department ON department_invite_codes(department_id);

-- Add department_id to profiles for staff categorization
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS department_id UUID REFERENCES enterprise_departments(id);

-- Add department_id to audit_logs for departmental tracking
ALTER TABLE audit_logs ADD COLUMN IF NOT EXISTS department_id UUID REFERENCES enterprise_departments(id);
ALTER TABLE audit_logs ADD COLUMN IF NOT EXISTS department_name TEXT;
ALTER TABLE audit_logs ADD COLUMN IF NOT EXISTS manager_approved_by UUID REFERENCES profiles(id);

-- ============================================
-- CA Department Scope (which departments CA can audit)
-- ============================================

CREATE TABLE IF NOT EXISTS ca_department_access (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    ca_id UUID REFERENCES profiles(id) NOT NULL,
    department_id UUID REFERENCES enterprise_departments(id) ON DELETE CASCADE NOT NULL,
    granted_by UUID REFERENCES profiles(id) NOT NULL,
    granted_at TIMESTAMPTZ DEFAULT now(),
    UNIQUE(ca_id, department_id)
);

-- Index for CA access lookup
CREATE INDEX IF NOT EXISTS idx_ca_dept_access_ca ON ca_department_access(ca_id);

-- ============================================
-- Row Level Security Policies
-- ============================================

ALTER TABLE enterprise_departments ENABLE ROW LEVEL SECURITY;
ALTER TABLE department_invite_codes ENABLE ROW LEVEL SECURITY;
ALTER TABLE ca_department_access ENABLE ROW LEVEL SECURITY;

-- Departments: Visible to tenant members
DROP POLICY IF EXISTS departments_tenant_policy ON enterprise_departments;
CREATE POLICY departments_tenant_policy ON enterprise_departments
    FOR SELECT
    USING (
        tenant_id IN (
            SELECT tenant_id FROM profiles WHERE id = auth.uid()
        )
    );

-- Invite codes: Visible to department members and admins
DROP POLICY IF EXISTS invite_codes_policy ON department_invite_codes;
CREATE POLICY invite_codes_policy ON department_invite_codes
    FOR SELECT
    USING (
        department_id IN (
            SELECT ed.id FROM enterprise_departments ed
            JOIN profiles p ON p.tenant_id = ed.tenant_id
            WHERE p.id = auth.uid() AND p.role IN ('enterprise_owner', 'enterprise_manager')
        )
    );

-- ============================================
-- Functions for Department Management
-- ============================================

-- Generate unique department code
CREATE OR REPLACE FUNCTION generate_department_code(p_tenant_id UUID, p_dept_name TEXT)
RETURNS TEXT AS $$
DECLARE
    v_prefix TEXT;
    v_counter INTEGER;
    v_code TEXT;
BEGIN
    -- Create prefix from department name (first 3-4 chars)
    v_prefix := UPPER(LEFT(REGEXP_REPLACE(p_dept_name, '[^A-Za-z]', '', 'g'), 4));
    
    -- Count existing departments with same prefix
    SELECT COUNT(*) + 1 INTO v_counter
    FROM enterprise_departments
    WHERE tenant_id = p_tenant_id AND code LIKE v_prefix || '-%';
    
    v_code := v_prefix || '-' || LPAD(v_counter::TEXT, 3, '0');
    RETURN v_code;
END;
$$ LANGUAGE plpgsql;

-- Create department with auto-generated code
CREATE OR REPLACE FUNCTION create_department(
    p_tenant_id UUID,
    p_name TEXT,
    p_description TEXT DEFAULT NULL,
    p_manager_id UUID DEFAULT NULL,
    p_wipe_hours INTEGER DEFAULT 24
)
RETURNS UUID AS $$
DECLARE
    v_code TEXT;
    v_dept_id UUID;
BEGIN
    v_code := generate_department_code(p_tenant_id, p_name);
    
    INSERT INTO enterprise_departments (tenant_id, name, code, description, manager_id, wipe_policy_hours)
    VALUES (p_tenant_id, p_name, v_code, p_description, p_manager_id, p_wipe_hours)
    RETURNING id INTO v_dept_id;
    
    RETURN v_dept_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Generate QR invite code for department
CREATE OR REPLACE FUNCTION generate_department_invite_code(
    p_department_id UUID,
    p_expires_hours INTEGER DEFAULT 24,
    p_max_uses INTEGER DEFAULT 100
)
RETURNS TEXT AS $$
DECLARE
    v_code TEXT;
    v_qr_data TEXT;
    v_dept_code TEXT;
BEGIN
    -- Get department code
    SELECT code INTO v_dept_code FROM enterprise_departments WHERE id = p_department_id;
    
    -- Generate unique code
    v_code := v_dept_code || '-' || UPPER(substr(md5(random()::text), 1, 6));
    
    -- Generate deep-link QR data
    v_qr_data := 'kavach://onboard?token=' || encode(gen_random_bytes(16), 'hex') || '&dept=' || v_code;
    
    INSERT INTO department_invite_codes (
        department_id, code, qr_data, expires_at, max_uses, created_by
    ) VALUES (
        p_department_id, v_code, v_qr_data,
        now() + (p_expires_hours || ' hours')::INTERVAL,
        p_max_uses, auth.uid()
    );
    
    RETURN v_code;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Onboard staff using invite code
CREATE OR REPLACE FUNCTION onboard_staff_with_code(
    p_user_id UUID,
    p_invite_code TEXT
)
RETURNS JSONB AS $$
DECLARE
    v_code RECORD;
    v_dept RECORD;
BEGIN
    -- Find invite code
    SELECT * INTO v_code FROM department_invite_codes
    WHERE code = p_invite_code AND is_active = true;
    
    IF NOT FOUND THEN
        RETURN jsonb_build_object('status', 'error', 'message', 'Invalid invite code');
    END IF;
    
    IF v_code.expires_at < now() THEN
        RETURN jsonb_build_object('status', 'error', 'message', 'Invite code has expired');
    END IF;
    
    IF v_code.uses_count >= v_code.max_uses THEN
        RETURN jsonb_build_object('status', 'error', 'message', 'Invite code usage limit reached');
    END IF;
    
    -- Get department details
    SELECT * INTO v_dept FROM enterprise_departments WHERE id = v_code.department_id;
    
    -- Update profile with department
    UPDATE profiles SET
        department_id = v_dept.id,
        tenant_id = v_dept.tenant_id,
        role = 'enterprise_staff',
        updated_at = now()
    WHERE id = p_user_id;
    
    -- Increment usage count
    UPDATE department_invite_codes SET uses_count = uses_count + 1 WHERE id = v_code.id;
    
    RETURN jsonb_build_object(
        'status', 'success',
        'department', v_dept.name,
        'department_code', v_dept.code,
        'wipe_policy_hours', v_dept.wipe_policy_hours
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Get department compliance stats
CREATE OR REPLACE FUNCTION get_department_stats(p_department_id UUID)
RETURNS JSONB AS $$
DECLARE
    v_stats JSONB;
BEGIN
    SELECT jsonb_build_object(
        'staff_count', (SELECT COUNT(*) FROM profiles WHERE department_id = p_department_id),
        'documents_vaulted', (SELECT COUNT(*) FROM vaulted_files WHERE department_id = p_department_id),
        'consents_granted', (SELECT COUNT(*) FROM consent_logs WHERE department_id = p_department_id AND status = 'granted'),
        'consents_pending', (SELECT COUNT(*) FROM consent_logs WHERE department_id = p_department_id AND status = 'pending'),
        'compliance_score', COALESCE(
            (SELECT AVG(compliance_score) FROM profiles WHERE department_id = p_department_id), 0
        )::INTEGER
    ) INTO v_stats;
    
    RETURN v_stats;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant CA access to specific department
CREATE OR REPLACE FUNCTION grant_ca_department_access(
    p_ca_id UUID,
    p_department_id UUID
)
RETURNS BOOLEAN AS $$
BEGIN
    INSERT INTO ca_department_access (ca_id, department_id, granted_by)
    VALUES (p_ca_id, p_department_id, auth.uid())
    ON CONFLICT (ca_id, department_id) DO NOTHING;
    
    RETURN TRUE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Get anonymized staff name for CA view
CREATE OR REPLACE FUNCTION get_anonymized_staff_name(p_profile_id UUID)
RETURNS TEXT AS $$
DECLARE
    v_anon TEXT;
BEGIN
    SELECT 'Employee_' || ROW_NUMBER() OVER (ORDER BY created_at)
    INTO v_anon
    FROM profiles
    WHERE id = p_profile_id;
    
    RETURN COALESCE(v_anon, 'Employee_Unknown');
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
