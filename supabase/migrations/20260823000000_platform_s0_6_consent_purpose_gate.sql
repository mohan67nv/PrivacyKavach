-- =============================================================================
-- Platform Sprint S0.6 (part 1/2) — A5 Consent Processing Engine + PURPOSE GATE
-- Spec: PLATFORM_FOUNDATION_ARCHITECTURE.md §A5 · ADR-0016 · INV-4.
--
-- This is what makes purpose-limitation ARCHITECTURAL rather than procedural.
-- Recording consent is a feature; ENFORCING it is an operating system:
--
--   No personal data is processed unless the gate finds an active consent,
--   a recorded non-consent lawful basis, or a recorded policy exemption —
--   and every allowed processing act writes tamper-evident evidence.
--
-- The gate FAILS CLOSED: unknown purpose, unknown subject, missing basis, or
-- any resolution error => DENY. Never process without a basis.
--
-- Consent records are legal artifacts: append-only lifecycle (frozen §0.4).
-- Subjects are referenced PSEUDONYMOUSLY (subject_ref), so S0.5 crypto-shred
-- erasure works without breaking the immutable audit chain.
-- =============================================================================

-- --- Event catalog extension (lockstep with packages/platform/events/catalog.ts)
INSERT INTO platform.event_types(type, version, lane, description) VALUES
    ('consent.basis_recorded',       1, 'audit',  'A non-consent lawful basis was recorded for a subject/purpose'),
    ('processing.denied',            1, 'audit',  'Processing was refused by the purpose gate (no lawful basis)')
ON CONFLICT (type) DO NOTHING;

-- -----------------------------------------------------------------------------
-- Purpose catalog — mirrors packages/platform/governance/purposes.ts.
-- A purpose that is not in this catalog can never be a basis for processing.
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS platform.purposes (
    code                     text PRIMARY KEY,
    description              text NOT NULL,
    requires_explicit_consent boolean NOT NULL DEFAULT true,
    -- Which bases may EVER justify this purpose (a recorded basis must be in here).
    lawful_bases             text[] NOT NULL DEFAULT ARRAY['consent']::text[],
    created_at               timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT purposes_bases_valid CHECK (
        lawful_bases <@ ARRAY['consent','contract','legal_obligation','policy_exemption']::text[]
    )
);

INSERT INTO platform.purposes(code, description, requires_explicit_consent, lawful_bases) VALUES
    ('ONBOARDING_KYC',    'Identity verification and KYC compliance',        true,  ARRAY['consent','legal_obligation']),
    ('HEALTH_RECORDS',    'Processing medical records and prescriptions',    true,  ARRAY['consent','legal_obligation']),
    ('MARKETING',         'Promotional communications and personalized offers', true, ARRAY['consent']),
    ('EMPLOYMENT',        'Background checks and employment processing',     true,  ARRAY['consent','contract','legal_obligation']),
    ('FINANCIAL_SCORING', 'Credit scoring and loan eligibility checks',      true,  ARRAY['consent','contract','legal_obligation']),
    -- Platform-internal processing purposes (declared at every processing site).
    ('DOCUMENT_STORAGE',  'Storing a document in the encrypted vault',       true,  ARRAY['consent','contract','legal_obligation']),
    ('DOCUMENT_SHARING',  'Sharing a document with a named recipient',       true,  ARRAY['consent','contract','legal_obligation']),
    ('AI_SUMMARY',        'AI processing of content to produce a summary',   true,  ARRAY['consent']),
    ('CLOUD_OCR',         'Server-side OCR of Class-1 content (D7 Class 3)', true,  ARRAY['consent'])
ON CONFLICT (code) DO NOTHING;

-- -----------------------------------------------------------------------------
-- Consents — the legal artifact. Append-only lifecycle:
--   requested -> active | denied ; active -> expiring -> expired
--   active -> withdrawn ; {denied, expired, withdrawn} -> archived
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS platform.consents (
    id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id        uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
    -- PSEUDONYMOUS. Never raw PII: this reference reaches the immutable audit log.
    subject_ref         text NOT NULL CHECK (btrim(subject_ref) <> ''),
    purpose_code        text NOT NULL REFERENCES platform.purposes(code),
    status              text NOT NULL DEFAULT 'requested'
                            CHECK (status IN ('requested','active','denied','expiring','expired','withdrawn','archived')),
    lawful_basis        text NOT NULL DEFAULT 'consent' CHECK (lawful_basis = 'consent'),
    locale              text NOT NULL DEFAULT 'en',
    -- Guardian / minor consent (existing DPDP heritage).
    is_minor            boolean NOT NULL DEFAULT false,
    guardian_subject_ref text,
    notice_version      int,
    expires_at          timestamptz,
    requested_at        timestamptz NOT NULL DEFAULT now(),
    decided_at          timestamptz,
    withdrawn_at        timestamptz,
    CONSTRAINT consent_minor_requires_guardian CHECK (
        NOT is_minor OR guardian_subject_ref IS NOT NULL
    )
);
CREATE INDEX IF NOT EXISTS idx_consents_lookup
    ON platform.consents(workspace_id, subject_ref, purpose_code, status);

-- Consents are legal artifacts: no silent mutation. Only the SECURITY DEFINER
-- lifecycle functions may transition them, and a terminal state is final.
CREATE OR REPLACE FUNCTION platform.guard_consent_transition()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = platform, public, pg_catalog
AS $$
BEGIN
    IF TG_OP = 'DELETE' THEN
        RAISE EXCEPTION 'Consents are legal artifacts and cannot be deleted (append-only)'
            USING ERRCODE = 'check_violation';
    END IF;
    -- Terminal states never change again.
    IF OLD.status IN ('denied','withdrawn','expired','archived')
       AND NEW.status <> OLD.status
       AND NOT (OLD.status IN ('denied','withdrawn','expired') AND NEW.status = 'archived') THEN
        RAISE EXCEPTION 'Illegal consent transition % -> % (terminal state)', OLD.status, NEW.status
            USING ERRCODE = 'check_violation';
    END IF;
    -- The subject/purpose of a consent can never be rewritten.
    IF NEW.subject_ref <> OLD.subject_ref OR NEW.purpose_code <> OLD.purpose_code
       OR NEW.workspace_id <> OLD.workspace_id THEN
        RAISE EXCEPTION 'A consent''s workspace/subject/purpose is immutable'
            USING ERRCODE = 'check_violation';
    END IF;
    RETURN NEW;
END $$;

DROP TRIGGER IF EXISTS trg_guard_consent_transition ON platform.consents;
CREATE TRIGGER trg_guard_consent_transition
    BEFORE UPDATE OR DELETE ON platform.consents
    FOR EACH ROW EXECUTE FUNCTION platform.guard_consent_transition();

-- -----------------------------------------------------------------------------
-- Recorded NON-consent lawful bases (contract / legal_obligation /
-- policy_exemption). Without this table, a claim of "contract basis" would be
-- unfalsifiable — the gate would have to take the caller's word for it.
-- Recording one is an audited act.
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS platform.lawful_basis_records (
    id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id  uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
    subject_ref   text NOT NULL,
    purpose_code  text NOT NULL REFERENCES platform.purposes(code),
    basis         text NOT NULL CHECK (basis IN ('contract','legal_obligation','policy_exemption')),
    justification text NOT NULL CHECK (btrim(justification) <> ''),
    recorded_by   uuid REFERENCES auth.users(id) ON DELETE SET NULL,
    valid_until   timestamptz,
    revoked_at    timestamptz,
    created_at    timestamptz NOT NULL DEFAULT now(),
    UNIQUE (workspace_id, subject_ref, purpose_code, basis)
);

-- -----------------------------------------------------------------------------
-- Processing log — THE EVIDENCE. Every allowed processing act links
-- action -> purpose -> basis -> (consent). Append-only; feeds Evidence + Score.
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS platform.processing_log (
    id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
    subject_ref  text NOT NULL,
    purpose_code text NOT NULL REFERENCES platform.purposes(code),
    action       text NOT NULL,
    data_class   smallint NOT NULL DEFAULT 1 CHECK (data_class IN (1,2,3)),
    lawful_basis text NOT NULL CHECK (lawful_basis IN ('consent','contract','legal_obligation','policy_exemption')),
    consent_id   uuid REFERENCES platform.consents(id) ON DELETE SET NULL,
    actor_id     uuid REFERENCES auth.users(id) ON DELETE SET NULL,
    occurred_at  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_processing_log_subject
    ON platform.processing_log(workspace_id, subject_ref, occurred_at DESC);

CREATE OR REPLACE FUNCTION platform.guard_processing_log_append_only()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = platform, public, pg_catalog
AS $$
BEGIN
    RAISE EXCEPTION 'processing_log is append-only evidence and cannot be % ', TG_OP
        USING ERRCODE = 'check_violation';
END $$;

DROP TRIGGER IF EXISTS trg_processing_log_append_only ON platform.processing_log;
CREATE TRIGGER trg_processing_log_append_only
    BEFORE UPDATE OR DELETE ON platform.processing_log
    FOR EACH ROW EXECUTE FUNCTION platform.guard_processing_log_append_only();

-- =============================================================================
-- THE PURPOSE GATE (INV-4)
-- Pure check, no side effects. Called by A6 (share/store), A3 (cloud OCR),
-- B6 (AI), C2 (reports) BEFORE any personal-data processing.
-- FAILS CLOSED.
-- =============================================================================
CREATE OR REPLACE FUNCTION platform.purpose_gate(
    p_workspace_id uuid,
    p_subject_ref  text,
    p_purpose_code text,
    p_data_class   smallint DEFAULT 1)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER SET search_path = platform, public, pg_catalog
AS $$
DECLARE
    v_purpose  platform.purposes%rowtype;
    v_consent  platform.consents%rowtype;
    v_basis    platform.lawful_basis_records%rowtype;
BEGIN
    -- Unknown purpose => DENY (fail closed).
    SELECT * INTO v_purpose FROM platform.purposes WHERE code = p_purpose_code;
    IF NOT FOUND THEN
        RETURN jsonb_build_object('allowed', false, 'reason', 'unknown_purpose');
    END IF;

    -- D7 Class 3: server-side processing of Class-1 content additionally requires
    -- the workspace's explicit opt-in. Consent alone is not enough.
    IF p_data_class = 3 AND NOT EXISTS (
        SELECT 1 FROM platform.workspace_privacy_policy
         WHERE workspace_id = p_workspace_id AND server_processing_enabled
    ) THEN
        RETURN jsonb_build_object('allowed', false, 'reason', 'class3_opt_in_required');
    END IF;

    -- 1) An active, unexpired consent.
    SELECT * INTO v_consent
      FROM platform.consents
     WHERE workspace_id = p_workspace_id
       AND subject_ref  = p_subject_ref
       AND purpose_code = p_purpose_code
       AND status = 'active'
       AND (expires_at IS NULL OR expires_at > now())
     ORDER BY decided_at DESC NULLS LAST
     LIMIT 1;
    IF FOUND THEN
        RETURN jsonb_build_object(
            'allowed', true, 'basis', 'consent', 'consent_id', v_consent.id);
    END IF;

    -- 2) A recorded non-consent lawful basis, valid for this purpose.
    SELECT * INTO v_basis
      FROM platform.lawful_basis_records
     WHERE workspace_id = p_workspace_id
       AND subject_ref  = p_subject_ref
       AND purpose_code = p_purpose_code
       AND revoked_at IS NULL
       AND (valid_until IS NULL OR valid_until > now())
       AND basis = ANY (v_purpose.lawful_bases)   -- the purpose must permit this basis
     LIMIT 1;
    IF FOUND THEN
        RETURN jsonb_build_object(
            'allowed', true, 'basis', v_basis.basis, 'basis_record_id', v_basis.id);
    END IF;

    -- 3) Nothing justifies it.
    RETURN jsonb_build_object('allowed', false, 'reason', 'no_lawful_basis');
END $$;

-- -----------------------------------------------------------------------------
-- enforce_purpose — the ENFORCEMENT point (INV-4). Raises on deny; on allow,
-- writes tamper-evident evidence and emits processing.performed (audit lane).
-- Every engine that touches personal data calls THIS, not the bare gate.
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.enforce_purpose(
    p_workspace_id uuid,
    p_subject_ref  text,
    p_purpose_code text,
    p_action       text,
    p_data_class   smallint DEFAULT 1)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = platform, public, pg_catalog
AS $$
DECLARE
    v_user    uuid := auth.uid();
    v_verdict jsonb;
    v_id      uuid;
BEGIN
    IF NOT public.user_has_workspace_membership(p_workspace_id) THEN
        RAISE EXCEPTION 'enforce_purpose: not a member of workspace %', p_workspace_id
            USING ERRCODE = '42501';
    END IF;

    v_verdict := platform.purpose_gate(p_workspace_id, p_subject_ref, p_purpose_code, p_data_class);

    IF NOT (v_verdict->>'allowed')::boolean THEN
        -- Refusals are themselves auditable: we can prove we did NOT process.
        PERFORM platform.emit_event(
            'processing.denied',
            jsonb_build_object('purpose', p_purpose_code, 'action', p_action,
                               'reason', v_verdict->>'reason', 'data_class', p_data_class),
            p_workspace_id, NULL, v_user, 'user', 'subject', p_subject_ref,
            NULL, NULL, NULL, NULL, NULL, now());

        RAISE EXCEPTION 'Processing refused by the purpose gate: purpose=% action=% reason=% (INV-4)',
            p_purpose_code, p_action, v_verdict->>'reason'
            USING ERRCODE = '42501';
    END IF;

    INSERT INTO platform.processing_log(
        workspace_id, subject_ref, purpose_code, action, data_class, lawful_basis, consent_id, actor_id)
    VALUES (
        p_workspace_id, p_subject_ref, p_purpose_code, p_action, p_data_class,
        v_verdict->>'basis', (v_verdict->>'consent_id')::uuid, v_user)
    RETURNING id INTO v_id;

    PERFORM platform.emit_event(
        'processing.performed',
        jsonb_build_object('evidence_id', v_id, 'purpose', p_purpose_code, 'action', p_action,
                           'basis', v_verdict->>'basis', 'consent_id', v_verdict->>'consent_id',
                           'data_class', p_data_class),
        p_workspace_id, NULL, v_user, 'user', 'subject', p_subject_ref,
        NULL, NULL, NULL, NULL, NULL, now());

    RETURN v_id;
END $$;

-- =============================================================================
-- Consent lifecycle
-- =============================================================================
CREATE OR REPLACE FUNCTION public.request_consent(
    p_workspace_id uuid, p_subject_ref text, p_purpose_code text,
    p_locale text DEFAULT 'en', p_is_minor boolean DEFAULT false,
    p_guardian_subject_ref text DEFAULT NULL, p_expires_at timestamptz DEFAULT NULL)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = platform, public, pg_catalog
AS $$
DECLARE
    v_user uuid := auth.uid();
    v_id   uuid;
BEGIN
    IF NOT public.user_has_workspace_membership(p_workspace_id) THEN
        RAISE EXCEPTION 'request_consent: not a member of workspace %', p_workspace_id USING ERRCODE = '42501';
    END IF;

    INSERT INTO platform.consents(
        workspace_id, subject_ref, purpose_code, locale, is_minor, guardian_subject_ref, expires_at)
    VALUES (p_workspace_id, p_subject_ref, p_purpose_code, p_locale, p_is_minor, p_guardian_subject_ref, p_expires_at)
    RETURNING id INTO v_id;

    PERFORM platform.emit_event(
        'consent.requested',
        jsonb_build_object('consent_id', v_id, 'purpose', p_purpose_code, 'is_minor', p_is_minor),
        p_workspace_id, NULL, v_user, 'user', 'subject', p_subject_ref,
        NULL, 'consent-req:' || v_id::text, NULL, NULL, NULL, now());

    RETURN v_id;
END $$;

CREATE OR REPLACE FUNCTION public.record_consent_decision(p_consent_id uuid, p_decision text)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = platform, public, pg_catalog
AS $$
DECLARE
    v_user uuid := auth.uid();
    c      platform.consents%rowtype;
    v_new  text;
BEGIN
    SELECT * INTO c FROM platform.consents WHERE id = p_consent_id;
    IF NOT FOUND THEN
        RAISE EXCEPTION 'record_consent_decision: unknown consent' USING ERRCODE = 'no_data_found';
    END IF;
    IF NOT public.user_has_workspace_membership(c.workspace_id) THEN
        RAISE EXCEPTION 'record_consent_decision: not a member' USING ERRCODE = '42501';
    END IF;
    IF c.status <> 'requested' THEN
        RAISE EXCEPTION 'record_consent_decision: consent is % (only a requested consent may be decided)', c.status
            USING ERRCODE = 'check_violation';
    END IF;
    IF p_decision NOT IN ('grant','deny') THEN
        RAISE EXCEPTION 'record_consent_decision: decision must be grant|deny' USING ERRCODE = 'check_violation';
    END IF;

    v_new := CASE WHEN p_decision = 'grant' THEN 'active' ELSE 'denied' END;

    UPDATE platform.consents SET status = v_new, decided_at = now() WHERE id = p_consent_id;

    PERFORM platform.emit_event(
        CASE WHEN p_decision = 'grant' THEN 'consent.granted' ELSE 'consent.denied' END,
        jsonb_build_object('consent_id', p_consent_id, 'purpose', c.purpose_code),
        c.workspace_id, NULL, v_user, 'user', 'subject', c.subject_ref,
        NULL, 'consent-decide:' || p_consent_id::text, NULL, NULL, NULL, now());

    RETURN v_new;
END $$;

CREATE OR REPLACE FUNCTION public.withdraw_consent(p_consent_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = platform, public, pg_catalog
AS $$
DECLARE
    v_user uuid := auth.uid();
    c      platform.consents%rowtype;
BEGIN
    SELECT * INTO c FROM platform.consents WHERE id = p_consent_id;
    IF NOT FOUND THEN
        RAISE EXCEPTION 'withdraw_consent: unknown consent' USING ERRCODE = 'no_data_found';
    END IF;
    IF NOT public.user_has_workspace_membership(c.workspace_id) THEN
        RAISE EXCEPTION 'withdraw_consent: not a member' USING ERRCODE = '42501';
    END IF;
    IF c.status <> 'active' THEN
        RAISE EXCEPTION 'withdraw_consent: only an active consent can be withdrawn (is %)', c.status
            USING ERRCODE = 'check_violation';
    END IF;

    UPDATE platform.consents SET status = 'withdrawn', withdrawn_at = now() WHERE id = p_consent_id;

    -- Withdrawal takes effect immediately: the gate will now deny this purpose.
    PERFORM platform.emit_event(
        'consent.withdrawn',
        jsonb_build_object('consent_id', p_consent_id, 'purpose', c.purpose_code),
        c.workspace_id, NULL, v_user, 'user', 'subject', c.subject_ref,
        NULL, 'consent-withdraw:' || p_consent_id::text, NULL, NULL, NULL, now());
END $$;

CREATE OR REPLACE FUNCTION public.record_lawful_basis(
    p_workspace_id uuid, p_subject_ref text, p_purpose_code text,
    p_basis text, p_justification text, p_valid_until timestamptz DEFAULT NULL)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = platform, public, pg_catalog
AS $$
DECLARE
    v_user  uuid := auth.uid();
    v_bases text[];
    v_id    uuid;
BEGIN
    IF NOT public.user_has_workspace_membership(p_workspace_id) THEN
        RAISE EXCEPTION 'record_lawful_basis: not a member' USING ERRCODE = '42501';
    END IF;

    SELECT lawful_bases INTO v_bases FROM platform.purposes WHERE code = p_purpose_code;
    IF v_bases IS NULL THEN
        RAISE EXCEPTION 'record_lawful_basis: unknown purpose %', p_purpose_code USING ERRCODE = 'check_violation';
    END IF;
    IF NOT (p_basis = ANY (v_bases)) THEN
        RAISE EXCEPTION 'record_lawful_basis: purpose % does not permit basis % (permitted: %)',
            p_purpose_code, p_basis, v_bases USING ERRCODE = 'check_violation';
    END IF;

    INSERT INTO platform.lawful_basis_records(
        workspace_id, subject_ref, purpose_code, basis, justification, recorded_by, valid_until)
    VALUES (p_workspace_id, p_subject_ref, p_purpose_code, p_basis, p_justification, v_user, p_valid_until)
    ON CONFLICT (workspace_id, subject_ref, purpose_code, basis) DO UPDATE
        SET justification = EXCLUDED.justification, valid_until = EXCLUDED.valid_until,
            revoked_at = NULL, recorded_by = EXCLUDED.recorded_by
    RETURNING id INTO v_id;

    PERFORM platform.emit_event(
        'consent.basis_recorded',
        jsonb_build_object('basis_record_id', v_id, 'purpose', p_purpose_code, 'basis', p_basis),
        p_workspace_id, NULL, v_user, 'user', 'subject', p_subject_ref,
        NULL, NULL, NULL, NULL, NULL, now());

    RETURN v_id;
END $$;

-- Expiry sweep (cron/event-driven): active consents past their expiry lapse.
CREATE OR REPLACE FUNCTION platform.expire_consents(p_batch int DEFAULT 500)
RETURNS int
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = platform, public, pg_catalog
AS $$
DECLARE
    r platform.consents%rowtype;
    v int := 0;
BEGIN
    FOR r IN
        SELECT * FROM platform.consents
         WHERE status = 'active' AND expires_at IS NOT NULL AND expires_at <= now()
         LIMIT p_batch
    LOOP
        UPDATE platform.consents SET status = 'expired' WHERE id = r.id;
        PERFORM platform.emit_event(
            'consent.expired',
            jsonb_build_object('consent_id', r.id, 'purpose', r.purpose_code),
            r.workspace_id, NULL, NULL, 'system', 'subject', r.subject_ref,
            NULL, 'consent-expire:' || r.id::text, NULL, NULL, NULL, now());
        v := v + 1;
    END LOOP;
    RETURN v;
END $$;

-- =============================================================================
-- Security: RLS (workspace-scoped), ceremony-only writes.
-- =============================================================================
ALTER TABLE platform.purposes             ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform.consents             ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform.lawful_basis_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform.processing_log       ENABLE ROW LEVEL SECURITY;

CREATE POLICY purposes_read ON platform.purposes FOR SELECT TO authenticated USING (true);
CREATE POLICY consents_member_read ON platform.consents
    FOR SELECT TO authenticated USING (public.user_has_workspace_membership(workspace_id));
CREATE POLICY basis_member_read ON platform.lawful_basis_records
    FOR SELECT TO authenticated USING (public.user_has_workspace_membership(workspace_id));
CREATE POLICY processing_log_member_read ON platform.processing_log
    FOR SELECT TO authenticated USING (public.user_has_workspace_membership(workspace_id));

DO $$
DECLARE t text;
BEGIN
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'service_role') THEN
        FOREACH t IN ARRAY ARRAY['purposes','consents','lawful_basis_records','processing_log'] LOOP
            EXECUTE format('GRANT SELECT, INSERT, UPDATE, DELETE ON platform.%I TO service_role', t);
            EXECUTE format('CREATE POLICY %I ON platform.%I FOR ALL TO service_role USING (true) WITH CHECK (true)',
                           t || '_service_all', t);
            EXECUTE format('GRANT SELECT ON platform.%I TO authenticated', t);
        END LOOP;
    END IF;
END $$;

-- New platform.* functions: revoke the default PUBLIC EXECUTE (S0.5 hardening rule).
DO $$
DECLARE r record;
BEGIN
    FOR r IN
        SELECT p.oid::regprocedure AS sig FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace
         WHERE n.nspname = 'platform' AND p.prokind = 'f'
           AND p.prorettype <> 'pg_catalog.trigger'::regtype
    LOOP
        EXECUTE format('REVOKE ALL ON FUNCTION %s FROM PUBLIC', r.sig);
        IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname='anon') THEN
            EXECUTE format('REVOKE ALL ON FUNCTION %s FROM anon', r.sig); END IF;
        IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname='authenticated') THEN
            EXECUTE format('REVOKE ALL ON FUNCTION %s FROM authenticated', r.sig); END IF;
        IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname='service_role') THEN
            EXECUTE format('GRANT EXECUTE ON FUNCTION %s TO service_role', r.sig); END IF;
    END LOOP;
END $$;

DO $$
DECLARE f text;
BEGIN
    FOREACH f IN ARRAY ARRAY[
        'public.enforce_purpose(uuid,text,text,text,smallint)',
        'public.request_consent(uuid,text,text,text,boolean,text,timestamptz)',
        'public.record_consent_decision(uuid,text)',
        'public.withdraw_consent(uuid)',
        'public.record_lawful_basis(uuid,text,text,text,text,timestamptz)'
    ] LOOP
        EXECUTE format('REVOKE ALL ON FUNCTION %s FROM PUBLIC, anon', f);
        IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'service_role') THEN
            EXECUTE format('GRANT EXECUTE ON FUNCTION %s TO authenticated, service_role', f);
        END IF;
    END LOOP;
END $$;
