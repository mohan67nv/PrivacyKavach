-- =============================================================================
-- Platform Sprint S0.9 — A3 Unified Ingestion Pipeline
-- Spec: PLATFORM_FOUNDATION_ARCHITECTURE.md §A3 · ADR-0014.
--
-- ONE pipeline, MANY source adapters. Scanner, Discovery and Connectors are not
-- three features -- they are three ADAPTERS feeding one pipeline:
--
--   source adapter -> normalize -> DEDUP -> process -> recommend
--                                                        |
--                                              APPROVAL GATE (never automatic)
--                                                        |
--                                                  vault_document (A6)
--
-- Two properties this buys us:
--   1. Adding connector #21 is a NEW ADAPTER ROW, not new plumbing.
--   2. Cross-source dedup is possible at all: the same PAN found in the gallery
--      AND in Gmail collapses to one document. Impossible with three pipelines.
--
-- THE PIPELINE IS ALWAYS READY; ADAPTERS CARRY THE MATURITY (D2). A PREVIEW
-- connector is a preview *adapter*, not a shaky pipeline. EARLY_ACCESS adapters
-- are waitlist cards, not software: they CANNOT ingest (enforced below).
--
-- Vaulting is APPROVAL-GATED, never automatic (D8 / scan-workflow doc). The
-- pipeline recommends; the human decides.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- Source adapter registry — makes the D2 maturity map DATA, not code.
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS platform.source_adapters (
    adapter      text PRIMARY KEY,
    kind         text NOT NULL CHECK (kind IN ('device','cloud','agent')),
    display_name text NOT NULL,
    -- D0 maturity. EARLY_ACCESS = a waitlist card, NOT shippable software.
    maturity     text NOT NULL CHECK (maturity IN ('READY','BETA','PREVIEW','EARLY_ACCESS')),
    enabled      boolean NOT NULL DEFAULT true,
    created_at   timestamptz NOT NULL DEFAULT now()
);

INSERT INTO platform.source_adapters(adapter, kind, display_name, maturity) VALUES
    -- Device adapters (Scanner) — the flagship path.
    ('camera',            'device', 'Camera scan',        'READY'),
    ('gallery',           'device', 'Photo gallery',      'READY'),
    ('file',              'device', 'File / PDF import',  'READY'),
    ('web_upload',        'device', 'Dashboard upload',   'READY'),
    -- Cloud connectors (D2 launch maturity map).
    ('gdrive',            'cloud',  'Google Drive',       'READY'),
    ('gmail',             'cloud',  'Gmail',              'BETA'),
    ('onedrive',          'cloud',  'OneDrive',           'PREVIEW'),
    ('dropbox',           'cloud',  'Dropbox',            'PREVIEW'),
    ('sharepoint',        'cloud',  'SharePoint',         'PREVIEW'),
    ('outlook',           'cloud',  'Outlook',            'PREVIEW'),
    -- Agents: EARLY ACCESS = waitlist cards. Cannot ingest (D2 exclusion).
    ('desktop_agent',     'agent',  'Desktop agent',      'EARLY_ACCESS'),
    ('browser_extension', 'agent',  'Browser extension',  'EARLY_ACCESS'),
    ('onprem_relay',      'agent',  'On-prem relay',      'EARLY_ACCESS')
ON CONFLICT (adapter) DO NOTHING;

-- -----------------------------------------------------------------------------
-- Ingestion sessions + items (the pipeline entity).
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS platform.ingestion_sessions (
    id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
    adapter      text NOT NULL REFERENCES platform.source_adapters(adapter),
    status       text NOT NULL DEFAULT 'open' CHECK (status IN ('open','closed')),
    started_by   uuid REFERENCES auth.users(id) ON DELETE SET NULL,
    created_at   timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS platform.ingestion_items (
    id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id     uuid NOT NULL REFERENCES platform.ingestion_sessions(id) ON DELETE CASCADE,
    workspace_id   uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
    adapter        text NOT NULL REFERENCES platform.source_adapters(adapter),
    -- Where the adapter found it (a gallery id, a Gmail message id, ...).
    external_ref   text,
    subject_ref    text NOT NULL CHECK (btrim(subject_ref) <> ''),
    -- SHA-256 of the CIPHERTEXT + the R2 object key + the wrapped document key.
    -- The pipeline never sees plaintext: the client encrypts before submitting.
    content_hash   text NOT NULL CHECK (btrim(content_hash) <> ''),
    storage_path   text NOT NULL CHECK (btrim(storage_path) <> ''),
    wrapped_doc_key text NOT NULL CHECK (btrim(wrapped_doc_key) <> ''),
    size_bytes     bigint,
    -- Intelligence-stage outputs. In S0.9 these arrive from the (on-device)
    -- adapter; the AI Gateway (B6) becomes their producer in its sprint without
    -- changing this contract.
    classification text,
    confidence     numeric(4,3) CHECK (confidence IS NULL OR (confidence >= 0 AND confidence <= 1)),
    risk           text,
    data_class     smallint NOT NULL DEFAULT 1 CHECK (data_class IN (1,2,3)),
    -- Pipeline state machine.
    state          text NOT NULL DEFAULT 'discovered' CHECK (state IN (
                       'discovered','duplicate','recommended','approved','rejected','ignored','failed')),
    recommendation text CHECK (recommendation IN ('protect','review','ignore')),
    -- Cross-source dedup: the document this item duplicates.
    duplicate_of   uuid REFERENCES platform.documents(id) ON DELETE SET NULL,
    -- Set on approval: the vaulted document (A6).
    document_id    uuid REFERENCES platform.documents(id) ON DELETE SET NULL,
    decided_by     uuid REFERENCES auth.users(id) ON DELETE SET NULL,
    decided_at     timestamptz,
    created_at     timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_ingestion_items_state
    ON platform.ingestion_items(workspace_id, state);

-- -----------------------------------------------------------------------------
-- Cross-source dedup index. THE reason the pipeline must be unified: the same
-- document arriving from the gallery and from Gmail collapses to one.
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS platform.dedup_index (
    workspace_id  uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
    content_hash  text NOT NULL,
    document_id   uuid NOT NULL REFERENCES platform.documents(id) ON DELETE CASCADE,
    first_adapter text NOT NULL,
    first_seen_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (workspace_id, content_hash)
);

-- -----------------------------------------------------------------------------
-- Connectors — a cloud adapter's credentials/cursor/health. Credentials are
-- stored WRAPPED (ciphertext); the server never holds a plaintext token.
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS platform.connectors (
    id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id        uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
    adapter             text NOT NULL REFERENCES platform.source_adapters(adapter),
    status              text NOT NULL DEFAULT 'connected'
                            CHECK (status IN ('connecting','connected','syncing','error','disconnected')),
    -- CIPHERTEXT ONLY (OAuth tokens wrapped client-side, like every other secret).
    wrapped_credentials text,
    sync_cursor         text,
    last_sync_at        timestamptz,
    items_found         int NOT NULL DEFAULT 0,
    last_error          text,
    created_by          uuid REFERENCES auth.users(id) ON DELETE SET NULL,
    created_at          timestamptz NOT NULL DEFAULT now(),
    UNIQUE (workspace_id, adapter)
);

-- =============================================================================
-- PIPELINE
-- =============================================================================

-- Recommendation stage. RECOMMENDS ONLY — it never acts. Blind automation is
-- forbidden (D8 / scan-workflow): confidence alone never vaults or deletes.
CREATE OR REPLACE FUNCTION platform.recommend_action(
    p_confidence numeric, p_is_duplicate boolean)
RETURNS text
LANGUAGE sql
IMMUTABLE
AS $$
    SELECT CASE
        WHEN p_is_duplicate            THEN 'ignore'
        WHEN p_confidence IS NULL      THEN 'review'
        WHEN p_confidence >= 0.90      THEN 'protect'
        ELSE 'review'
    END;
$$;

-- Guard: an adapter must exist, be enabled, and NOT be EARLY_ACCESS.
CREATE OR REPLACE FUNCTION platform.assert_adapter_usable(p_adapter text)
RETURNS void
LANGUAGE plpgsql
STABLE
SECURITY DEFINER SET search_path = platform, public, pg_catalog
AS $$
DECLARE
    a platform.source_adapters%rowtype;
BEGIN
    SELECT * INTO a FROM platform.source_adapters WHERE adapter = p_adapter;
    IF NOT FOUND THEN
        RAISE EXCEPTION 'Unknown source adapter "%"', p_adapter USING ERRCODE = 'check_violation';
    END IF;
    IF NOT a.enabled THEN
        RAISE EXCEPTION 'Source adapter "%" is disabled', p_adapter USING ERRCODE = 'check_violation';
    END IF;
    -- D2: EARLY ACCESS is a waitlist card, not shippable software.
    IF a.maturity = 'EARLY_ACCESS' THEN
        RAISE EXCEPTION
            'Source adapter "%" is EARLY_ACCESS (a waitlist card, not shippable software) and cannot ingest',
            p_adapter USING ERRCODE = 'check_violation';
    END IF;
END $$;

-- --- Start a session -----------------------------------------------------------
CREATE OR REPLACE FUNCTION public.start_ingestion_session(p_workspace_id uuid, p_adapter text)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = platform, public, pg_catalog
AS $$
DECLARE
    v_user uuid := auth.uid();
    v_id   uuid;
BEGIN
    IF NOT public.user_has_workspace_membership(p_workspace_id) THEN
        RAISE EXCEPTION 'start_ingestion_session: not a member of workspace %', p_workspace_id
            USING ERRCODE = '42501';
    END IF;
    PERFORM platform.assert_adapter_usable(p_adapter);

    INSERT INTO platform.ingestion_sessions(workspace_id, adapter, started_by)
    VALUES (p_workspace_id, p_adapter, v_user)
    RETURNING id INTO v_id;

    RETURN v_id;
END $$;

-- --- Submit an item: normalize -> DEDUP -> recommend ---------------------------
CREATE OR REPLACE FUNCTION public.submit_ingestion_item(
    p_session_id      uuid,
    p_subject_ref     text,
    p_content_hash    text,
    p_storage_path    text,
    p_wrapped_doc_key text,
    p_classification  text     DEFAULT NULL,
    p_confidence      numeric  DEFAULT NULL,
    p_data_class      smallint DEFAULT 1,
    p_external_ref    text     DEFAULT NULL,
    p_size_bytes      bigint   DEFAULT NULL)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = platform, public, pg_catalog
AS $$
DECLARE
    v_user    uuid := auth.uid();
    s         platform.ingestion_sessions%rowtype;
    v_dupe    uuid;
    v_item    uuid;
    v_state   text;
    v_rec     text;
BEGIN
    SELECT * INTO s FROM platform.ingestion_sessions WHERE id = p_session_id;
    IF NOT FOUND THEN
        RAISE EXCEPTION 'submit_ingestion_item: unknown session' USING ERRCODE = 'no_data_found';
    END IF;
    IF NOT public.user_has_workspace_membership(s.workspace_id) THEN
        RAISE EXCEPTION 'submit_ingestion_item: not a member' USING ERRCODE = '42501';
    END IF;

    -- DEDUP STAGE (cross-source): has this exact content already been vaulted in
    -- this workspace -- from ANY adapter?
    SELECT document_id INTO v_dupe
      FROM platform.dedup_index
     WHERE workspace_id = s.workspace_id AND content_hash = p_content_hash;

    v_state := CASE WHEN v_dupe IS NOT NULL THEN 'duplicate' ELSE 'recommended' END;
    v_rec   := platform.recommend_action(p_confidence, v_dupe IS NOT NULL);

    INSERT INTO platform.ingestion_items(
        session_id, workspace_id, adapter, external_ref, subject_ref, content_hash,
        storage_path, wrapped_doc_key, size_bytes, classification, confidence,
        data_class, state, recommendation, duplicate_of)
    VALUES (
        p_session_id, s.workspace_id, s.adapter, p_external_ref, p_subject_ref, p_content_hash,
        p_storage_path, p_wrapped_doc_key, p_size_bytes, p_classification, p_confidence,
        p_data_class, v_state, v_rec, v_dupe)
    RETURNING id INTO v_item;

    PERFORM platform.emit_event(
        'discovery.item_found',
        jsonb_build_object('item_id', v_item, 'adapter', s.adapter,
                           'classification', p_classification, 'confidence', p_confidence),
        s.workspace_id, NULL, v_user, 'user', 'ingestion_item', v_item::text,
        NULL, 'ingest:' || v_item::text, NULL, NULL, NULL, now());

    IF v_dupe IS NOT NULL THEN
        PERFORM platform.emit_event(
            'ingestion.duplicate_detected',
            jsonb_build_object('item_id', v_item, 'duplicate_of', v_dupe, 'adapter', s.adapter),
            s.workspace_id, NULL, v_user, 'user', 'ingestion_item', v_item::text,
            NULL, 'dupe:' || v_item::text, NULL, NULL, NULL, now());
    END IF;

    RETURN jsonb_build_object(
        'item_id', v_item, 'state', v_state, 'recommendation', v_rec, 'duplicate_of', v_dupe);
END $$;

-- --- THE APPROVAL GATE ---------------------------------------------------------
-- Vaulting is NEVER automatic. The pipeline recommends; a human decides. On
-- 'protect' this hands off to A6 vault_document, which is itself purpose-gated
-- (INV-4) and requires an S0.5 subject key.
CREATE OR REPLACE FUNCTION public.decide_ingestion_item(p_item_id uuid, p_decision text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = platform, public, pg_catalog
AS $$
DECLARE
    v_user uuid := auth.uid();
    i      platform.ingestion_items%rowtype;
    v_doc  uuid;
BEGIN
    SELECT * INTO i FROM platform.ingestion_items WHERE id = p_item_id;
    IF NOT FOUND THEN
        RAISE EXCEPTION 'decide_ingestion_item: unknown item' USING ERRCODE = 'no_data_found';
    END IF;
    IF NOT public.user_has_workspace_membership(i.workspace_id) THEN
        RAISE EXCEPTION 'decide_ingestion_item: not a member' USING ERRCODE = '42501';
    END IF;
    IF i.state NOT IN ('recommended','duplicate') THEN
        RAISE EXCEPTION 'decide_ingestion_item: item is % (already decided)', i.state
            USING ERRCODE = 'check_violation';
    END IF;
    IF p_decision NOT IN ('protect','ignore','discard') THEN
        RAISE EXCEPTION 'decide_ingestion_item: decision must be protect|ignore|discard'
            USING ERRCODE = 'check_violation';
    END IF;

    IF p_decision = 'protect' THEN
        -- Hand off to the Document Lifecycle (A6). This is purpose-gated (INV-4)
        -- and requires an S0.5 subject key -- it raises if either is missing.
        v_doc := public.vault_document(
            i.workspace_id, i.subject_ref, i.wrapped_doc_key, i.content_hash,
            i.storage_path, i.classification, i.confidence, i.data_class, i.size_bytes);

        UPDATE platform.ingestion_items
           SET state = 'approved', document_id = v_doc, decided_by = v_user, decided_at = now()
         WHERE id = p_item_id;

        -- Record it for cross-source dedup, so the same content arriving from a
        -- DIFFERENT adapter later collapses to this document.
        INSERT INTO platform.dedup_index(workspace_id, content_hash, document_id, first_adapter)
        VALUES (i.workspace_id, i.content_hash, v_doc, i.adapter)
        ON CONFLICT (workspace_id, content_hash) DO NOTHING;

        PERFORM platform.emit_event(
            'document.ingested',
            jsonb_build_object('item_id', p_item_id, 'document_id', v_doc, 'adapter', i.adapter),
            i.workspace_id, NULL, v_user, 'user', 'document', v_doc::text,
            NULL, 'ingested:' || p_item_id::text, NULL, NULL, NULL, now());

        RETURN jsonb_build_object('item_id', p_item_id, 'state', 'approved', 'document_id', v_doc);
    END IF;

    UPDATE platform.ingestion_items
       SET state = CASE WHEN p_decision = 'ignore' THEN 'ignored' ELSE 'rejected' END,
           decided_by = v_user, decided_at = now()
     WHERE id = p_item_id;

    PERFORM platform.emit_event(
        'document.discarded',
        jsonb_build_object('item_id', p_item_id, 'decision', p_decision, 'adapter', i.adapter),
        i.workspace_id, NULL, v_user, 'user', 'ingestion_item', p_item_id::text,
        NULL, 'discard:' || p_item_id::text, NULL, NULL, NULL, now());

    RETURN jsonb_build_object(
        'item_id', p_item_id,
        'state', CASE WHEN p_decision = 'ignore' THEN 'ignored' ELSE 'rejected' END);
END $$;

-- --- Connectors ----------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.register_connector(
    p_workspace_id uuid, p_adapter text, p_wrapped_credentials text DEFAULT NULL)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = platform, public, pg_catalog
AS $$
DECLARE
    v_user uuid := auth.uid();
    v_id   uuid;
BEGIN
    IF NOT public.user_has_workspace_membership(p_workspace_id) THEN
        RAISE EXCEPTION 'register_connector: not a member' USING ERRCODE = '42501';
    END IF;
    PERFORM platform.assert_adapter_usable(p_adapter);

    INSERT INTO platform.connectors(workspace_id, adapter, wrapped_credentials, created_by)
    VALUES (p_workspace_id, p_adapter, p_wrapped_credentials, v_user)
    ON CONFLICT (workspace_id, adapter) DO UPDATE
        SET wrapped_credentials = EXCLUDED.wrapped_credentials,
            status = 'connected', last_error = NULL
    RETURNING id INTO v_id;

    RETURN v_id;
END $$;

CREATE OR REPLACE FUNCTION public.record_connector_sync(
    p_connector_id uuid, p_items_found int, p_cursor text DEFAULT NULL)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = platform, public, pg_catalog
AS $$
DECLARE
    v_user uuid := auth.uid();
    c      platform.connectors%rowtype;
BEGIN
    SELECT * INTO c FROM platform.connectors WHERE id = p_connector_id;
    IF NOT FOUND THEN
        RAISE EXCEPTION 'record_connector_sync: unknown connector' USING ERRCODE = 'no_data_found';
    END IF;
    IF NOT public.user_has_workspace_membership(c.workspace_id) THEN
        RAISE EXCEPTION 'record_connector_sync: not a member' USING ERRCODE = '42501';
    END IF;

    UPDATE platform.connectors
       SET items_found = items_found + p_items_found,
           sync_cursor = COALESCE(p_cursor, sync_cursor),
           last_sync_at = now(), status = 'connected', last_error = NULL
     WHERE id = p_connector_id;

    PERFORM platform.emit_event(
        'connector.synced',
        jsonb_build_object('connector_id', p_connector_id, 'adapter', c.adapter,
                           'items_found', p_items_found, 'cursor', p_cursor),
        c.workspace_id, NULL, v_user, 'user', 'connector', p_connector_id::text,
        NULL, NULL, NULL, NULL, NULL, now());
END $$;

-- =============================================================================
-- Security: RLS + grants (+ the S0.5 hardening rule for new platform.* functions)
-- =============================================================================
ALTER TABLE platform.source_adapters     ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform.ingestion_sessions  ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform.ingestion_items     ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform.dedup_index         ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform.connectors          ENABLE ROW LEVEL SECURITY;

CREATE POLICY source_adapters_read ON platform.source_adapters
    FOR SELECT TO authenticated USING (true);
CREATE POLICY ingestion_sessions_member_read ON platform.ingestion_sessions
    FOR SELECT TO authenticated USING (public.user_has_workspace_membership(workspace_id));
CREATE POLICY ingestion_items_member_read ON platform.ingestion_items
    FOR SELECT TO authenticated USING (public.user_has_workspace_membership(workspace_id));
CREATE POLICY dedup_index_member_read ON platform.dedup_index
    FOR SELECT TO authenticated USING (public.user_has_workspace_membership(workspace_id));
CREATE POLICY connectors_member_read ON platform.connectors
    FOR SELECT TO authenticated USING (public.user_has_workspace_membership(workspace_id));

DO $$
DECLARE t text;
BEGIN
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'service_role') THEN
        FOREACH t IN ARRAY ARRAY['source_adapters','ingestion_sessions','ingestion_items',
                                 'dedup_index','connectors'] LOOP
            EXECUTE format('GRANT SELECT, INSERT, UPDATE, DELETE ON platform.%I TO service_role', t);
            EXECUTE format('CREATE POLICY %I ON platform.%I FOR ALL TO service_role USING (true) WITH CHECK (true)',
                           t || '_service_all', t);
            EXECUTE format('GRANT SELECT ON platform.%I TO authenticated', t);
        END LOOP;
    END IF;
END $$;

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
        'public.start_ingestion_session(uuid,text)',
        'public.submit_ingestion_item(uuid,text,text,text,text,text,numeric,smallint,text,bigint)',
        'public.decide_ingestion_item(uuid,text)',
        'public.register_connector(uuid,text,text)',
        'public.record_connector_sync(uuid,int,text)'
    ] LOOP
        EXECUTE format('REVOKE ALL ON FUNCTION %s FROM PUBLIC, anon', f);
        IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'service_role') THEN
            EXECUTE format('GRANT EXECUTE ON FUNCTION %s TO authenticated, service_role', f);
        END IF;
    END LOOP;
END $$;
