-- ================================================================================
-- KAVACH DATABASE SCHEMA - SPRINT 6
-- DPDP Obligations, Controls, and Auto-Evidence Triggers
-- ================================================================================

-- 1. Seed DPDP Obligations
INSERT INTO dpdp_obligations (code, section, title, description, severity, applies_to, version) VALUES
('DPDP-S4-LAWFUL-PROCESSING', 'Section 4', 'Lawful Processing of Personal Data', 'Processing shall be for a lawful purpose for which Data Principal has given or is deemed to have given consent.', 'critical', ARRAY['ALL'], 1),
('DPDP-S6-CONSENT', 'Section 6', 'Consent Requirements', 'Consent must be free, specific, informed, unconditional, and unambiguous with clear affirmative action.', 'critical', ARRAY['ALL'], 1),
('DPDP-S8-DATA-FIDUCIARY', 'Section 8', 'General Obligations of Data Fiduciary', 'Data Fiduciary is responsible for compliance, ensuring data accuracy, security safeguards, and breach notification.', 'high', ARRAY['ALL'], 1),
('DPDP-S9-CHILD-DATA', 'Section 9', 'Processing of Children''s Data', 'Obtain verifiable parental consent before processing personal data of a child. No tracking, behavioral monitoring, or targeted advertising.', 'critical', ARRAY['ALL'], 1),
('DPDP-S11-RIGHTS', 'Section 11', 'Right to Access and Correction', 'Data Principal has the right to access a summary of data and identities of other Data Fiduciaries data is shared with.', 'medium', ARRAY['ALL'], 1),
('DPDP-S11-ERASURE', 'Section 11 (Erasure)', 'Right to Erasure', 'Data Principal has the right to erasure of their personal data upon withdrawal of consent.', 'high', ARRAY['ALL'], 1),
('DPDP-S12-GRIEVANCE', 'Section 12', 'Right to Grievance Redressal', 'Data Principal has the right to have readily available means of grievance redressal.', 'medium', ARRAY['ALL'], 1),
('DPDP-S17-EXEMPTIONS', 'Section 17', 'Exemptions', 'Specific processing exemptions for State instrumentalities, legal rights, judicial duties, etc.', 'low', ARRAY['ALL'], 1)
ON CONFLICT (code) DO NOTHING;

-- 2. Seed Compliance Controls
DO $$
DECLARE
  v_s4 UUID;
  v_s6 UUID;
  v_s8 UUID;
  v_s9 UUID;
  v_s11_rights UUID;
  v_s11_erasure UUID;
  v_s12 UUID;
BEGIN
  SELECT id INTO v_s4 FROM dpdp_obligations WHERE code = 'DPDP-S4-LAWFUL-PROCESSING';
  SELECT id INTO v_s6 FROM dpdp_obligations WHERE code = 'DPDP-S6-CONSENT';
  SELECT id INTO v_s8 FROM dpdp_obligations WHERE code = 'DPDP-S8-DATA-FIDUCIARY';
  SELECT id INTO v_s9 FROM dpdp_obligations WHERE code = 'DPDP-S9-CHILD-DATA';
  SELECT id INTO v_s11_rights FROM dpdp_obligations WHERE code = 'DPDP-S11-RIGHTS';
  SELECT id INTO v_s11_erasure FROM dpdp_obligations WHERE code = 'DPDP-S11-ERASURE';
  SELECT id INTO v_s12 FROM dpdp_obligations WHERE code = 'DPDP-S12-GRIEVANCE';

  INSERT INTO compliance_controls (obligation_id, code, title, description, evidence_types, automation_available) VALUES
  (v_s4, 'CTRL-S4-01', 'Vault Encryption and Verification', 'All documents vault processed must be encrypted at rest and verified for lawful basis.', ARRAY['document_vaulted'], true),
  (v_s6, 'CTRL-S6-01', 'Consent Capture Log', 'Cryptographically secure log of user granting consent.', ARRAY['consent_granted'], true),
  (v_s6, 'CTRL-S6-02', 'Consent Withdrawal Mechanism', 'Mechanism allowing user to withdraw consent as easily as it was given.', ARRAY['consent_withdrawn'], true),
  (v_s8, 'CTRL-S8-01', 'Data Breach Notification', 'Procedures in place to notify Data Protection Board and Data Principal in event of breach.', ARRAY['policy', 'manual'], false),
  (v_s9, 'CTRL-S9-01', 'Verifiable Parental Consent', 'Parental or guardian phone verification required for minor data.', ARRAY['guardian_consent'], true),
  (v_s11_rights, 'CTRL-S11-01', 'Subject Access Request System', 'Automated system allowing Data Principal to request data summary.', ARRAY['rights_fulfilled'], true),
  (v_s11_erasure, 'CTRL-S11-02', 'Data Erasure Pipeline', 'System to erase data upon consent withdrawal or retention expiry.', ARRAY['erasure_completed'], true),
  (v_s12, 'CTRL-S12-01', 'Grievance Officer Contact', 'Publicly accessible contact details and grievance filing system.', ARRAY['grievance_resolved'], true);
END $$;

-- 3. Auto-Evidence Generation Trigger
-- When a compliance_event occurs that matches a known evidence type, automatically generate an evidence_item.
CREATE OR REPLACE FUNCTION trg_generate_evidence_from_event()
RETURNS TRIGGER AS $$
DECLARE
  v_control_id UUID;
  v_obligation_id UUID;
  v_evidence_type TEXT;
BEGIN
  -- Map event_type to evidence_type and resolve control
  IF NEW.event_type = 'CONSENT_GRANTED' THEN
    v_evidence_type := 'consent_granted';
  ELSIF NEW.event_type = 'CONSENT_WITHDRAWN' THEN
    v_evidence_type := 'consent_withdrawn';
  ELSIF NEW.event_type = 'DOCUMENT_VAULTED' THEN
    v_evidence_type := 'document_vaulted';
  ELSIF NEW.event_type = 'ERASURE_COMPLETED' THEN
    v_evidence_type := 'erasure_completed';
  ELSIF NEW.event_type = 'RIGHTS_REQUEST_FULFILLED' THEN
    v_evidence_type := 'rights_fulfilled';
  ELSIF NEW.event_type = 'GRIEVANCE_RESOLVED' THEN
    v_evidence_type := 'grievance_resolved';
  ELSIF NEW.event_type = 'GUARDIAN_CONSENT_GRANTED' THEN
    v_evidence_type := 'guardian_consent';
  ELSE
    RETURN NEW; -- Unmapped event, no evidence generation
  END IF;

  -- Find the control that this evidence satisfies
  SELECT id, obligation_id INTO v_control_id, v_obligation_id 
  FROM compliance_controls 
  WHERE v_evidence_type = ANY(evidence_types) 
  LIMIT 1;

  IF v_control_id IS NOT NULL THEN
    -- Insert new evidence item
    INSERT INTO evidence_items (
      tenant_id, control_id, obligation_id, evidence_type, source_id, source_table, status, description, valid_from
    ) VALUES (
      NEW.tenant_id, v_control_id, v_obligation_id, v_evidence_type, NEW.id, 'compliance_events', 'current', 
      'Auto-generated evidence from ' || NEW.event_type, NEW.occurred_at
    );
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_compliance_event_inserted
AFTER INSERT ON compliance_events
FOR EACH ROW EXECUTE FUNCTION trg_generate_evidence_from_event();
