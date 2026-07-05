-- ================================================================================
-- KAVACH DATABASE SCHEMA - MIGRATION 017
-- Security Triggers: Automated DPDP Audit Trail (Non-Bypassable)
-- ================================================================================
-- 
-- These triggers execute at the DATABASE level, meaning they fire regardless
-- of whether data changes come from:
--   • Web Portal (Supabase-JS)
--   • Mobile App (Flutter)  
--   • WhatsApp Bot (Edge Function)
--   • Direct SQL Query (Admin)
--
-- This is the "Secret Weapon" for DPDP compliance - auditors cannot bypass.
-- ================================================================================

-- ================================================================================
-- HELPER FUNCTION: Log to Audit Ledger (SECURITY DEFINER)
-- ================================================================================

CREATE OR REPLACE FUNCTION log_to_audit_ledger(
    p_actor_id UUID,
    p_actor_type TEXT,
    p_action_type TEXT,
    p_target_type TEXT,
    p_target_id UUID,
    p_target_phone TEXT DEFAULT NULL,
    p_target_metadata JSONB DEFAULT NULL,
    p_purpose_code TEXT DEFAULT NULL,
    p_purpose_description TEXT DEFAULT NULL,
    p_tenant_id UUID DEFAULT NULL
)
RETURNS UUID AS $$
DECLARE
    v_prev_hash TEXT;
    v_current_hash TEXT;
    v_hash_input TEXT;
    v_log_id UUID;
    v_tenant UUID;
BEGIN
    -- Determine tenant_id
    v_tenant := COALESCE(p_tenant_id, (SELECT tenant_id FROM profiles WHERE id = p_actor_id));
    
    -- Get previous hash from chain
    SELECT current_hash INTO v_prev_hash
    FROM audit_ledger
    WHERE tenant_id = v_tenant
    ORDER BY sequence_number DESC
    LIMIT 1;
    
    -- Genesis hash if no previous
    IF v_prev_hash IS NULL THEN
        v_prev_hash := '0000000000000000000000000000000000000000000000000000000000000000';
    END IF;
    
    -- Build hash input
    v_hash_input := v_prev_hash || '|' ||
                    COALESCE(p_actor_id::TEXT, 'SYSTEM') || '|' ||
                    p_action_type || '|' ||
                    COALESCE(p_target_id::TEXT, '') || '|' ||
                    COALESCE(p_target_phone, '') || '|' ||
                    NOW()::TEXT;
    
    -- Compute SHA-256 hash
    v_current_hash := encode(digest(v_hash_input, 'sha256'), 'hex');
    
    -- Insert into audit ledger
    INSERT INTO audit_ledger (
        actor_id,
        actor_type,
        action_type,
        target_type,
        target_id,
        target_phone,
        target_metadata,
        purpose_code,
        purpose_description,
        tenant_id,
        previous_hash,
        current_hash,
        device_type,
        timestamp
    ) VALUES (
        COALESCE(p_actor_id, '00000000-0000-0000-0000-000000000000'::UUID),
        COALESCE(p_actor_type, 'system'),
        p_action_type,
        p_target_type,
        p_target_id,
        p_target_phone,
        p_target_metadata,
        p_purpose_code,
        p_purpose_description,
        v_tenant,
        v_prev_hash,
        v_current_hash,
        'system', -- Device type for trigger-based actions
        NOW()
    )
    RETURNING log_id INTO v_log_id;
    
    RETURN v_log_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ================================================================================
-- TRIGGER FUNCTION: Auto-Log PII Vault Operations
-- ================================================================================

CREATE OR REPLACE FUNCTION trigger_log_pii_vault_action()
RETURNS TRIGGER AS $$
DECLARE
    v_action TEXT;
    v_actor_type TEXT;
    v_metadata JSONB;
BEGIN
    -- Determine action type
    IF TG_OP = 'INSERT' THEN
        v_action := 'FILE_UPLOAD';
        v_metadata := jsonb_build_object(
            'document_type', NEW.document_type,
            'file_source', NEW.file_source,
            'ai_confidence', NEW.ai_confidence,
            'file_hash', NEW.file_hash_sha256
        );
    ELSIF TG_OP = 'UPDATE' THEN
        -- Check if this is a deletion (soft delete)
        IF OLD.deleted_at IS NULL AND NEW.deleted_at IS NOT NULL THEN
            v_action := 'FILE_DELETE';
            v_metadata := jsonb_build_object(
                'document_type', NEW.document_type,
                'deleted_by_erasure_request', TRUE
            );
        -- Check if consent status changed
        ELSIF OLD.consent_status IS DISTINCT FROM NEW.consent_status THEN
            v_action := CASE NEW.consent_status
                WHEN 'granted' THEN 'CONSENT_GRANTED'
                WHEN 'denied' THEN 'CONSENT_DENIED'
                WHEN 'revoked' THEN 'CONSENT_REVOKED'
                ELSE 'CONSENT_REQUESTED'
            END;
            v_metadata := jsonb_build_object(
                'old_status', OLD.consent_status,
                'new_status', NEW.consent_status,
                'document_type', NEW.document_type
            );
        ELSE
            -- No audit-worthy change
            RETURN NEW;
        END IF;
    ELSIF TG_OP = 'DELETE' THEN
        v_action := 'FILE_DELETE';
        v_metadata := jsonb_build_object(
            'document_type', OLD.document_type,
            'hard_delete', TRUE
        );
    END IF;
    
    -- Get actor type from profile
    SELECT COALESCE(
        CASE role 
            WHEN 'ca_partner' THEN 'ca'
            WHEN 'enterprise_staff' THEN 'staff'
            WHEN 'enterprise_owner' THEN 'business_owner'
            WHEN 'solo_owner' THEN 'business_owner'
            ELSE 'system'
        END, 'system'
    ) INTO v_actor_type
    FROM profiles
    WHERE id = COALESCE(NEW.uploaded_by, OLD.uploaded_by);
    
    -- Log to audit ledger
    PERFORM log_to_audit_ledger(
        p_actor_id := COALESCE(NEW.uploaded_by, OLD.uploaded_by),
        p_actor_type := v_actor_type,
        p_action_type := v_action,
        p_target_type := 'document',
        p_target_id := COALESCE(NEW.id, OLD.id),
        p_target_phone := COALESCE(NEW.data_principal_phone, OLD.data_principal_phone),
        p_target_metadata := v_metadata,
        p_tenant_id := COALESCE(NEW.tenant_id, OLD.tenant_id)
    );
    
    RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ================================================================================
-- TRIGGER FUNCTION: Auto-Log Gallery Wipe (Mobile App Local Deletion)
-- ================================================================================

CREATE OR REPLACE FUNCTION trigger_log_gallery_wipe()
RETURNS TRIGGER AS $$
BEGIN
    -- Only log when transitioning from not-deleted to deleted
    IF NEW.is_local_deleted = TRUE AND (OLD.is_local_deleted IS NULL OR OLD.is_local_deleted = FALSE) THEN
        PERFORM log_to_audit_ledger(
            p_actor_id := NEW.uploaded_by,
            p_actor_type := 'staff',
            p_action_type := 'REMOTE_WIPE_COMPLETED',
            p_target_type := 'document',
            p_target_id := NEW.id,
            p_target_metadata := jsonb_build_object(
                'wipe_type', 'gallery_wipe',
                'wiped_at', NEW.local_deleted_at,
                'document_type', NEW.document_type,
                'file_source', NEW.file_source
            ),
            p_tenant_id := NEW.tenant_id,
            p_purpose_code := 'PRIVACY_PROTECTION',
            p_purpose_description := 'Automatic gallery wipe after vault upload'
        );
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ================================================================================
-- TRIGGER FUNCTION: Auto-Hash Consent Artifacts  
-- ================================================================================

CREATE OR REPLACE FUNCTION trigger_generate_consent_artifact_hash()
RETURNS TRIGGER AS $$
BEGIN
    -- Generate SHA-256 hash of the artifact_json for integrity verification
    NEW.artifact_hash := encode(digest(NEW.artifact_json::TEXT, 'sha256'), 'hex');
    
    -- Also log to audit ledger
    PERFORM log_to_audit_ledger(
        p_actor_id := NEW.data_fiduciary_id,
        p_actor_type := 'business_owner',
        p_action_type := CASE 
            WHEN NEW.status = 'active' THEN 'CONSENT_GRANTED'
            WHEN NEW.status = 'revoked' THEN 'CONSENT_REVOKED'
            ELSE 'CONSENT_REQUESTED'
        END,
        p_target_type := 'consent',
        p_target_id := NEW.id,
        p_target_phone := NEW.data_principal_phone,
        p_target_metadata := jsonb_build_object(
            'consent_type', NEW.consent_type,
            'purpose_code', NEW.purpose_code,
            'documents_covered', array_length(NEW.document_ids, 1)
        ),
        p_tenant_id := NEW.tenant_id,
        p_purpose_code := NEW.purpose_code,
        p_purpose_description := NEW.purpose_description
    );
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ================================================================================
-- TRIGGER FUNCTION: Auto-Log Erasure Request Status Changes
-- ================================================================================

CREATE OR REPLACE FUNCTION trigger_log_erasure_status_change()
RETURNS TRIGGER AS $$
DECLARE
    v_action TEXT;
BEGIN
    -- Determine action based on status change
    v_action := CASE NEW.status
        WHEN 'approved' THEN 'ERASURE_APPROVED'
        WHEN 'completed' THEN 'ERASURE_COMPLETED'
        WHEN 'rejected' THEN 'ERASURE_APPROVED' -- Log rejection too
        ELSE NULL
    END;
    
    -- Only log meaningful status changes
    IF v_action IS NOT NULL AND (OLD.status IS DISTINCT FROM NEW.status) THEN
        PERFORM log_to_audit_ledger(
            p_actor_id := COALESCE(NEW.approved_by, NEW.data_fiduciary_id),
            p_actor_type := 'business_owner',
            p_action_type := v_action,
            p_target_type := 'consent',
            p_target_id := NEW.id,
            p_target_phone := NEW.requester_phone,
            p_target_metadata := jsonb_build_object(
                'old_status', OLD.status,
                'new_status', NEW.status,
                'files_deleted', NEW.files_deleted,
                'files_retained', NEW.files_retained,
                'rejection_reason', NEW.rejection_reason,
                'request_channel', NEW.request_channel
            ),
            p_tenant_id := NEW.tenant_id,
            p_purpose_code := 'RIGHT_TO_ERASURE',
            p_purpose_description := 'DPDP Right to Deletion request processing'
        );
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ================================================================================
-- CREATE TRIGGERS ON TABLES
-- ================================================================================

-- PII Inventory: Auto-audit on INSERT/UPDATE/DELETE
DROP TRIGGER IF EXISTS auto_audit_pii_vault ON pii_inventory;
CREATE TRIGGER auto_audit_pii_vault
    AFTER INSERT OR UPDATE OR DELETE ON pii_inventory
    FOR EACH ROW
    EXECUTE FUNCTION trigger_log_pii_vault_action();

-- PII Inventory: Gallery wipe logging
DROP TRIGGER IF EXISTS gallery_wipe_audit ON pii_inventory;
CREATE TRIGGER gallery_wipe_audit
    AFTER UPDATE OF is_local_deleted ON pii_inventory
    FOR EACH ROW
    WHEN (NEW.is_local_deleted = TRUE)
    EXECUTE FUNCTION trigger_log_gallery_wipe();

-- Consent Artifacts: Auto-hash and audit
DROP TRIGGER IF EXISTS consent_artifact_hash_audit ON consent_artifacts;
CREATE TRIGGER consent_artifact_hash_audit
    BEFORE INSERT ON consent_artifacts
    FOR EACH ROW
    EXECUTE FUNCTION trigger_generate_consent_artifact_hash();

-- Erasure Requests: Status change audit
DROP TRIGGER IF EXISTS erasure_status_audit ON erasure_requests;
CREATE TRIGGER erasure_status_audit
    AFTER UPDATE OF status ON erasure_requests
    FOR EACH ROW
    EXECUTE FUNCTION trigger_log_erasure_status_change();

-- ================================================================================
-- COMMENTS
-- ================================================================================

COMMENT ON FUNCTION log_to_audit_ledger IS 'Core function to write to immutable audit ledger with hash chain';
COMMENT ON FUNCTION trigger_log_pii_vault_action IS 'Auto-logs all PII vault operations to audit ledger';
COMMENT ON FUNCTION trigger_log_gallery_wipe IS 'Logs gallery wipe events from mobile app';
COMMENT ON FUNCTION trigger_generate_consent_artifact_hash IS 'Generates SHA-256 hash of consent artifact for integrity';
COMMENT ON FUNCTION trigger_log_erasure_status_change IS 'Logs erasure request status changes for DPDP compliance';
