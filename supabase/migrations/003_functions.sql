-- ================================================================================
-- KAVACH DATABASE SCHEMA - MIGRATION 003
-- Database Functions and Triggers
-- ================================================================================

-- ================================================================================
-- COMPLIANCE SCORE CALCULATION
-- ================================================================================

-- Function to calculate compliance score for a tenant
CREATE OR REPLACE FUNCTION calculate_compliance_score(p_tenant_id UUID)
RETURNS DECIMAL AS $$
DECLARE
    total_pii INTEGER;
    consented_pii INTEGER;
    pending_pii INTEGER;
    unresolved_anomalies INTEGER;
    consent_rate DECIMAL;
    anomaly_penalty DECIMAL;
    final_score DECIMAL;
BEGIN
    -- Count PII records
    SELECT COUNT(*) INTO total_pii
    FROM pii_inventory 
    WHERE tenant_id = p_tenant_id AND deleted_at IS NULL;
    
    -- If no PII, return 100
    IF total_pii = 0 THEN 
        UPDATE tenants SET compliance_score = 100.00, updated_at = NOW() WHERE id = p_tenant_id;
        RETURN 100.00; 
    END IF;
    
    -- Count consented PII
    SELECT COUNT(*) INTO consented_pii
    FROM pii_inventory 
    WHERE tenant_id = p_tenant_id AND deleted_at IS NULL AND consent_status = 'granted';
    
    -- Calculate consent rate
    consent_rate := (consented_pii::DECIMAL / total_pii) * 100;
    
    -- Count unresolved anomalies
    SELECT COUNT(*) INTO unresolved_anomalies
    FROM anomaly_events 
    WHERE tenant_id = p_tenant_id AND resolved = FALSE;
    
    -- Calculate anomaly penalty (max 30 points)
    anomaly_penalty := LEAST(unresolved_anomalies * 5, 30);
    
    -- Final score
    final_score := GREATEST(0, consent_rate - anomaly_penalty);
    
    -- Update tenant
    UPDATE tenants 
    SET compliance_score = final_score, updated_at = NOW() 
    WHERE id = p_tenant_id;
    
    RETURN final_score;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ================================================================================
-- CONSENT LOG HASH CHAIN
-- ================================================================================

-- Function to generate consent log hash (for chain integrity)
CREATE OR REPLACE FUNCTION generate_consent_log_hash()
RETURNS TRIGGER AS $$
DECLARE
    prev_hash VARCHAR(64);
    hash_input TEXT;
BEGIN
    -- Get previous log hash for this tenant
    SELECT log_hash_sha256 INTO prev_hash
    FROM consent_logs
    WHERE tenant_id = NEW.tenant_id
    ORDER BY created_at DESC
    LIMIT 1;
    
    -- Default to 'GENESIS' if no previous log
    IF prev_hash IS NULL THEN
        prev_hash := 'GENESIS';
    END IF;
    
    NEW.previous_log_hash := CASE WHEN prev_hash = 'GENESIS' THEN NULL ELSE prev_hash END;
    
    -- Generate hash of this log entry
    hash_input := COALESCE(NEW.tenant_id::TEXT, '') || '|' ||
                  COALESCE(NEW.pii_inventory_id::TEXT, '') || '|' ||
                  NEW.action || '|' ||
                  NEW.data_principal_phone_hash || '|' ||
                  NEW.created_at::TEXT || '|' ||
                  prev_hash;
    
    NEW.log_hash_sha256 := encode(digest(hash_input, 'sha256'), 'hex');
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger for consent log hash generation
CREATE TRIGGER consent_log_hash_trigger
    BEFORE INSERT ON consent_logs
    FOR EACH ROW
    EXECUTE FUNCTION generate_consent_log_hash();

-- ================================================================================
-- VAULT COUNT INCREMENT
-- ================================================================================

-- Function to increment vault count for tenant
CREATE OR REPLACE FUNCTION increment_vault_count(p_tenant_id UUID)
RETURNS void AS $$
BEGIN
    UPDATE tenants 
    SET total_pii_vaulted = total_pii_vaulted + 1,
        updated_at = NOW()
    WHERE id = p_tenant_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ================================================================================
-- CONSENT COUNT INCREMENT
-- ================================================================================

-- Function to increment consent count for tenant
CREATE OR REPLACE FUNCTION increment_consent_count(p_tenant_id UUID)
RETURNS void AS $$
BEGIN
    UPDATE tenants 
    SET total_consents_collected = total_consents_collected + 1,
        updated_at = NOW()
    WHERE id = p_tenant_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ================================================================================
-- TRIGGER: AUTO-CALCULATE COMPLIANCE ON PII CHANGES
-- ================================================================================

CREATE OR REPLACE FUNCTION trigger_recalculate_compliance()
RETURNS TRIGGER AS $$
BEGIN
    -- Recalculate for affected tenant
    IF TG_OP = 'DELETE' THEN
        PERFORM calculate_compliance_score(OLD.tenant_id);
    ELSE
        PERFORM calculate_compliance_score(NEW.tenant_id);
    END IF;
    
    RETURN NULL; -- For AFTER triggers
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER pii_inventory_compliance_trigger
    AFTER INSERT OR UPDATE OF consent_status OR DELETE ON pii_inventory
    FOR EACH ROW
    EXECUTE FUNCTION trigger_recalculate_compliance();

-- ================================================================================
-- TRIGGER: AUTO-CALCULATE COMPLIANCE ON ANOMALY RESOLUTION
-- ================================================================================

CREATE TRIGGER anomaly_compliance_trigger
    AFTER INSERT OR UPDATE OF resolved ON anomaly_events
    FOR EACH ROW
    EXECUTE FUNCTION trigger_recalculate_compliance();

-- ================================================================================
-- PHONE HASH FUNCTION (for consistent hashing)
-- ================================================================================

CREATE OR REPLACE FUNCTION hash_phone(p_phone VARCHAR, p_salt VARCHAR DEFAULT 'kavach-default')
RETURNS VARCHAR AS $$
BEGIN
    RETURN encode(digest(p_phone || p_salt, 'sha256'), 'hex');
END;
$$ LANGUAGE plpgsql IMMUTABLE;

-- ================================================================================
-- GENERATE INVITE CODE
-- ================================================================================

CREATE OR REPLACE FUNCTION generate_invite_code()
RETURNS VARCHAR AS $$
DECLARE
    chars TEXT := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    result VARCHAR := '';
    i INTEGER;
BEGIN
    FOR i IN 1..8 LOOP
        result := result || substr(chars, floor(random() * length(chars) + 1)::INTEGER, 1);
    END LOOP;
    RETURN result;
END;
$$ LANGUAGE plpgsql;

-- ================================================================================
-- CHECK SUBSCRIPTION STATUS
-- ================================================================================

CREATE OR REPLACE FUNCTION check_subscription_status(p_tenant_id UUID)
RETURNS VARCHAR AS $$
DECLARE
    expires_at TIMESTAMPTZ;
    current_status VARCHAR;
BEGIN
    SELECT subscription_expires_at, subscription_status 
    INTO expires_at, current_status
    FROM tenants 
    WHERE id = p_tenant_id;
    
    IF expires_at IS NULL THEN
        RETURN current_status;
    END IF;
    
    IF expires_at < NOW() AND current_status != 'expired' THEN
        UPDATE tenants 
        SET subscription_status = 'expired', updated_at = NOW()
        WHERE id = p_tenant_id;
        RETURN 'expired';
    END IF;
    
    RETURN current_status;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
