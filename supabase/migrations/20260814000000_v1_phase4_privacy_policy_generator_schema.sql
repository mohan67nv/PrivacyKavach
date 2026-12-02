-- V1 Launch Readiness Phase 4 Story 4.1: schema support for the Privacy
-- Policy Generator.
--
-- DPDP Act 2023 (Section 5(1) notice requirements, Section 13 grievance
-- redressal) legally requires a privacy notice to name a Grievance
-- Officer with real contact details -- confirmed via a full schema
-- search that no table anywhere stores this per-tenant (grievance_tickets
-- stores incoming complaints FROM data principals, not the tenant's own
-- designated officer's identity). Added to tenant_settings alongside
-- the existing tenant-facing contact fields (display_name, logo_url,
-- contact_email), nullable -- a tenant without this filled in yet gets
-- a clear "not yet configured" placeholder in the generated policy
-- rather than fabricated contact details.
ALTER TABLE tenant_settings
  ADD COLUMN IF NOT EXISTS grievance_officer_name TEXT,
  ADD COLUMN IF NOT EXISTS grievance_officer_email TEXT,
  ADD COLUMN IF NOT EXISTS grievance_officer_phone TEXT;

-- Widen compliance_reports.report_type to allow persisting generated
-- privacy policies the same way ROPA reports already are.
ALTER TABLE compliance_reports DROP CONSTRAINT compliance_reports_report_type_check;

ALTER TABLE compliance_reports ADD CONSTRAINT compliance_reports_report_type_check CHECK (report_type IN (
    'monthly_certificate', 'ropa', 'dpia', 'breach_notification',
    'erasure_certificate', 'audit_report', 'compliance_summary',
    'privacy_policy'
));
