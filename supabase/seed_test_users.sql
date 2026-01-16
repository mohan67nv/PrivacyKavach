-- ============================================
-- Test Users Setup Script for Kavach V2
-- Run this in Supabase SQL Editor
-- ============================================

-- First, create a test tenant
INSERT INTO tenants (
    id,
    gstin,
    business_name,
    industry,
    onboarding_type,
    primary_phone,
    primary_email,
    city,
    state,
    subscription_plan,
    subscription_status
) VALUES (
    '00000000-0000-0000-0000-000000000001',
    'TEST0000000001',
    'Test CA Firm',
    'ca_firm',
    'ca_led',
    '9999999999',
    'test@kavach.app',
    'Bangalore',
    'Karnataka',
    'enterprise',
    'active'
) ON CONFLICT (id) DO NOTHING;

-- Create second tenant for business owner
INSERT INTO tenants (
    id,
    gstin,
    business_name,
    industry,
    onboarding_type,
    primary_phone,
    primary_email,
    city,
    state,
    subscription_plan,
    subscription_status
) VALUES (
    '00000000-0000-0000-0000-000000000002',
    'TEST0000000002',
    'Test Business Owner Co',
    'diagnostic_lab',
    'self',
    '8888888888',
    'owner@kavach.app',
    'Mumbai',
    'Maharashtra',
    'partner',
    'active'
) ON CONFLICT (id) DO NOTHING;

-- ============================================
-- NOTE: Users must be created via Supabase Auth
-- 
-- Go to Supabase Dashboard > Authentication > Users
-- Click "Add User" and create these test users:
--
-- 1. CA Partner:
--    Email: ca@test.com
--    Password: test123
--
-- 2. Staff Admin:
--    Email: staff-admin@test.com
--    Password: test123
--
-- 3. Staff Editor:
--    Email: staff-editor@test.com
--    Password: test123
--
-- 4. Staff Viewer:
--    Email: staff-viewer@test.com
--    Password: test123
--
-- 5. Business Owner:
--    Email: owner@test.com
--    Password: test123
--
-- After creating users, run this script to set up profiles
-- ============================================

-- Function to set up test profiles after users are created
-- Call this after creating users in Auth dashboard
CREATE OR REPLACE FUNCTION setup_test_profiles()
RETURNS TEXT AS $$
DECLARE
    v_ca_id UUID;
    v_staff_admin_id UUID;
    v_staff_editor_id UUID;
    v_staff_viewer_id UUID;
    v_owner_id UUID;
BEGIN
    -- Get user IDs from auth.users
    SELECT id INTO v_ca_id FROM auth.users WHERE email = 'ca@test.com';
    SELECT id INTO v_staff_admin_id FROM auth.users WHERE email = 'staff-admin@test.com';
    SELECT id INTO v_staff_editor_id FROM auth.users WHERE email = 'staff-editor@test.com';
    SELECT id INTO v_staff_viewer_id FROM auth.users WHERE email = 'staff-viewer@test.com';
    SELECT id INTO v_owner_id FROM auth.users WHERE email = 'owner@test.com';
    
    -- Create CA Partner profile
    IF v_ca_id IS NOT NULL THEN
        INSERT INTO profiles (id, tenant_id, phone, full_name, email, role, permissions)
        VALUES (
            v_ca_id,
            '00000000-0000-0000-0000-000000000001',
            '9999999999',
            'Test CA Partner',
            'ca@test.com',
            'ca_partner',
            '{"can_view_vault": true, "can_delete": true, "can_approve_audit": true, "can_manage_team": true, "can_view_analytics": true}'::jsonb
        ) ON CONFLICT (id) DO UPDATE SET
            role = 'ca_partner',
            permissions = '{"can_view_vault": true, "can_delete": true, "can_approve_audit": true, "can_manage_team": true, "can_view_analytics": true}'::jsonb;
    END IF;
    
    -- Create Staff Admin profile
    IF v_staff_admin_id IS NOT NULL THEN
        INSERT INTO profiles (id, tenant_id, phone, full_name, email, role, permissions)
        VALUES (
            v_staff_admin_id,
            '00000000-0000-0000-0000-000000000001',
            '9999999998',
            'Test Staff Admin',
            'staff-admin@test.com',
            'enterprise_manager',
            '{"can_view_vault": true, "can_delete": false, "can_approve_audit": false, "can_manage_team": true, "can_view_analytics": true}'::jsonb
        ) ON CONFLICT (id) DO UPDATE SET
            role = 'enterprise_manager',
            permissions = '{"can_view_vault": true, "can_delete": false, "can_approve_audit": false, "can_manage_team": true, "can_view_analytics": true}'::jsonb;
    END IF;
    
    -- Create Staff Editor profile
    IF v_staff_editor_id IS NOT NULL THEN
        INSERT INTO profiles (id, tenant_id, phone, full_name, email, role, permissions)
        VALUES (
            v_staff_editor_id,
            '00000000-0000-0000-0000-000000000001',
            '9999999997',
            'Test Staff Editor',
            'staff-editor@test.com',
            'enterprise_staff',
            '{"can_view_vault": true, "can_delete": false, "can_approve_audit": false, "can_manage_team": false, "can_view_analytics": false}'::jsonb
        ) ON CONFLICT (id) DO UPDATE SET
            role = 'enterprise_staff',
            permissions = '{"can_view_vault": true, "can_delete": false, "can_approve_audit": false, "can_manage_team": false, "can_view_analytics": false}'::jsonb;
    END IF;
    
    -- Create Staff Viewer profile
    IF v_staff_viewer_id IS NOT NULL THEN
        INSERT INTO profiles (id, tenant_id, phone, full_name, email, role, permissions)
        VALUES (
            v_staff_viewer_id,
            '00000000-0000-0000-0000-000000000001',
            '9999999996',
            'Test Staff Viewer',
            'staff-viewer@test.com',
            'enterprise_staff',
            '{"can_view_vault": false, "can_delete": false, "can_approve_audit": false, "can_manage_team": false, "can_view_analytics": false}'::jsonb
        ) ON CONFLICT (id) DO UPDATE SET
            role = 'enterprise_staff',
            permissions = '{"can_view_vault": false, "can_delete": false, "can_approve_audit": false, "can_manage_team": false, "can_view_analytics": false}'::jsonb;
    END IF;
    
    -- Create Business Owner profile
    IF v_owner_id IS NOT NULL THEN
        INSERT INTO profiles (id, tenant_id, phone, full_name, email, role, permissions)
        VALUES (
            v_owner_id,
            '00000000-0000-0000-0000-000000000002',
            '8888888888',
            'Test Business Owner',
            'owner@test.com',
            'enterprise_owner',
            '{"can_view_vault": true, "can_delete": true, "can_approve_audit": true, "can_manage_team": true, "can_view_analytics": true}'::jsonb
        ) ON CONFLICT (id) DO UPDATE SET
            role = 'enterprise_owner',
            permissions = '{"can_view_vault": true, "can_delete": true, "can_approve_audit": true, "can_manage_team": true, "can_view_analytics": true}'::jsonb;
    END IF;
    
    -- Link CA to business owner's tenant via ca_partnerships
    IF v_ca_id IS NOT NULL THEN
        INSERT INTO ca_partnerships (ca_profile_id, client_tenant_id, status)
        VALUES (v_ca_id, '00000000-0000-0000-0000-000000000002', 'active')
        ON CONFLICT (ca_profile_id, client_tenant_id) DO NOTHING;
    END IF;
    
    RETURN 'Test profiles setup complete!';
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Run tenant setup immediately
-- The profile setup will be run after creating users in Auth dashboard
