-- =============================================================================
-- Platform Sprint S0.6 (part 2/2) — A6 Document Lifecycle Engine
-- Spec: PLATFORM_FOUNDATION_ARCHITECTURE.md §A6 · ADR-0017.
--
-- The SPINE ENTITY. Its state machine constrains Ingestion, Consent, Policy,
-- Vault, Sharing and Erasure. Frozen state machine:
--
--   draft -> classified -> pending_approval
--   pending_approval -> vaulted            (user Protect)
--   pending_approval -> discarded          (user Ignore pre-vault)
--   vaulted -> shared / unshared           (reversible)
--   vaulted -> version_added -> vaulted    (new IMMUTABLE version)
--   vaulted -> retention_warned -> retention_grace -> deletion_requested
--   deletion_requested -> deletion_validated -> deleting -> deleted -> certified
--   deleted -> erased                      (CRYPTO-SHRED; audit retained)
--   any -> legal_hold (overrides retention/deletion) -> (release) prior state
--
-- Two hard integrations:
--   * S0.5 keys — vaulting REQUIRES a registered subject key; content is Class-1
--     E2EE and the server only ever holds ciphertext + a wrapped document key.
--   * S0.6 A5 — sharing is gated by enforce_purpose (INV-4). No unconsented
--     processing of personal data, ever.
--
-- Erasure = crypto-shred (destroy the keys). The ciphertext survives but is
-- cryptographically unrecoverable, while the immutable audit chain stays intact.
-- =============================================================================

-- --- Event catalog extension (lockstep with packages/platform/events/catalog.ts)
INSERT INTO platform.event_types(type, version, lane, description) VALUES
    ('document.legal_hold_applied',  1, 'audit',  'A legal hold was placed on a document (blocks deletion)'),
    ('document.legal_hold_released', 1, 'audit',  'A legal hold was released'),
    ('document.discarded',           1, 'domain', 'A pending document was discarded before vaulting')
ON CONFLICT (type) DO NOTHING;

-- -----------------------------------------------------------------------------
-- Documents — Class-2 METADATA ONLY. The content lives encrypted in R2; the
-- server never holds its plaintext, and the document key (S0.5) is wrapped.
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS platform.documents (
    id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id    uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
    -- PSEUDONYMOUS data-principal reference; ties the doc to its S0.5 subject key
    -- so that erasure cascades correctly.
    subject_ref     text NOT NULL CHECK (btrim(subject_ref) <> ''),
    state           text NOT NULL DEFAULT 'pending_approval' CHECK (state IN (
                        'draft','classified','pending_approval','discarded',
                        'vaulted','retention_warned','retention_grace',
                        'deletion_requested','deletion_validated','deleting',
                        'deleted','certified','erased')),
    -- Legal hold is orthogonal to state: it OVERRIDES retention/deletion.
    legal_hold      boolean NOT NULL DEFAULT false,
    data_class      smallint NOT NULL DEFAULT 1 CHECK (data_class IN (1,2,3)),
    current_version int NOT NULL DEFAULT 0,
    -- Class-2 derived metadata (server-readable by design).
    classification  text,
    confidence      numeric(4,3) CHECK (confidence IS NULL OR (confidence >= 0 AND confidence <= 1)),
    risk            text,
    created_by      uuid REFERENCES auth.users(id) ON DELETE SET NULL,
    created_at      timestamptz NOT NULL DEFAULT now(),
    updated_at      timestamptz NOT NULL DEFAULT now(),
    deleted_at      timestamptz,
    erased_at       timestamptz
);
CREATE INDEX IF NOT EXISTS idx_documents_workspace_state ON platform.documents(workspace_id, state);
CREATE INDEX IF NOT EXISTS idx_documents_subject ON platform.documents(workspace_id, subject_ref);

-- -----------------------------------------------------------------------------
-- Document versions — IMMUTABLE-AFTER-COMMIT (frozen §0.4). A change is a new
-- version, never an in-place edit. Enforced by trigger, not convention.
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS platform.document_versions (
    id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    document_id  uuid NOT NULL REFERENCES platform.documents(id) ON DELETE CASCADE,
    version      int  NOT NULL CHECK (version >= 1),
    -- SHA-256 of the CIPHERTEXT + the R2 object key. No plaintext, ever.
    content_hash text NOT NULL CHECK (btrim(content_hash) <> ''),
    storage_path text NOT NULL CHECK (btrim(storage_path) <> ''),
    size_bytes   bigint CHECK (size_bytes IS NULL OR size_bytes >= 0),
    created_by   uuid REFERENCES auth.users(id) ON DELETE SET NULL,
    created_at   timestamptz NOT NULL DEFAULT now(),
    UNIQUE (document_id, version)
);

CREATE OR REPLACE FUNCTION platform.guard_document_version_immutable()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = platform, public, pg_catalog
AS $$
BEGIN
    RAISE EXCEPTION
        'document_versions are immutable-after-commit: a change is a NEW version, never an in-place % ',
        TG_OP USING ERRCODE = 'check_violation';
END $$;

DROP TRIGGER IF EXISTS trg_document_version_immutable ON platform.document_versions;
CREATE TRIGGER trg_document_version_immutable
    BEFORE UPDATE OR DELETE ON platform.document_versions
    FOR EACH ROW EXECUTE FUNCTION platform.guard_document_version_immutable();

-- -----------------------------------------------------------------------------
-- Shares — every share carries a PURPOSE (gated) and an expiry.
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS platform.document_shares (
    id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    document_id   uuid NOT NULL REFERENCES platform.documents(id) ON DELETE CASCADE,
    recipient_ref text NOT NULL CHECK (btrim(recipient_ref) <> ''),
    purpose_code  text NOT NULL REFERENCES platform.purposes(code),
    evidence_id   uuid REFERENCES platform.processing_log(id) ON DELETE SET NULL,
    expires_at    timestamptz,
    revoked_at    timestamptz,
    shared_by     uuid REFERENCES auth.users(id) ON DELETE SET NULL,
    created_at    timestamptz NOT NULL DEFAULT now()
);

-- -----------------------------------------------------------------------------
-- Deletion requests + certificates (the compliance deliverable).
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS platform.deletion_requests (
    id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id  uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
    document_id   uuid REFERENCES platform.documents(id) ON DELETE CASCADE,
    subject_ref   text,
    scope         text NOT NULL CHECK (scope IN ('document','subject')),
    status        text NOT NULL DEFAULT 'requested'
                     CHECK (status IN ('requested','validated','processing','completed','rejected')),
    reason        text,
    rejected_reason text,
    requested_by  uuid REFERENCES auth.users(id) ON DELETE SET NULL,
    created_at    timestamptz NOT NULL DEFAULT now(),
    completed_at  timestamptz
);

CREATE TABLE IF NOT EXISTS platform.deletion_certificates (
    id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    deletion_request_id uuid NOT NULL REFERENCES platform.deletion_requests(id) ON DELETE CASCADE,
    workspace_id        uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
    -- Sealed: SHA-256 over the certificate payload. Tamper-evident.
    certificate_hash    text NOT NULL,
    payload             jsonb NOT NULL,
    issued_at           timestamptz NOT NULL DEFAULT now()
);

-- =============================================================================
-- LIFECYCLE OPERATIONS
-- =============================================================================

-- --- Vault a document (the A3 approval handoff) -------------------------------
-- Requires a registered S0.5 subject key: content cannot be vaulted unless the
-- key substrate can protect it (and later shred it).
CREATE OR REPLACE FUNCTION public.vault_document(
    p_workspace_id     uuid,
    p_subject_ref      text,
    p_wrapped_doc_key  text,      -- CIPHERTEXT (S0.5)
    p_content_hash     text,      -- hash of the CIPHERTEXT
    p_storage_path     text,      -- R2 object key
    p_classification   text DEFAULT NULL,
    p_confidence       numeric DEFAULT NULL,
    p_data_class       smallint DEFAULT 1,
    p_size_bytes       bigint DEFAULT NULL)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = platform, public, pg_catalog
AS $$
DECLARE
    v_user    uuid := auth.uid();
    v_subject uuid;
    v_doc     uuid;
BEGIN
    IF NOT public.user_has_workspace_membership(p_workspace_id) THEN
        RAISE EXCEPTION 'vault_document: not a member of workspace %', p_workspace_id USING ERRCODE = '42501';
    END IF;

    -- INV-4: storing a data principal's document IS processing. Gate it.
    PERFORM public.enforce_purpose(
        p_workspace_id, p_subject_ref, 'DOCUMENT_STORAGE', 'vault_document', p_data_class);

    -- The S0.5 key substrate must be able to protect (and later shred) this.
    SELECT id INTO v_subject FROM platform.subject_keys
     WHERE workspace_id = p_workspace_id AND subject_ref = p_subject_ref AND status = 'active';
    IF v_subject IS NULL THEN
        RAISE EXCEPTION
            'vault_document: no active subject key for % — register one first (S0.5); content must be protectable and shreddable',
            p_subject_ref USING ERRCODE = 'check_violation';
    END IF;

    INSERT INTO platform.documents(
        workspace_id, subject_ref, state, data_class, current_version,
        classification, confidence, created_by)
    VALUES (p_workspace_id, p_subject_ref, 'vaulted', p_data_class, 1,
            p_classification, p_confidence, v_user)
    RETURNING id INTO v_doc;

    INSERT INTO platform.document_versions(
        document_id, version, content_hash, storage_path, size_bytes, created_by)
    VALUES (v_doc, 1, p_content_hash, p_storage_path, p_size_bytes, v_user);

    -- Bind the wrapped document key (S0.5), linked to the subject key so that
    -- erasure of the subject cascades to this document's content.
    PERFORM public.register_document_key(
        p_workspace_id, v_doc, p_wrapped_doc_key, v_subject, p_data_class);

    PERFORM platform.emit_event(
        'document.vaulted',
        jsonb_build_object('document_id', v_doc, 'version', 1, 'data_class', p_data_class,
                           'classification', p_classification, 'content_hash', p_content_hash),
        p_workspace_id, NULL, v_user, 'user', 'document', v_doc::text,
        NULL, 'vault:' || v_doc::text, NULL, NULL, NULL, now());

    RETURN v_doc;
END $$;

-- --- Add an immutable version --------------------------------------------------
CREATE OR REPLACE FUNCTION public.add_document_version(
    p_document_id uuid, p_content_hash text, p_storage_path text, p_size_bytes bigint DEFAULT NULL)
RETURNS int
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = platform, public, pg_catalog
AS $$
DECLARE
    v_user uuid := auth.uid();
    d      platform.documents%rowtype;
    v_next int;
BEGIN
    SELECT * INTO d FROM platform.documents WHERE id = p_document_id;
    IF NOT FOUND THEN
        RAISE EXCEPTION 'add_document_version: unknown document' USING ERRCODE = 'no_data_found';
    END IF;
    IF NOT public.user_has_workspace_membership(d.workspace_id) THEN
        RAISE EXCEPTION 'add_document_version: not a member' USING ERRCODE = '42501';
    END IF;
    IF d.state <> 'vaulted' THEN
        RAISE EXCEPTION 'add_document_version: document is % (only a vaulted document may gain a version)', d.state
            USING ERRCODE = 'check_violation';
    END IF;

    v_next := d.current_version + 1;

    INSERT INTO platform.document_versions(
        document_id, version, content_hash, storage_path, size_bytes, created_by)
    VALUES (p_document_id, v_next, p_content_hash, p_storage_path, p_size_bytes, v_user);

    UPDATE platform.documents SET current_version = v_next, updated_at = now() WHERE id = p_document_id;

    PERFORM platform.emit_event(
        'document.version_added',
        jsonb_build_object('document_id', p_document_id, 'version', v_next, 'content_hash', p_content_hash),
        d.workspace_id, NULL, v_user, 'user', 'document', p_document_id::text,
        NULL, 'ver:' || p_document_id::text || ':' || v_next::text, NULL, NULL, NULL, now());

    RETURN v_next;
END $$;

-- --- Share (INV-4: purpose-gated) ----------------------------------------------
CREATE OR REPLACE FUNCTION public.share_document(
    p_document_id uuid, p_recipient_ref text, p_purpose_code text,
    p_expires_at timestamptz DEFAULT NULL)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = platform, public, pg_catalog
AS $$
DECLARE
    v_user     uuid := auth.uid();
    d          platform.documents%rowtype;
    v_evidence uuid;
    v_share    uuid;
BEGIN
    SELECT * INTO d FROM platform.documents WHERE id = p_document_id;
    IF NOT FOUND THEN
        RAISE EXCEPTION 'share_document: unknown document' USING ERRCODE = 'no_data_found';
    END IF;
    IF NOT public.user_has_workspace_membership(d.workspace_id) THEN
        RAISE EXCEPTION 'share_document: not a member' USING ERRCODE = '42501';
    END IF;
    IF d.state <> 'vaulted' THEN
        RAISE EXCEPTION 'share_document: only a vaulted document can be shared (is %)', d.state
            USING ERRCODE = 'check_violation';
    END IF;

    -- INV-4. Sharing a data principal's document is processing: it must be
    -- justified by a lawful basis, and the act becomes evidence. This raises if
    -- the gate refuses.
    v_evidence := public.enforce_purpose(
        d.workspace_id, d.subject_ref, p_purpose_code, 'share_document', d.data_class);

    INSERT INTO platform.document_shares(
        document_id, recipient_ref, purpose_code, evidence_id, expires_at, shared_by)
    VALUES (p_document_id, p_recipient_ref, p_purpose_code, v_evidence, p_expires_at, v_user)
    RETURNING id INTO v_share;

    PERFORM platform.emit_event(
        'document.shared',
        jsonb_build_object('document_id', p_document_id, 'share_id', v_share,
                           'purpose', p_purpose_code, 'evidence_id', v_evidence),
        d.workspace_id, NULL, v_user, 'user', 'document', p_document_id::text,
        NULL, 'share:' || v_share::text, NULL, NULL, NULL, now());

    RETURN v_share;
END $$;

CREATE OR REPLACE FUNCTION public.revoke_document_share(p_share_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = platform, public, pg_catalog
AS $$
DECLARE
    v_user uuid := auth.uid();
    s      platform.document_shares%rowtype;
    d      platform.documents%rowtype;
BEGIN
    SELECT * INTO s FROM platform.document_shares WHERE id = p_share_id;
    IF NOT FOUND THEN
        RAISE EXCEPTION 'revoke_document_share: unknown share' USING ERRCODE = 'no_data_found';
    END IF;
    SELECT * INTO d FROM platform.documents WHERE id = s.document_id;
    IF NOT public.user_has_workspace_membership(d.workspace_id) THEN
        RAISE EXCEPTION 'revoke_document_share: not a member' USING ERRCODE = '42501';
    END IF;

    UPDATE platform.document_shares SET revoked_at = now() WHERE id = p_share_id AND revoked_at IS NULL;

    -- NOTE: revocation is an ACCESS-CONTROL action, not a cryptographic one.
    -- Content already disclosed to a recipient cannot be cryptographically
    -- recalled (ADR-0019 §8). The UI must never claim otherwise.
    PERFORM platform.emit_event(
        'document.unshared',
        jsonb_build_object('document_id', s.document_id, 'share_id', p_share_id),
        d.workspace_id, NULL, v_user, 'user', 'document', s.document_id::text,
        NULL, 'unshare:' || p_share_id::text, NULL, NULL, NULL, now());
END $$;

-- --- Legal hold (overrides retention/deletion) ---------------------------------
CREATE OR REPLACE FUNCTION public.set_legal_hold(p_document_id uuid, p_hold boolean)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = platform, public, pg_catalog
AS $$
DECLARE
    v_user uuid := auth.uid();
    d      platform.documents%rowtype;
BEGIN
    SELECT * INTO d FROM platform.documents WHERE id = p_document_id;
    IF NOT FOUND THEN
        RAISE EXCEPTION 'set_legal_hold: unknown document' USING ERRCODE = 'no_data_found';
    END IF;
    IF NOT public.user_has_workspace_membership(d.workspace_id) THEN
        RAISE EXCEPTION 'set_legal_hold: not a member' USING ERRCODE = '42501';
    END IF;

    UPDATE platform.documents SET legal_hold = p_hold, updated_at = now() WHERE id = p_document_id;

    PERFORM platform.emit_event(
        CASE WHEN p_hold THEN 'document.legal_hold_applied' ELSE 'document.legal_hold_released' END,
        jsonb_build_object('document_id', p_document_id),
        d.workspace_id, NULL, v_user, 'user', 'document', p_document_id::text,
        NULL, NULL, NULL, NULL, NULL, now());
END $$;

-- --- Deletion request ----------------------------------------------------------
CREATE OR REPLACE FUNCTION public.request_document_deletion(
    p_document_id uuid, p_reason text DEFAULT NULL)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = platform, public, pg_catalog
AS $$
DECLARE
    v_user uuid := auth.uid();
    d      platform.documents%rowtype;
    v_req  uuid;
BEGIN
    SELECT * INTO d FROM platform.documents WHERE id = p_document_id;
    IF NOT FOUND THEN
        RAISE EXCEPTION 'request_document_deletion: unknown document' USING ERRCODE = 'no_data_found';
    END IF;
    IF NOT public.user_has_workspace_membership(d.workspace_id) THEN
        RAISE EXCEPTION 'request_document_deletion: not a member' USING ERRCODE = '42501';
    END IF;

    INSERT INTO platform.deletion_requests(
        workspace_id, document_id, subject_ref, scope, reason, requested_by)
    VALUES (d.workspace_id, p_document_id, d.subject_ref, 'document', p_reason, v_user)
    RETURNING id INTO v_req;

    UPDATE platform.documents SET state = 'deletion_requested', updated_at = now()
     WHERE id = p_document_id AND state = 'vaulted';

    PERFORM platform.emit_event(
        'document.deletion_requested',
        jsonb_build_object('document_id', p_document_id, 'deletion_request_id', v_req, 'reason', p_reason),
        d.workspace_id, NULL, v_user, 'user', 'document', p_document_id::text,
        NULL, 'delreq:' || v_req::text, NULL, NULL, NULL, now());

    RETURN v_req;
END $$;

-- --- Complete a deletion: validate -> shred the key -> certify ------------------
-- LEGAL HOLD BLOCKS THIS. The key is destroyed, so the R2 ciphertext becomes
-- cryptographically unrecoverable; a sealed certificate is issued as evidence.
CREATE OR REPLACE FUNCTION public.complete_document_deletion(p_request_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = platform, public, pg_catalog
AS $$
DECLARE
    v_user    uuid := auth.uid();
    r         platform.deletion_requests%rowtype;
    d         platform.documents%rowtype;
    v_payload jsonb;
    v_hash    text;
    v_cert    uuid;
BEGIN
    SELECT * INTO r FROM platform.deletion_requests WHERE id = p_request_id;
    IF NOT FOUND THEN
        RAISE EXCEPTION 'complete_document_deletion: unknown request' USING ERRCODE = 'no_data_found';
    END IF;
    IF NOT public.user_has_workspace_membership(r.workspace_id) THEN
        RAISE EXCEPTION 'complete_document_deletion: not a member' USING ERRCODE = '42501';
    END IF;
    IF r.status <> 'requested' THEN
        RAISE EXCEPTION 'complete_document_deletion: request is % (expected requested)', r.status
            USING ERRCODE = 'check_violation';
    END IF;

    SELECT * INTO d FROM platform.documents WHERE id = r.document_id;

    -- Retention/deletion validation: a legal hold OVERRIDES the deletion.
    IF d.legal_hold THEN
        UPDATE platform.deletion_requests
           SET status = 'rejected', rejected_reason = 'legal_hold'
         WHERE id = p_request_id;
        RAISE EXCEPTION 'complete_document_deletion: document % is under LEGAL HOLD — deletion refused', d.id
            USING ERRCODE = 'check_violation';
    END IF;

    UPDATE platform.deletion_requests SET status = 'processing' WHERE id = p_request_id;

    -- CRYPTO-SHRED this document's key. The ciphertext in R2 survives but is now
    -- unrecoverable by ANY party, including us.
    UPDATE platform.document_keys
       SET wrapped_key = NULL, status = 'shredded', shredded_at = now()
     WHERE workspace_id = r.workspace_id AND document_id = r.document_id AND status = 'active';

    UPDATE platform.documents
       SET state = 'deleted', deleted_at = now(), updated_at = now()
     WHERE id = r.document_id;

    -- Seal a tamper-evident certificate (the compliance deliverable).
    v_payload := jsonb_build_object(
        'deletion_request_id', p_request_id,
        'document_id', r.document_id,
        'workspace_id', r.workspace_id,
        'subject_ref', r.subject_ref,
        'method', 'crypto_shred',
        'key_destroyed', true,
        'deleted_at', now());
    v_hash := encode(extensions.digest(v_payload::text, 'sha256'), 'hex');

    INSERT INTO platform.deletion_certificates(
        deletion_request_id, workspace_id, certificate_hash, payload)
    VALUES (p_request_id, r.workspace_id, v_hash, v_payload)
    RETURNING id INTO v_cert;

    UPDATE platform.deletion_requests SET status = 'completed', completed_at = now() WHERE id = p_request_id;
    UPDATE platform.documents SET state = 'certified', updated_at = now() WHERE id = r.document_id;

    PERFORM platform.emit_event(
        'document.deleted',
        jsonb_build_object('document_id', r.document_id, 'deletion_request_id', p_request_id,
                           'certificate_id', v_cert, 'method', 'crypto_shred'),
        r.workspace_id, NULL, v_user, 'user', 'document', r.document_id::text,
        NULL, 'del:' || p_request_id::text, NULL, NULL, NULL, now());

    PERFORM platform.emit_event(
        'evidence.sealed',
        jsonb_build_object('certificate_id', v_cert, 'certificate_hash', v_hash, 'kind', 'deletion'),
        r.workspace_id, NULL, v_user, 'user', 'certificate', v_cert::text,
        NULL, 'cert:' || v_cert::text, NULL, NULL, NULL, now());

    RETURN jsonb_build_object(
        'deletion_request_id', p_request_id, 'certificate_id', v_cert,
        'certificate_hash', v_hash, 'method', 'crypto_shred');
END $$;

-- --- RIGHT TO ERASURE: erase every document of a subject -----------------------
-- Crypto-shreds the S0.5 subject key (cascading to all its document keys), marks
-- the documents erased, and issues a sealed certificate. The immutable audit
-- chain is untouched: an auditor can still prove THAT the erasure happened.
-- Documents under legal hold BLOCK the erasure (the law wins over the request).
CREATE OR REPLACE FUNCTION public.erase_subject(
    p_workspace_id uuid, p_subject_ref text, p_reason text DEFAULT 'right_to_erasure')
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = platform, public, pg_catalog
AS $$
DECLARE
    v_user    uuid := auth.uid();
    v_held    int;
    v_req     uuid;
    v_docs    int;
    v_shred   jsonb;
    v_payload jsonb;
    v_hash    text;
    v_cert    uuid;
BEGIN
    IF NOT public.user_has_workspace_membership(p_workspace_id) THEN
        RAISE EXCEPTION 'erase_subject: not a member of workspace %', p_workspace_id USING ERRCODE = '42501';
    END IF;

    -- Legal hold overrides the erasure request.
    SELECT count(*) INTO v_held FROM platform.documents
     WHERE workspace_id = p_workspace_id AND subject_ref = p_subject_ref
       AND legal_hold AND state NOT IN ('erased','deleted','certified');
    IF v_held > 0 THEN
        RAISE EXCEPTION
            'erase_subject: % document(s) for this subject are under LEGAL HOLD — erasure refused until released',
            v_held USING ERRCODE = 'check_violation';
    END IF;

    INSERT INTO platform.deletion_requests(
        workspace_id, subject_ref, scope, status, reason, requested_by)
    VALUES (p_workspace_id, p_subject_ref, 'subject', 'processing', p_reason, v_user)
    RETURNING id INTO v_req;

    -- THE ERASURE: destroy the subject key; S0.5 cascades to every document key.
    v_shred := public.shred_subject_key(p_workspace_id, p_subject_ref);

    WITH erased AS (
        UPDATE platform.documents
           SET state = 'erased', erased_at = now(), updated_at = now()
         WHERE workspace_id = p_workspace_id AND subject_ref = p_subject_ref
           AND state <> 'erased'
        RETURNING 1
    ) SELECT count(*) INTO v_docs FROM erased;

    v_payload := jsonb_build_object(
        'deletion_request_id', v_req,
        'workspace_id', p_workspace_id,
        'subject_ref', p_subject_ref,          -- pseudonymous by contract
        'method', 'crypto_shred',
        'subject_key_destroyed', true,
        'document_keys_shredded', v_shred->'document_keys_shredded',
        'documents_erased', v_docs,
        'audit_retained', true,                 -- the chain survives (ADR-0017)
        'erased_at', now());
    v_hash := encode(extensions.digest(v_payload::text, 'sha256'), 'hex');

    INSERT INTO platform.deletion_certificates(
        deletion_request_id, workspace_id, certificate_hash, payload)
    VALUES (v_req, p_workspace_id, v_hash, v_payload)
    RETURNING id INTO v_cert;

    UPDATE platform.deletion_requests SET status = 'completed', completed_at = now() WHERE id = v_req;

    PERFORM platform.emit_event(
        'document.erased',
        jsonb_build_object('subject_ref', p_subject_ref, 'documents_erased', v_docs,
                           'certificate_id', v_cert, 'method', 'crypto_shred'),
        p_workspace_id, NULL, v_user, 'user', 'subject', p_subject_ref,
        NULL, 'erase:' || v_req::text, NULL, NULL, NULL, now());

    PERFORM platform.emit_event(
        'evidence.sealed',
        jsonb_build_object('certificate_id', v_cert, 'certificate_hash', v_hash, 'kind', 'erasure'),
        p_workspace_id, NULL, v_user, 'user', 'certificate', v_cert::text,
        NULL, 'cert:' || v_cert::text, NULL, NULL, NULL, now());

    RETURN jsonb_build_object(
        'deletion_request_id', v_req, 'documents_erased', v_docs,
        'document_keys_shredded', v_shred->'document_keys_shredded',
        'certificate_id', v_cert, 'certificate_hash', v_hash, 'irreversible', true);
END $$;

-- =============================================================================
-- Security: RLS + grants.
-- =============================================================================
ALTER TABLE platform.documents             ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform.document_versions     ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform.document_shares       ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform.deletion_requests     ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform.deletion_certificates ENABLE ROW LEVEL SECURITY;

CREATE POLICY documents_member_read ON platform.documents
    FOR SELECT TO authenticated USING (public.user_has_workspace_membership(workspace_id));
CREATE POLICY document_versions_member_read ON platform.document_versions
    FOR SELECT TO authenticated USING (EXISTS (
        SELECT 1 FROM platform.documents d WHERE d.id = document_id
          AND public.user_has_workspace_membership(d.workspace_id)));
CREATE POLICY document_shares_member_read ON platform.document_shares
    FOR SELECT TO authenticated USING (EXISTS (
        SELECT 1 FROM platform.documents d WHERE d.id = document_id
          AND public.user_has_workspace_membership(d.workspace_id)));
CREATE POLICY deletion_requests_member_read ON platform.deletion_requests
    FOR SELECT TO authenticated USING (public.user_has_workspace_membership(workspace_id));
CREATE POLICY deletion_certificates_member_read ON platform.deletion_certificates
    FOR SELECT TO authenticated USING (public.user_has_workspace_membership(workspace_id));

DO $$
DECLARE t text;
BEGIN
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'service_role') THEN
        FOREACH t IN ARRAY ARRAY['documents','document_versions','document_shares',
                                 'deletion_requests','deletion_certificates'] LOOP
            EXECUTE format('GRANT SELECT, INSERT, UPDATE, DELETE ON platform.%I TO service_role', t);
            EXECUTE format('CREATE POLICY %I ON platform.%I FOR ALL TO service_role USING (true) WITH CHECK (true)',
                           t || '_service_all', t);
            EXECUTE format('GRANT SELECT ON platform.%I TO authenticated', t);
        END LOOP;
    END IF;
END $$;

-- New platform.* functions: revoke default PUBLIC EXECUTE (S0.5 hardening rule).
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
        'public.vault_document(uuid,text,text,text,text,text,numeric,smallint,bigint)',
        'public.add_document_version(uuid,text,text,bigint)',
        'public.share_document(uuid,text,text,timestamptz)',
        'public.revoke_document_share(uuid)',
        'public.set_legal_hold(uuid,boolean)',
        'public.request_document_deletion(uuid,text)',
        'public.complete_document_deletion(uuid)',
        'public.erase_subject(uuid,text,text)'
    ] LOOP
        EXECUTE format('REVOKE ALL ON FUNCTION %s FROM PUBLIC, anon', f);
        IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'service_role') THEN
            EXECUTE format('GRANT EXECUTE ON FUNCTION %s TO authenticated, service_role', f);
        END IF;
    END LOOP;
END $$;
