-- ================================================================================
-- KAVACH DATABASE SCHEMA - MIGRATION 004
-- Database Views for Analytics
-- ================================================================================

-- ================================================================================
-- CA CLIENT OVERVIEW (Aggregated data only - no raw PII)
-- ================================================================================

CREATE OR REPLACE VIEW ca_client_overview AS
SELECT 
    cp.ca_profile_id,
    t.id AS tenant_id,
    t.business_name,
    t.industry,
    t.compliance_score,
    t.total_pii_vaulted,
    t.total_consents_collected,
    t.subscription_plan,
    t.subscription_status,
    t.updated_at AS last_activity,
    t.created_at AS onboarded_at,
    (
        SELECT COUNT(*) 
        FROM pii_inventory pi 
        WHERE pi.tenant_id = t.id AND pi.consent_status = 'pending'
    ) AS pending_consents,
    (
        SELECT COUNT(*) 
        FROM anomaly_events ae 
        WHERE ae.tenant_id = t.id AND ae.resolved = FALSE
    ) AS unresolved_anomalies,
    (
        SELECT COUNT(*) 
        FROM profiles p 
        WHERE p.tenant_id = t.id AND p.is_active = TRUE
    ) AS active_users
FROM ca_partnerships cp
JOIN tenants t ON t.id = cp.client_tenant_id
WHERE cp.status = 'active';

-- ================================================================================
-- ENTERPRISE STAFF ACTIVITY
-- ================================================================================

CREATE OR REPLACE VIEW enterprise_staff_activity AS
SELECT 
    p.id AS profile_id,
    p.tenant_id,
    p.full_name,
    p.role,
    p.department,
    p.last_active_at,
    p.device_id,
    p.app_version,
    (
        SELECT COUNT(*) 
        FROM pii_inventory pi 
        WHERE pi.uploaded_by = p.id
    ) AS documents_uploaded,
    (
        SELECT COUNT(*) 
        FROM pii_inventory pi 
        WHERE pi.uploaded_by = p.id 
        AND pi.created_at > NOW() - INTERVAL '7 days'
    ) AS uploads_last_7_days,
    (
        SELECT COUNT(*) 
        FROM anomaly_events ae 
        WHERE ae.profile_id = p.id AND ae.resolved = FALSE
    ) AS unresolved_anomalies,
    CASE 
        WHEN (
            SELECT COUNT(*) 
            FROM anomaly_events ae 
            WHERE ae.profile_id = p.id AND ae.resolved = FALSE
        ) = 0 THEN 'low'
        WHEN (
            SELECT COUNT(*) 
            FROM anomaly_events ae 
            WHERE ae.profile_id = p.id AND ae.resolved = FALSE
        ) < 3 THEN 'medium'
        ELSE 'high'
    END AS risk_level
FROM profiles p
WHERE p.role = 'enterprise_staff' AND p.is_active = TRUE;

-- ================================================================================
-- INDUSTRY COMPLIANCE BENCHMARKS
-- ================================================================================

CREATE OR REPLACE VIEW industry_compliance_benchmarks AS
SELECT 
    industry,
    COUNT(*) AS tenant_count,
    ROUND(AVG(compliance_score), 2) AS avg_compliance,
    MIN(compliance_score) AS min_compliance,
    MAX(compliance_score) AS max_compliance,
    PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY compliance_score) AS median_compliance,
    SUM(total_pii_vaulted) AS total_documents_protected,
    SUM(total_consents_collected) AS total_consents
FROM tenants
WHERE is_active = TRUE
GROUP BY industry;

-- ================================================================================
-- TENANT DASHBOARD STATS
-- ================================================================================

CREATE OR REPLACE VIEW tenant_dashboard_stats AS
SELECT 
    t.id AS tenant_id,
    t.compliance_score,
    t.total_pii_vaulted,
    t.total_consents_collected,
    (
        SELECT COUNT(*) 
        FROM pii_inventory pi 
        WHERE pi.tenant_id = t.id 
        AND pi.consent_status = 'pending'
    ) AS pending_consents,
    (
        SELECT COUNT(*) 
        FROM pii_inventory pi 
        WHERE pi.tenant_id = t.id 
        AND pi.consent_status = 'granted'
    ) AS granted_consents,
    (
        SELECT COUNT(*) 
        FROM anomaly_events ae 
        WHERE ae.tenant_id = t.id 
        AND ae.resolved = FALSE
    ) AS active_alerts,
    (
        SELECT COUNT(*) 
        FROM profiles p 
        WHERE p.tenant_id = t.id 
        AND p.is_active = TRUE
    ) AS team_members,
    (
        SELECT COALESCE(SUM(total_files_scanned), 0)
        FROM scanner_stats ss
        WHERE ss.tenant_id = t.id
        AND ss.stat_date = CURRENT_DATE
    ) AS files_scanned_today,
    (
        SELECT COALESCE(SUM(total_pii_detected), 0)
        FROM scanner_stats ss
        WHERE ss.tenant_id = t.id
        AND ss.stat_date = CURRENT_DATE
    ) AS pii_detected_today
FROM tenants t
WHERE t.is_active = TRUE;

-- ================================================================================
-- RECENT PII ACTIVITY (Last 7 days summary)
-- ================================================================================

CREATE OR REPLACE VIEW recent_pii_activity AS
SELECT 
    pi.tenant_id,
    DATE(pi.created_at) AS activity_date,
    COUNT(*) AS total_documents,
    SUM(CASE WHEN pi.document_type = 'aadhaar' THEN 1 ELSE 0 END) AS aadhaar_count,
    SUM(CASE WHEN pi.document_type = 'pan' THEN 1 ELSE 0 END) AS pan_count,
    SUM(CASE WHEN pi.document_type = 'passport' THEN 1 ELSE 0 END) AS passport_count,
    SUM(CASE WHEN pi.document_type = 'bank_statement' THEN 1 ELSE 0 END) AS bank_statement_count,
    SUM(CASE WHEN pi.document_type = 'medical_report' THEN 1 ELSE 0 END) AS medical_report_count,
    SUM(CASE WHEN pi.file_source = 'whatsapp' OR pi.file_source = 'whatsapp_business' THEN 1 ELSE 0 END) AS from_whatsapp,
    SUM(CASE WHEN pi.file_source = 'camera' THEN 1 ELSE 0 END) AS from_camera,
    SUM(CASE WHEN pi.file_source = 'downloads' THEN 1 ELSE 0 END) AS from_downloads
FROM pii_inventory pi
WHERE pi.created_at > NOW() - INTERVAL '7 days'
AND pi.deleted_at IS NULL
GROUP BY pi.tenant_id, DATE(pi.created_at)
ORDER BY activity_date DESC;

-- ================================================================================
-- ANOMALY SUMMARY BY TYPE
-- ================================================================================

CREATE OR REPLACE VIEW anomaly_summary_by_type AS
SELECT 
    tenant_id,
    anomaly_type,
    severity,
    COUNT(*) AS total_count,
    SUM(CASE WHEN resolved = FALSE THEN 1 ELSE 0 END) AS unresolved_count,
    MAX(created_at) AS last_occurrence
FROM anomaly_events
GROUP BY tenant_id, anomaly_type, severity;

-- ================================================================================
-- CONSENT TIMELINE (for audit)
-- ================================================================================

CREATE OR REPLACE VIEW consent_timeline AS
SELECT 
    cl.tenant_id,
    cl.pii_inventory_id,
    cl.action,
    cl.created_at,
    cl.consent_method,
    cl.language_code,
    cl.log_hash_sha256,
    cl.previous_log_hash,
    pi.document_type,
    pi.file_source
FROM consent_logs cl
LEFT JOIN pii_inventory pi ON pi.id = cl.pii_inventory_id
ORDER BY cl.created_at DESC;
