-- ================================================================================
-- KAVACH DATABASE SCHEMA - MIGRATION 001
-- Initial Schema: Core Tables
-- ================================================================================

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ================================================================================
-- ENUM TYPES
-- ================================================================================

-- Industries (13 target markets)
CREATE TYPE industry_type AS ENUM (
    'diagnostic_lab',      -- Pathology labs
    'hospital',            -- Clinics, hospitals
    'real_estate',         -- Property dealers
    'visa_agent',          -- Travel agents
    'coaching_center',     -- Tuition classes
    'jewelry',             -- Jewelers (KYC heavy)
    'nbfc',                -- Microfinance
    'ecommerce',           -- Online stores
    'ca_firm',             -- Chartered Accountants
    'marriage_bureau',     -- Matchmaking
    'school',              -- Educational institutions
    'finance_company',     -- Loan providers
    'automotive',          -- Car dealerships
    'other'
);

-- User roles with hierarchy
CREATE TYPE user_role AS ENUM (
    'super_admin',         -- Kavach team only (platform-wide analytics)
    'ca_partner',          -- CA managing multiple clients
    'enterprise_owner',    -- Business owner with staff
    'enterprise_manager',  -- Department manager
    'enterprise_staff',    -- Regular employee (blind vault only)
    'solo_owner'           -- Self-onboarded individual
);

-- Onboarding paths
CREATE TYPE onboarding_type AS ENUM (
    'self',                -- Self-onboarded
    'ca_led',              -- Via CA partner
    'direct_enterprise'    -- Direct enterprise signup
);

-- PII document types Kavach detects
CREATE TYPE pii_document_type AS ENUM (
    'aadhaar',
    'pan', 
    'passport',
    'voter_id',
    'driving_license',
    'bank_statement',
    'medical_report',
    'insurance_card',
    'student_id',
    'biodata',
    'address_proof',
    'income_proof',
    'phone_number',
    'email_address',
    'bulk_pii_list',       -- Excel/CSV with multiple PII records
    'other'
);

-- Where file came from (full-spectrum scanning)
CREATE TYPE file_source AS ENUM (
    'whatsapp',
    'whatsapp_business',
    'whatsapp_documents',
    'camera',
    'screenshots',
    'gallery',             -- Personal gallery (toggle-controlled)
    'downloads',
    'email_attachment',
    'manual_upload'
);

-- Consent states
CREATE TYPE consent_status AS ENUM (
    'pending',
    'granted',
    'denied',
    'expired',
    'revoked'
);

-- Security anomaly types
CREATE TYPE anomaly_type AS ENUM (
    'screenshot_attempt',
    'screen_recording_attempt',
    'unauthorized_access',
    'bulk_download_attempt',
    'suspicious_deletion',
    'device_compromised',
    'root_detected',
    'unusual_location',
    'multiple_devices'
);

-- Severity levels
CREATE TYPE severity_level AS ENUM ('low', 'medium', 'high', 'critical');

-- ================================================================================
-- CORE TABLES
-- ================================================================================

-- TENANTS TABLE (Businesses)
CREATE TABLE tenants (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    gstin VARCHAR(15) UNIQUE,
    business_name VARCHAR(255) NOT NULL,
    industry industry_type NOT NULL,
    onboarding_type onboarding_type NOT NULL DEFAULT 'self',
    
    -- Contact
    primary_phone VARCHAR(15) NOT NULL,
    primary_email VARCHAR(255) NOT NULL,
    city VARCHAR(100),
    state VARCHAR(100),
    pincode VARCHAR(10),
    
    -- Subscription
    subscription_plan VARCHAR(20) DEFAULT 'solo' CHECK (subscription_plan IN (
        'solo', 'partner', 'enterprise'
    )),
    subscription_status VARCHAR(20) DEFAULT 'trial',
    subscription_expires_at TIMESTAMPTZ,
    
    -- Compliance Metrics
    compliance_score DECIMAL(5,2) DEFAULT 0.00 CHECK (compliance_score BETWEEN 0 AND 100),
    total_pii_vaulted INTEGER DEFAULT 0,
    total_consents_collected INTEGER DEFAULT 0,
    
    -- Security
    encryption_key_id VARCHAR(255),
    s3_prefix VARCHAR(255),
    
    -- Scanner Settings (industry-specific)
    detection_threshold DECIMAL(3,2) DEFAULT 0.80,
    auto_vault_enabled BOOLEAN DEFAULT true,
    gallery_scan_enabled BOOLEAN DEFAULT false,  -- User toggle for personal gallery
    
    -- Timestamps
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    is_active BOOLEAN DEFAULT true
);

-- PROFILES TABLE (Users: Owners, Staff, CAs)
CREATE TABLE profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE,
    
    -- Basic Info
    phone VARCHAR(15) NOT NULL,
    full_name VARCHAR(255),
    email VARCHAR(255),
    avatar_url VARCHAR(500),
    
    -- Role & Permissions
    role user_role NOT NULL,
    department VARCHAR(100),  -- For enterprise: Reception, Lab, Billing, etc.
    permissions JSONB DEFAULT '{
        "can_view_vault": false, 
        "can_delete": false, 
        "can_approve_audit": false,
        "can_manage_team": false,
        "can_view_analytics": false
    }',
    
    -- Device & Notifications
    device_id VARCHAR(255),
    fcm_token VARCHAR(500),
    app_version VARCHAR(20),
    
    -- Security
    biometric_enabled BOOLEAN DEFAULT false,
    last_login TIMESTAMPTZ,
    last_active_at TIMESTAMPTZ,
    
    -- CA-specific
    ca_license_number VARCHAR(50),
    
    -- Timestamps
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    is_active BOOLEAN DEFAULT true
);

-- CA PARTNERSHIPS TABLE (Links CAs to their clients)
CREATE TABLE ca_partnerships (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    ca_profile_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    client_tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    
    -- Partnership Details
    commission_rate DECIMAL(5,2) DEFAULT 15.00,
    status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('pending', 'active', 'suspended', 'terminated')),
    
    -- Invitation
    invite_code VARCHAR(50) UNIQUE,
    invited_at TIMESTAMPTZ DEFAULT NOW(),
    accepted_at TIMESTAMPTZ,
    
    -- Timestamps
    created_at TIMESTAMPTZ DEFAULT NOW(),
    
    UNIQUE(ca_profile_id, client_tenant_id)
);

-- PII INVENTORY TABLE (Metadata only - NO raw PII stored here!)
CREATE TABLE pii_inventory (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    uploaded_by UUID NOT NULL REFERENCES profiles(id),
    
    -- Document Classification
    document_type pii_document_type NOT NULL,
    file_source file_source NOT NULL,
    original_filename VARCHAR(255),
    
    -- File Details
    file_size_bytes BIGINT,
    file_hash_sha256 VARCHAR(64) NOT NULL,
    
    -- Storage
    s3_key VARCHAR(512) NOT NULL,
    encryption_iv VARCHAR(48),  -- Nonce for ChaCha20
    
    -- AI Detection
    ai_confidence DECIMAL(3,2),
    ai_model_version VARCHAR(20),
    
    -- For Excel/CSV: bulk PII detection
    pii_count INTEGER DEFAULT 1,
    detected_column VARCHAR(100),
    
    -- Consent
    consent_status consent_status DEFAULT 'pending',
    consent_requested_at TIMESTAMPTZ,
    consent_responded_at TIMESTAMPTZ,
    data_principal_phone VARCHAR(15),  -- Customer's phone (hashed)
    
    -- Lifecycle
    is_vaulted BOOLEAN DEFAULT true,
    is_local_deleted BOOLEAN DEFAULT false,
    local_deleted_at TIMESTAMPTZ,
    retention_until TIMESTAMPTZ,
    deleted_at TIMESTAMPTZ,  -- For erasure requests
    
    -- Timestamps
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    
    -- Prevent duplicates within tenant
    UNIQUE(tenant_id, file_hash_sha256)
);

-- CONSENT LOGS TABLE (Immutable audit trail with hash chain)
CREATE TABLE consent_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id UUID NOT NULL REFERENCES tenants(id),
    pii_inventory_id UUID REFERENCES pii_inventory(id),
    
    -- Audit Trail
    data_principal_phone_hash VARCHAR(64) NOT NULL,
    action VARCHAR(50) NOT NULL CHECK (action IN (
        'pii_detected_and_vaulted',
        'consent_requested',
        'consent_granted',
        'consent_denied',
        'consent_withdrawn',
        'data_accessed',
        'data_deleted',
        'erasure_requested',
        'erasure_completed',
        'audit_access_granted',
        'audit_access_denied'
    )),
    
    -- Actor
    actor_id UUID REFERENCES profiles(id),
    actor_role user_role,
    
    -- Context
    ip_address INET,
    device_id VARCHAR(255),
    device_info JSONB,
    consent_method VARCHAR(50),  -- 'whatsapp', 'in_app', 'web'
    consent_version VARCHAR(10),
    language_code VARCHAR(5),
    
    -- Hash Chain (blockchain-like integrity)
    log_hash_sha256 VARCHAR(64) NOT NULL,
    previous_log_hash VARCHAR(64),
    
    -- Timestamp (immutable)
    created_at TIMESTAMPTZ DEFAULT NOW()
    
    -- NOTE: No UPDATE or DELETE allowed on this table!
);

-- AUDIT ACCESS REQUESTS TABLE (CA requesting to view documents)
CREATE TABLE audit_access_requests (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    ca_profile_id UUID NOT NULL REFERENCES profiles(id),
    tenant_id UUID NOT NULL REFERENCES tenants(id),
    pii_inventory_id UUID REFERENCES pii_inventory(id),
    
    -- Request
    reason TEXT NOT NULL,
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN (
        'pending', 'approved', 'denied', 'expired'
    )),
    
    -- Approval
    approved_by UUID REFERENCES profiles(id),
    approved_at TIMESTAMPTZ,
    biometric_verified BOOLEAN DEFAULT false,
    
    -- Access Window
    access_expires_at TIMESTAMPTZ,
    accessed_at TIMESTAMPTZ,
    
    -- Timestamps
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ANOMALY EVENTS TABLE (Security incidents)
CREATE TABLE anomaly_events (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    profile_id UUID REFERENCES profiles(id),
    
    -- Event Details
    anomaly_type anomaly_type NOT NULL,
    severity severity_level NOT NULL,
    description TEXT,
    details JSONB,
    
    -- Context
    file_involved UUID REFERENCES pii_inventory(id),
    device_id VARCHAR(255),
    ip_address INET,
    
    -- Resolution
    resolved BOOLEAN DEFAULT false,
    resolved_by UUID REFERENCES profiles(id),
    resolved_at TIMESTAMPTZ,
    resolution_notes TEXT,
    
    -- Timestamps
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- COMPLIANCE REPORTS TABLE (Generated reports)
CREATE TABLE compliance_reports (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id UUID NOT NULL REFERENCES tenants(id),
    
    -- Report Type
    report_type VARCHAR(30) NOT NULL CHECK (report_type IN (
        'monthly_certificate', 'ropa', 'dpia', 'breach_notification',
        'erasure_certificate', 'audit_report', 'compliance_summary'
    )),
    
    -- Period
    report_period_start DATE,
    report_period_end DATE,
    
    -- Content
    report_data JSONB,
    pdf_s3_key VARCHAR(512),
    
    -- Signatures
    generated_by UUID REFERENCES profiles(id),
    signed_by UUID REFERENCES profiles(id),
    signature_hash VARCHAR(64),
    
    -- Timestamps
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- SCANNER STATS TABLE (Per-device daily statistics)
CREATE TABLE scanner_stats (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id UUID NOT NULL REFERENCES tenants(id),
    profile_id UUID NOT NULL REFERENCES profiles(id),
    device_id VARCHAR(255) NOT NULL,
    
    -- Date
    stat_date DATE NOT NULL DEFAULT CURRENT_DATE,
    
    -- Counts by source
    whatsapp_scanned INTEGER DEFAULT 0,
    whatsapp_pii_found INTEGER DEFAULT 0,
    camera_scanned INTEGER DEFAULT 0,
    camera_pii_found INTEGER DEFAULT 0,
    downloads_scanned INTEGER DEFAULT 0,
    downloads_pii_found INTEGER DEFAULT 0,
    gallery_scanned INTEGER DEFAULT 0,
    gallery_pii_found INTEGER DEFAULT 0,
    
    -- Totals
    total_files_scanned INTEGER DEFAULT 0,
    total_pii_detected INTEGER DEFAULT 0,
    total_vaulted INTEGER DEFAULT 0,
    total_local_deleted INTEGER DEFAULT 0,
    
    -- Performance
    avg_detection_time_ms INTEGER,
    battery_used_percent DECIMAL(4,2),
    
    -- Timestamps
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    
    UNIQUE(tenant_id, profile_id, device_id, stat_date)
);

-- ================================================================================
-- INDEXES FOR PERFORMANCE
-- ================================================================================

CREATE INDEX idx_profiles_tenant ON profiles(tenant_id);
CREATE INDEX idx_profiles_role ON profiles(role);
CREATE INDEX idx_profiles_phone ON profiles(phone);

CREATE INDEX idx_pii_inventory_tenant ON pii_inventory(tenant_id);
CREATE INDEX idx_pii_inventory_uploaded_by ON pii_inventory(uploaded_by);
CREATE INDEX idx_pii_inventory_consent_status ON pii_inventory(consent_status);
CREATE INDEX idx_pii_inventory_created_at ON pii_inventory(created_at);
CREATE INDEX idx_pii_inventory_hash ON pii_inventory(file_hash_sha256);

CREATE INDEX idx_consent_logs_tenant ON consent_logs(tenant_id);
CREATE INDEX idx_consent_logs_inventory ON consent_logs(pii_inventory_id);
CREATE INDEX idx_consent_logs_created_at ON consent_logs(created_at);

CREATE INDEX idx_anomaly_events_tenant ON anomaly_events(tenant_id);
CREATE INDEX idx_anomaly_events_unresolved ON anomaly_events(tenant_id, resolved) WHERE NOT resolved;
CREATE INDEX idx_anomaly_events_profile ON anomaly_events(profile_id);

CREATE INDEX idx_ca_partnerships_ca ON ca_partnerships(ca_profile_id);
CREATE INDEX idx_ca_partnerships_client ON ca_partnerships(client_tenant_id);

CREATE INDEX idx_scanner_stats_tenant_date ON scanner_stats(tenant_id, stat_date);

-- ================================================================================
-- UPDATED_AT TRIGGER
-- ================================================================================

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_tenants_updated_at
    BEFORE UPDATE ON tenants
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_profiles_updated_at
    BEFORE UPDATE ON profiles
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_pii_inventory_updated_at
    BEFORE UPDATE ON pii_inventory
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_scanner_stats_updated_at
    BEFORE UPDATE ON scanner_stats
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();
