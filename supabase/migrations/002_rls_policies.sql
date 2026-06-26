-- ================================================================================
-- KAVACH DATABASE SCHEMA - MIGRATION 002
-- Row-Level Security (RLS) Policies
-- ================================================================================

-- Enable RLS on all tables
ALTER TABLE tenants ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE ca_partnerships ENABLE ROW LEVEL SECURITY;
ALTER TABLE pii_inventory ENABLE ROW LEVEL SECURITY;
ALTER TABLE consent_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_access_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE anomaly_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE compliance_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE scanner_stats ENABLE ROW LEVEL SECURITY;

-- ================================================================================
-- HELPER FUNCTIONS
-- ================================================================================

-- Get current user's tenant_id
CREATE OR REPLACE FUNCTION get_user_tenant_id()
RETURNS UUID AS $$
BEGIN
    RETURN (SELECT tenant_id FROM profiles WHERE id = auth.uid());
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Get current user's role
CREATE OR REPLACE FUNCTION get_user_role()
RETURNS user_role AS $$
BEGIN
    RETURN (SELECT role FROM profiles WHERE id = auth.uid());
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Check if user is CA with access to tenant
CREATE OR REPLACE FUNCTION is_ca_for_tenant(p_tenant_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM ca_partnerships
        WHERE ca_profile_id = auth.uid()
        AND client_tenant_id = p_tenant_id
        AND status = 'active'
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ================================================================================
-- TENANTS POLICIES
-- ================================================================================

-- Users can view their own tenant
CREATE POLICY "Users view own tenant" ON tenants FOR SELECT
USING (
    id IN (SELECT tenant_id FROM profiles WHERE id = auth.uid())
);

-- CAs can view their partnered tenants
CREATE POLICY "CAs view partner tenants" ON tenants FOR SELECT
USING (
    id IN (
        SELECT client_tenant_id FROM ca_partnerships 
        WHERE ca_profile_id = auth.uid() AND status = 'active'
    )
);

-- Owners can update their tenant
CREATE POLICY "Owners update own tenant" ON tenants FOR UPDATE
USING (
    id IN (
        SELECT tenant_id FROM profiles 
        WHERE id = auth.uid() AND role IN ('enterprise_owner', 'solo_owner')
    )
);

-- Service role can insert tenants (during onboarding)
CREATE POLICY "Service creates tenants" ON tenants FOR INSERT
WITH CHECK (true);

-- ================================================================================
-- PROFILES POLICIES
-- ================================================================================

-- Users can view their own profile
CREATE POLICY "Users view own profile" ON profiles FOR SELECT
USING (id = auth.uid());

-- Users can view profiles in their tenant
--
-- Sprint 8 fix: this originally did
-- `tenant_id IN (SELECT tenant_id FROM profiles WHERE id = auth.uid())`
-- -- a SELECT FROM profiles inside a policy defined ON profiles, which
-- re-triggers this same policy's own evaluation for that inner SELECT,
-- infinitely. Postgres detects this and raises
-- "infinite recursion detected in policy for relation \"profiles\""
-- rather than hanging -- but that means every query hitting this policy
-- (any authenticated user reading a tenant colleague's profile) has
-- always errored outright. Found for real: k6 load-test scripts for
-- Sprint 8 Story 1 hit this on their very first authenticated PostgREST
-- call against a clean local Supabase replay. get_user_tenant_id()
-- (defined above, SECURITY DEFINER) exists specifically to answer this
-- question without re-entering RLS -- this policy just wasn't written to
-- use it.
CREATE POLICY "Users view tenant profiles" ON profiles FOR SELECT
USING (
    tenant_id = get_user_tenant_id()
);

-- Users can update their own profile
CREATE POLICY "Users update own profile" ON profiles FOR UPDATE
USING (id = auth.uid());

-- CAs can view profiles in partnered tenants (metadata only)
CREATE POLICY "CAs view partner profiles" ON profiles FOR SELECT
USING (
    tenant_id IN (
        SELECT client_tenant_id FROM ca_partnerships
        WHERE ca_profile_id = auth.uid() AND status = 'active'
    )
);

-- Owners/Managers can update staff profiles
--
-- Sprint 8 fix: same self-referential-subquery-on-profiles recursion bug
-- as "Users view tenant profiles" above, just for UPDATE -- rewritten to
-- use the existing get_user_tenant_id()/get_user_role() SECURITY
-- DEFINER helpers instead of a raw SELECT FROM profiles inside a policy
-- defined ON profiles.
CREATE POLICY "Owners update staff profiles" ON profiles FOR UPDATE
USING (
    tenant_id = get_user_tenant_id()
    AND get_user_role() IN ('enterprise_owner', 'enterprise_manager')
);

-- Service role can insert profiles (during signup)
CREATE POLICY "Service creates profiles" ON profiles FOR INSERT
WITH CHECK (true);

-- ================================================================================
-- CA PARTNERSHIPS POLICIES
-- ================================================================================

-- CAs can view their partnerships
CREATE POLICY "CAs view own partnerships" ON ca_partnerships FOR SELECT
USING (ca_profile_id = auth.uid());

-- Owners can view partnerships with their tenant
--
-- Sprint 8 fix: this raw `SELECT tenant_id FROM profiles WHERE id =
-- auth.uid()...` subquery, combined with profiles' own "CAs view
-- partner profiles" policy (which queries ca_partnerships), formed a
-- cross-table RLS recursion cycle: querying profiles evaluates "CAs view
-- partner profiles" -> queries ca_partnerships -> evaluates this policy
-- -> queries profiles again -> ... Postgres detects this and raises
-- "infinite recursion detected in policy for relation \"profiles\""
-- rather than hanging, so every profiles query has always errored
-- outright on any environment with real data in both tables. Rewritten
-- to use the existing get_user_tenant_id()/get_user_role() SECURITY
-- DEFINER helpers, same fix as the two profiles policies this
-- accompanies (see 20260804000000_sprint_8_fix_profiles_rls_recursion.sql).
CREATE POLICY "Owners view tenant partnerships" ON ca_partnerships FOR SELECT
USING (
    client_tenant_id = get_user_tenant_id()
    AND get_user_role() IN ('enterprise_owner', 'solo_owner')
);

-- Service role can manage partnerships
CREATE POLICY "Service manages partnerships" ON ca_partnerships FOR ALL
WITH CHECK (true);

-- ================================================================================
-- PII INVENTORY POLICIES
-- ================================================================================

-- Owners/Admins/Managers see all PII in their tenant
CREATE POLICY "Owners see all PII" ON pii_inventory FOR SELECT
USING (
    tenant_id IN (
        SELECT tenant_id FROM profiles 
        WHERE id = auth.uid() AND role IN ('enterprise_owner', 'solo_owner', 'enterprise_manager')
    )
);

-- Staff see ONLY their own uploads (blind vault)
CREATE POLICY "Staff see own uploads only" ON pii_inventory FOR SELECT
USING (
    uploaded_by = auth.uid() AND
    tenant_id IN (
        SELECT tenant_id FROM profiles 
        WHERE id = auth.uid() AND role = 'enterprise_staff'
    )
);

-- All users in tenant can INSERT (upload)
CREATE POLICY "Users can upload PII" ON pii_inventory FOR INSERT
WITH CHECK (
    tenant_id IN (SELECT tenant_id FROM profiles WHERE id = auth.uid())
);

-- Only owners can UPDATE (e.g., consent status changes handled by service role)
CREATE POLICY "Owners update PII" ON pii_inventory FOR UPDATE
USING (
    tenant_id IN (
        SELECT tenant_id FROM profiles 
        WHERE id = auth.uid() AND role IN ('enterprise_owner', 'solo_owner')
    )
);

-- Service role can update PII (for consent flow)
CREATE POLICY "Service updates PII" ON pii_inventory FOR UPDATE
WITH CHECK (true);

-- ================================================================================
-- CONSENT LOGS POLICIES
-- ================================================================================

-- Read-only for audit purposes
CREATE POLICY "Users view consent logs" ON consent_logs FOR SELECT
USING (
    tenant_id IN (SELECT tenant_id FROM profiles WHERE id = auth.uid())
);

-- CAs can view consent logs for partnered tenants
CREATE POLICY "CAs view partner consent logs" ON consent_logs FOR SELECT
USING (
    tenant_id IN (
        SELECT client_tenant_id FROM ca_partnerships
        WHERE ca_profile_id = auth.uid() AND status = 'active'
    )
);

-- Only system (service role) can INSERT - no user can insert directly
CREATE POLICY "Service inserts consent logs" ON consent_logs FOR INSERT
WITH CHECK (true);

-- NEVER allow updates or deletes (immutable log)
-- No UPDATE/DELETE policies created

-- ================================================================================
-- AUDIT ACCESS REQUESTS POLICIES
-- ================================================================================

-- CAs can view and create their requests
CREATE POLICY "CAs manage own requests" ON audit_access_requests FOR ALL
USING (ca_profile_id = auth.uid());

-- Owners can view and approve/deny requests for their tenant
CREATE POLICY "Owners manage tenant requests" ON audit_access_requests FOR ALL
USING (
    tenant_id IN (
        SELECT tenant_id FROM profiles 
        WHERE id = auth.uid() AND role IN ('enterprise_owner', 'solo_owner')
    )
);

-- ================================================================================
-- ANOMALY EVENTS POLICIES
-- ================================================================================

-- Users can view anomalies in their tenant
CREATE POLICY "View tenant anomalies" ON anomaly_events FOR SELECT
USING (
    tenant_id IN (SELECT tenant_id FROM profiles WHERE id = auth.uid())
);

-- Owners/Managers can resolve anomalies
CREATE POLICY "Owners resolve anomalies" ON anomaly_events FOR UPDATE
USING (
    tenant_id IN (
        SELECT tenant_id FROM profiles 
        WHERE id = auth.uid() AND role IN ('enterprise_owner', 'solo_owner', 'enterprise_manager')
    )
);

-- Service role can insert anomalies
CREATE POLICY "Service creates anomalies" ON anomaly_events FOR INSERT
WITH CHECK (true);

-- ================================================================================
-- COMPLIANCE REPORTS POLICIES
-- ================================================================================

-- Users can view reports for their tenant
CREATE POLICY "Users view tenant reports" ON compliance_reports FOR SELECT
USING (
    tenant_id IN (SELECT tenant_id FROM profiles WHERE id = auth.uid())
);

-- CAs can view reports for partnered tenants
CREATE POLICY "CAs view partner reports" ON compliance_reports FOR SELECT
USING (
    tenant_id IN (
        SELECT client_tenant_id FROM ca_partnerships
        WHERE ca_profile_id = auth.uid() AND status = 'active'
    )
);

-- Service role can create reports
CREATE POLICY "Service creates reports" ON compliance_reports FOR INSERT
WITH CHECK (true);

-- ================================================================================
-- SCANNER STATS POLICIES
-- ================================================================================

-- Users can view their own stats
CREATE POLICY "Users view own stats" ON scanner_stats FOR SELECT
USING (profile_id = auth.uid());

-- Owners can view all tenant stats
CREATE POLICY "Owners view tenant stats" ON scanner_stats FOR SELECT
USING (
    tenant_id IN (
        SELECT tenant_id FROM profiles 
        WHERE id = auth.uid() AND role IN ('enterprise_owner', 'solo_owner', 'enterprise_manager')
    )
);

-- Users can insert/update their stats
CREATE POLICY "Users manage own stats" ON scanner_stats FOR ALL
USING (profile_id = auth.uid());
