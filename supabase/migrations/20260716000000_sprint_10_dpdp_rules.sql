-- Migration: 20260716000000_sprint_10_dpdp_rules.sql

CREATE TABLE IF NOT EXISTS public.dpdp_rules (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    code TEXT NOT NULL UNIQUE,
    obligation_id UUID REFERENCES public.dpdp_obligations(id) ON DELETE SET NULL,
    title TEXT NOT NULL,
    condition_description TEXT,
    condition_type TEXT NOT NULL, -- 'evidence_missing' | 'consent_missing' | 'retention_exceeded' | 'dpa_missing' | 'sla_overdue' | 'children_consent_missing'
    condition_config JSONB,
    severity TEXT NOT NULL CHECK (severity IN ('critical', 'high', 'medium', 'low')),
    violation_message_template TEXT NOT NULL,
    remediation_template TEXT,
    is_active BOOLEAN DEFAULT true,
    version INT DEFAULT 1,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- RLS
ALTER TABLE public.dpdp_rules ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view active rules" ON public.dpdp_rules
    FOR SELECT USING (is_active = true);

-- Seed 10 Core Rules
INSERT INTO public.dpdp_rules (code, title, condition_description, condition_type, condition_config, severity, violation_message_template, remediation_template)
VALUES
    ('DPDP-S4-01', 'Lawful processing', 'No processing without lawful purpose defined', 'purpose_missing', '{}', 'critical', 'Data processed without a defined lawful purpose.', 'Define a lawful purpose in Processing Activities.'),
    ('DPDP-S6-01', 'Consent', 'Personal data processed without consent AND age > 24h', 'consent_missing', '{"grace_hours": 24}', 'critical', '{{count}} records processed without consent.', 'Collect consent for unconsented records.'),
    ('DPDP-S6-02', 'Consent expired', 'Consent expired and not renewed', 'consent_expired', '{}', 'high', '{{count}} records have expired consent.', 'Renew consent for expired records.'),
    ('DPDP-S8-01', 'Data retained beyond retention_until', 'Data retained beyond retention_until', 'retention_exceeded', '{}', 'high', '{{count}} documents have expired retention periods.', 'Delete expired documents.'),
    ('DPDP-S8-02', 'Retention period undefined', 'Retention period not defined for data category', 'retention_undefined', '{}', 'medium', 'Retention period not defined for processing activities.', 'Set retention periods in Processing Activities.'),
    ('DPDP-S11-01', 'Erasure request not fulfilled', 'Erasure request not fulfilled within 7 days', 'sla_overdue', '{"days": 7, "type": "erasure"}', 'high', '{{count}} erasure requests are overdue.', 'Fulfill overdue erasure requests.'),
    ('DPDP-S12-01', 'Grievance not resolved', 'Grievance not resolved within 30 days', 'sla_overdue', '{"days": 30, "type": "grievance"}', 'high', '{{count}} grievances are overdue.', 'Resolve overdue grievances.'),
    ('DPDP-S9-01', 'Correction request not fulfilled', 'Correction request not fulfilled within 7 days', 'sla_overdue', '{"days": 7, "type": "correction"}', 'medium', '{{count}} correction requests are overdue.', 'Fulfill overdue correction requests.'),
    ('DPDP-S17-01', 'Children data', 'Children''s data processed without guardian consent', 'children_consent_missing', '{}', 'critical', '{{count}} records of children processed without verifiable guardian consent.', 'Obtain guardian consent for minors.'),
    ('DPDP-VENDOR-01', 'Vendor processing personal data without signed DPA', 'Vendor processing personal data without signed DPA', 'dpa_missing', '{}', 'critical', 'Missing DPA for {{count}} vendors.', 'Sign DPA with vendors.')
ON CONFLICT (code) DO NOTHING;

-- Map rules to obligations where possible
UPDATE public.dpdp_rules r
SET obligation_id = o.id
FROM public.dpdp_obligations o
WHERE (r.code = 'DPDP-S8-01' AND o.code = 'DPDP-8-RETENTION')
   OR (r.code = 'DPDP-S11-01' AND o.code = 'DPDP-11-ERASURE')
   OR (r.code = 'DPDP-S12-01' AND o.code = 'DPDP-12-GRIEVANCE')
   OR (r.code = 'DPDP-S17-01' AND o.code = 'DPDP-17-CHILDREN');
