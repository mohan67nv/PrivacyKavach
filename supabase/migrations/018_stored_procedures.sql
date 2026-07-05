-- ================================================================================
-- KAVACH DATABASE SCHEMA - MIGRATION 018
-- Stored Procedures: Atomic Operations for High-Risk Actions
-- ================================================================================
--
-- These procedures handle sensitive operations that require:
--   • Atomic transactions (all-or-nothing)
--   • Complex multi-step logic
--   • Cross-table integrity
--   • Audit trail generation
--
-- Exposed via Supabase RPC: supabase.rpc('function_name', { params })
-- ================================================================================

-- ================================================================================
-- PROCEDURE 1: Grant CA Access with Biometric Verification
-- ================================================================================
-- 
-- Called when a Hospital/Business Owner approves a CA's access request.
-- Ensures:
--   1. The request exists and is pending
--   2. The caller is the owner of the target tenant
--   3. Access is time-limited (expires_at)
--   4. Everything is logged to audit ledger
--
-- ================================================================================

CREATE OR REPLACE FUNCTION grant_ca_access_with_verification(
    p_request_id UUID,
    p_approved BOOLEAN,
    p_verification_method TEXT DEFAULT 'biometric',
    p_duration_minutes INTEGER DEFAULT 60
)
RETURNS JSONB AS $$
DECLARE
    v_request RECORD;
    v_caller_id UUID;
    v_caller_role user_role;
    v_expires_at TIMESTAMPTZ;
    v_action TEXT;
BEGIN
    -- Get caller info
    v_caller_id := auth.uid();
    SELECT role INTO v_caller_role FROM profiles WHERE id = v_caller_id;
    
    -- Fetch the access request
    SELECT * INTO v_request
    FROM access_requests
    WHERE id = p_request_id;
    
    -- Validate request exists
    IF NOT FOUND THEN
        RETURN jsonb_build_object(
            'success', FALSE,
            'error', 'Request not found',
            'code', 'REQUEST_NOT_FOUND'
        );
    END IF;
    
    -- Validate caller is the owner
    IF v_request.owner_id != v_caller_id THEN
        RETURN jsonb_build_object(
            'success', FALSE,
            'error', 'Only the business owner can approve/deny requests',
            'code', 'UNAUTHORIZED'
        );
    END IF;
    
    -- Validate request is pending
    IF v_request.status != 'PENDING' THEN
        RETURN jsonb_build_object(
            'success', FALSE,
            'error', 'Request has already been processed',
            'code', 'ALREADY_PROCESSED',
            'current_status', v_request.status
        );
    END IF;
    
    -- Calculate expiry if approved
    IF p_approved THEN
        v_expires_at := NOW() + (p_duration_minutes || ' minutes')::INTERVAL;
        v_action := 'GRANTED';
    ELSE
        v_expires_at := NULL;
        v_action := 'DENIED';
    END IF;
    
    -- Update the request (atomic)
    UPDATE access_requests SET
        status = CASE WHEN p_approved THEN 'APPROVED' ELSE 'DENIED' END,
        responded_at = NOW(),
        expires_at = v_expires_at,
        response_method = p_verification_method,
        response_metadata = jsonb_build_object(
            'approved', p_approved,
            'verification_method', p_verification_method,
            'duration_minutes', p_duration_minutes,
            'approved_by_role', v_caller_role::TEXT
        )
    WHERE id = p_request_id;
    
    -- Log to main audit_logs table
    INSERT INTO audit_logs (
        tenant_id,
        actor_id,
        actor_name,
        actor_role,
        action_type,
        client_affected,
        client_name,
        metadata,
        outcome
    ) VALUES (
        v_request.client_id,
        v_caller_id,
        (SELECT full_name FROM profiles WHERE id = v_caller_id),
        v_caller_role::TEXT,
        CASE WHEN p_approved THEN 'AUDIT_ACCESS_GRANTED' ELSE 'AUDIT_ACCESS_DENIED' END,
        v_request.client_id,
        v_request.client_name,
        jsonb_build_object(
            'request_id', p_request_id,
            'requester_id', v_request.requester_id,
            'requester_name', v_request.requester_name,
            'access_type', v_request.access_type,
            'expires_at', v_expires_at,
            'verification_method', p_verification_method
        ),
        CASE WHEN p_approved THEN 'SUCCESS' ELSE 'DENIED' END
    );
    
    -- Also log to immutable audit_ledger
    PERFORM log_to_audit_ledger(
        p_actor_id := v_caller_id,
        p_actor_type := 'business_owner',
        p_action_type := CASE WHEN p_approved THEN '2FA_APPROVED' ELSE '2FA_DENIED' END,
        p_target_type := 'profile',
        p_target_id := v_request.requester_id,
        p_target_metadata := jsonb_build_object(
            'request_id', p_request_id,
            'access_type', v_request.access_type,
            'expires_at', v_expires_at
        ),
        p_tenant_id := v_request.client_id,
        p_purpose_code := v_request.access_type,
        p_purpose_description := v_request.purpose
    );
    
    -- Return success response
    RETURN jsonb_build_object(
        'success', TRUE,
        'action', v_action,
        'request_id', p_request_id,
        'requester', v_request.requester_name,
        'expires_at', v_expires_at,
        'verification_method', p_verification_method
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ================================================================================
-- PROCEDURE 2: Process Erasure Request (Right to Deletion)
-- ================================================================================
--
-- Called when a CA/Owner processes a deletion request from a data principal.
-- Handles:
--   1. Validation of approver permissions
--   2. Soft-delete of all related PII records
--   3. Update of erasure request status
--   4. Certificate reference generation
--   5. Comprehensive audit logging
--
-- ================================================================================

CREATE OR REPLACE FUNCTION process_erasure_request(
    p_erasure_id UUID,
    p_approved BOOLEAN,
    p_rejection_reason TEXT DEFAULT NULL,
    p_retention_reason TEXT DEFAULT NULL,
    p_retained_document_ids UUID[] DEFAULT NULL
)
RETURNS JSONB AS $$
DECLARE
    v_erasure RECORD;
    v_caller_id UUID;
    v_deleted_count INTEGER := 0;
    v_retained_count INTEGER := 0;
    v_cert_ref TEXT;
BEGIN
    -- Get caller info
    v_caller_id := auth.uid();
    
    -- Fetch the erasure request
    SELECT * INTO v_erasure
    FROM erasure_requests
    WHERE id = p_erasure_id;
    
    -- Validate request exists
    IF NOT FOUND THEN
        RETURN jsonb_build_object(
            'success', FALSE,
            'error', 'Erasure request not found',
            'code', 'REQUEST_NOT_FOUND'
        );
    END IF;
    
    -- Validate caller is data fiduciary or owner
    IF v_erasure.data_fiduciary_id != v_caller_id THEN
        -- Check if caller is owner of the tenant
        IF NOT EXISTS (
            SELECT 1 FROM profiles 
            WHERE id = v_caller_id 
            AND tenant_id = v_erasure.tenant_id 
            AND role IN ('enterprise_owner', 'solo_owner')
        ) THEN
            RETURN jsonb_build_object(
                'success', FALSE,
                'error', 'Only the data fiduciary or business owner can process erasure requests',
                'code', 'UNAUTHORIZED'
            );
        END IF;
    END IF;
    
    -- Validate request is pending
    IF v_erasure.status NOT IN ('pending', 'approved') THEN
        RETURN jsonb_build_object(
            'success', FALSE,
            'error', 'Request has already been processed',
            'code', 'ALREADY_PROCESSED',
            'current_status', v_erasure.status
        );
    END IF;
    
    IF p_approved THEN
        -- Determine which documents to delete
        IF v_erasure.delete_all THEN
            -- Soft delete ALL documents for this phone
            UPDATE pii_inventory 
            SET 
                deleted_at = NOW(),
                updated_at = NOW()
            WHERE tenant_id = v_erasure.tenant_id
            AND data_principal_phone = v_erasure.requester_phone
            AND deleted_at IS NULL
            AND (p_retained_document_ids IS NULL OR id != ALL(p_retained_document_ids));
            
            GET DIAGNOSTICS v_deleted_count = ROW_COUNT;
        ELSE
            -- Soft delete specific documents
            UPDATE pii_inventory 
            SET 
                deleted_at = NOW(),
                updated_at = NOW()
            WHERE id = ANY(v_erasure.document_ids)
            AND deleted_at IS NULL
            AND (p_retained_document_ids IS NULL OR id != ALL(p_retained_document_ids));
            
            GET DIAGNOSTICS v_deleted_count = ROW_COUNT;
        END IF;
        
        -- Count retained documents
        IF p_retained_document_ids IS NOT NULL THEN
            v_retained_count := array_length(p_retained_document_ids, 1);
        END IF;
        
        -- Generate certificate reference
        v_cert_ref := 'KAVACH-ERASURE-' || 
                      UPPER(SUBSTRING(v_erasure.id::TEXT FROM 1 FOR 8)) || '-' ||
                      TO_CHAR(NOW(), 'YYYYMMDD');
        
        -- Update erasure request
        UPDATE erasure_requests SET
            status = CASE 
                WHEN v_retained_count > 0 THEN 'partial'
                ELSE 'completed'
            END,
            approved_by = v_caller_id,
            approved_at = NOW(),
            files_deleted = v_deleted_count,
            files_retained = v_retained_count,
            retention_reason = p_retention_reason,
            deletion_certificate_url = 'certificates/' || v_cert_ref || '.pdf',
            certificate_generated_at = NOW(),
            completed_at = NOW(),
            updated_at = NOW()
        WHERE id = p_erasure_id;
        
    ELSE
        -- Rejection
        UPDATE erasure_requests SET
            status = 'rejected',
            rejection_reason = p_rejection_reason,
            approved_by = v_caller_id,
            approved_at = NOW(),
            updated_at = NOW()
        WHERE id = p_erasure_id;
    END IF;
    
    -- Log to immutable audit ledger
    PERFORM log_to_audit_ledger(
        p_actor_id := v_caller_id,
        p_actor_type := 'business_owner',
        p_action_type := CASE 
            WHEN p_approved THEN 'ERASURE_COMPLETED'
            ELSE 'ERASURE_APPROVED'  -- Using as "ERASURE_REJECTED"
        END,
        p_target_type := 'consent',
        p_target_id := p_erasure_id,
        p_target_phone := v_erasure.requester_phone,
        p_target_metadata := jsonb_build_object(
            'approved', p_approved,
            'deleted_count', v_deleted_count,
            'retained_count', v_retained_count,
            'retention_reason', p_retention_reason,
            'rejection_reason', p_rejection_reason,
            'certificate_ref', v_cert_ref
        ),
        p_tenant_id := v_erasure.tenant_id,
        p_purpose_code := 'RIGHT_TO_ERASURE',
        p_purpose_description := 'DPDP Right to Deletion processing'
    );
    
    -- Return response
    RETURN jsonb_build_object(
        'success', TRUE,
        'approved', p_approved,
        'erasure_id', p_erasure_id,
        'files_deleted', v_deleted_count,
        'files_retained', v_retained_count,
        'certificate_ref', v_cert_ref,
        'status', CASE 
            WHEN NOT p_approved THEN 'rejected'
            WHEN v_retained_count > 0 THEN 'partial'
            ELSE 'completed'
        END
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ================================================================================
-- PROCEDURE 3: Verify Hash Chain Integrity (For Auditors)
-- ================================================================================
--
-- Verifies the integrity of the audit_ledger hash chain.
-- Returns the first broken link if any corruption is detected.
--
-- ================================================================================

CREATE OR REPLACE FUNCTION verify_hash_chain_integrity(
    p_tenant_id UUID,
    p_from_sequence BIGINT DEFAULT 1,
    p_limit INTEGER DEFAULT 1000
)
RETURNS TABLE (
    is_valid BOOLEAN,
    records_checked INTEGER,
    first_broken_at BIGINT,
    expected_previous_hash TEXT,
    actual_previous_hash TEXT,
    broken_log_id UUID
) AS $$
DECLARE
    v_record RECORD;
    v_prev_hash TEXT := '0000000000000000000000000000000000000000000000000000000000000000';
    v_count INTEGER := 0;
    v_broken_seq BIGINT := NULL;
    v_expected TEXT := NULL;
    v_actual TEXT := NULL;
    v_broken_id UUID := NULL;
BEGIN
    -- Iterate through audit ledger in sequence order
    FOR v_record IN 
        SELECT log_id, sequence_number, previous_hash, current_hash
        FROM audit_ledger
        WHERE tenant_id = p_tenant_id
        AND sequence_number >= p_from_sequence
        ORDER BY sequence_number ASC
        LIMIT p_limit
    LOOP
        v_count := v_count + 1;
        
        -- Check if previous_hash matches expected
        IF v_record.previous_hash != v_prev_hash THEN
            v_broken_seq := v_record.sequence_number;
            v_expected := v_prev_hash;
            v_actual := v_record.previous_hash;
            v_broken_id := v_record.log_id;
            EXIT; -- Found corruption, exit loop
        END IF;
        
        -- Update expected previous hash for next iteration
        v_prev_hash := v_record.current_hash;
    END LOOP;
    
    -- Return results
    RETURN QUERY SELECT 
        (v_broken_seq IS NULL) AS is_valid,
        v_count AS records_checked,
        v_broken_seq AS first_broken_at,
        v_expected AS expected_previous_hash,
        v_actual AS actual_previous_hash,
        v_broken_id AS broken_log_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ================================================================================
-- PROCEDURE 4: Bulk Secure Wipe (Remote Wipe for Staff Devices)
-- ================================================================================
--
-- Triggered when a staff member leaves or device is lost.
-- Marks all their uploaded documents for remote wipe.
--
-- ================================================================================

CREATE OR REPLACE FUNCTION trigger_remote_wipe(
    p_profile_id UUID,
    p_reason TEXT DEFAULT 'Device security concern'
)
RETURNS JSONB AS $$
DECLARE
    v_caller_id UUID;
    v_caller_role user_role;
    v_target_tenant UUID;
    v_files_marked INTEGER;
BEGIN
    v_caller_id := auth.uid();
    
    -- Get caller role
    SELECT role INTO v_caller_role FROM profiles WHERE id = v_caller_id;
    
    -- Only owners/managers can trigger remote wipe
    IF v_caller_role NOT IN ('enterprise_owner', 'enterprise_manager', 'solo_owner') THEN
        RETURN jsonb_build_object(
            'success', FALSE,
            'error', 'Only owners and managers can trigger remote wipe',
            'code', 'UNAUTHORIZED'
        );
    END IF;
    
    -- Get target user's tenant
    SELECT tenant_id INTO v_target_tenant FROM profiles WHERE id = p_profile_id;
    
    -- Verify caller and target are in same tenant
    IF v_target_tenant != (SELECT tenant_id FROM profiles WHERE id = v_caller_id) THEN
        RETURN jsonb_build_object(
            'success', FALSE,
            'error', 'Cannot wipe devices from different organization',
            'code', 'CROSS_TENANT_DENIED'
        );
    END IF;
    
    -- Mark profile for remote wipe
    UPDATE profiles SET
        remote_wipe_pending = TRUE,
        updated_at = NOW()
    WHERE id = p_profile_id;
    
    -- Mark all files uploaded by this user for local deletion
    UPDATE pii_inventory SET
        is_local_deleted = TRUE,
        local_deleted_at = NOW(),
        updated_at = NOW()
    WHERE uploaded_by = p_profile_id
    AND is_local_deleted = FALSE;
    
    GET DIAGNOSTICS v_files_marked = ROW_COUNT;
    
    -- Log to audit ledger
    PERFORM log_to_audit_ledger(
        p_actor_id := v_caller_id,
        p_actor_type := 'business_owner',
        p_action_type := 'REMOTE_WIPE_TRIGGERED',
        p_target_type := 'profile',
        p_target_id := p_profile_id,
        p_target_metadata := jsonb_build_object(
            'reason', p_reason,
            'files_marked', v_files_marked,
            'triggered_by', v_caller_id
        ),
        p_tenant_id := v_target_tenant,
        p_purpose_code := 'DEVICE_SECURITY',
        p_purpose_description := p_reason
    );
    
    RETURN jsonb_build_object(
        'success', TRUE,
        'profile_id', p_profile_id,
        'files_marked_for_wipe', v_files_marked,
        'reason', p_reason
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ================================================================================
-- COMMENTS
-- ================================================================================

COMMENT ON FUNCTION grant_ca_access_with_verification IS 'Atomic procedure for granting/denying CA access with biometric verification';
COMMENT ON FUNCTION process_erasure_request IS 'Atomic procedure for processing DPDP Right to Deletion requests';
COMMENT ON FUNCTION verify_hash_chain_integrity IS 'Verifies audit ledger hash chain integrity for auditors';
COMMENT ON FUNCTION trigger_remote_wipe IS 'Triggers remote wipe for a staff member device';
