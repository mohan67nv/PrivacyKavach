-- Migration: Rights Workflow Decoupling (PK-BLG-008 & 009)
-- Separates DPDP Rights Requests from general Grievance Tickets to track statutory SLAs separately.

CREATE TABLE rights_requests (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    tenant_id uuid REFERENCES tenants(id) ON DELETE CASCADE,
    data_principal_phone text NOT NULL,
    right_type text NOT NULL CHECK (right_type IN ('access', 'correction', 'erasure')),
    status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'verified', 'in_progress', 'completed', 'rejected')),
    details jsonb DEFAULT '{}'::jsonb,
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now(),
    resolved_at timestamptz,
    resolved_by uuid REFERENCES auth.users(id)
);

CREATE TABLE verification_sessions (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    rights_request_id uuid REFERENCES rights_requests(id) ON DELETE CASCADE,
    otp_hash text NOT NULL,
    attempts int DEFAULT 0,
    expires_at timestamptz NOT NULL,
    created_at timestamptz DEFAULT now()
);

-- RLS for rights_requests
ALTER TABLE rights_requests ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Tenants can view their own rights requests"
ON rights_requests FOR SELECT
TO authenticated
USING (tenant_id = (SELECT tenant_id FROM profiles WHERE id = auth.uid()));

CREATE POLICY "Tenants can update their own rights requests"
ON rights_requests FOR UPDATE
TO authenticated
USING (tenant_id = (SELECT tenant_id FROM profiles WHERE id = auth.uid()));

-- Anyone (public) can insert a rights request via the Edge Function or Website
-- (Actually, the Edge Function uses Service Role to insert, so we don't need anon INSERT policy here)

-- RLS for verification_sessions
ALTER TABLE verification_sessions ENABLE ROW LEVEL SECURITY;

-- Edge Functions use the Service Role to manage verification_sessions. 
-- No public or authenticated user should ever have direct SELECT/INSERT/UPDATE access to OTP hashes.
