-- =============================================================================
-- Platform Sprint S2.2 — Vault + Document Page Feature Surface
-- Spec: §11.2 S2.2 · ADR-0033.
--
-- The UI surface atop A6 Document Lifecycle (S0.6). A6 owns the state machine,
-- keys, and erasure. This migration adds folders, tags, categories, smart
-- collections, relationships, metadata, access indicators, and the action log.
-- =============================================================================

-- --- Event catalog extension (lockstep with packages/platform/events/catalog.ts)
INSERT INTO platform.event_types(type, version, lane, description) VALUES
    ('vault.folder_created',         1, 'domain',    'A vault folder was created'),
    ('vault.folder_moved',           1, 'domain',    'A vault folder was moved to a new parent'),
    ('vault.folder_deleted',         1, 'domain',    'A vault folder was deleted'),
    ('vault.tag_created',            1, 'domain',    'A vault tag was created'),
    ('vault.tag_assigned',           1, 'domain',    'A tag was assigned to a document'),
    ('vault.tag_removed',            1, 'domain',    'A tag was removed from a document'),
    ('vault.document_moved',         1, 'domain',    'A document was moved to a folder'),
    ('vault.document_categorized',   1, 'domain',    'A document was categorized'),
    ('vault.collection_created',     1, 'domain',    'A smart collection was created'),
    ('vault.relationship_created',   1, 'domain',    'A document relationship was created'),
    ('vault.document_viewed',        1, 'analytics', 'A document was viewed'),
    ('vault.document_downloaded',    1, 'audit',     'A document was downloaded')
ON CONFLICT (type) DO NOTHING;

-- =============================================================================
-- FOLDERS — hierarchical, max depth 5, workspace-scoped
-- =============================================================================
CREATE TABLE IF NOT EXISTS platform.document_folders (
    id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id   uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
    parent_id      uuid REFERENCES platform.document_folders(id) ON DELETE CASCADE,
    name           text NOT NULL CHECK (btrim(name) <> '' AND length(name) <= 255),
    depth          smallint NOT NULL DEFAULT 0 CHECK (depth >= 0 AND depth <= 5),
    sort_order     int NOT NULL DEFAULT 0,
    created_by     uuid REFERENCES auth.users(id) ON DELETE SET NULL,
    created_at     timestamptz NOT NULL DEFAULT now(),
    updated_at     timestamptz NOT NULL DEFAULT now(),
    UNIQUE (workspace_id, parent_id, name)
);

CREATE INDEX IF NOT EXISTS idx_document_folders_workspace
    ON platform.document_folders(workspace_id);
CREATE INDEX IF NOT EXISTS idx_document_folders_parent
    ON platform.document_folders(parent_id);

-- Depth enforcement trigger: parent's depth + 1, max 5
CREATE OR REPLACE FUNCTION platform.enforce_folder_depth()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = platform, public, pg_catalog
AS $$
DECLARE
    v_parent_depth smallint;
BEGIN
    IF NEW.parent_id IS NULL THEN
        NEW.depth := 0;
    ELSE
        SELECT depth INTO v_parent_depth
          FROM platform.document_folders WHERE id = NEW.parent_id;
        IF NOT FOUND THEN
            RAISE EXCEPTION 'parent folder does not exist' USING ERRCODE = 'foreign_key_violation';
        END IF;
        NEW.depth := v_parent_depth + 1;
        IF NEW.depth > 5 THEN
            RAISE EXCEPTION 'folder depth exceeds limit of 5' USING ERRCODE = 'check_violation';
        END IF;
    END IF;
    RETURN NEW;
END $$;

DROP TRIGGER IF EXISTS trg_enforce_folder_depth ON platform.document_folders;
CREATE TRIGGER trg_enforce_folder_depth
    BEFORE INSERT OR UPDATE OF parent_id ON platform.document_folders
    FOR EACH ROW EXECUTE FUNCTION platform.enforce_folder_depth();

-- =============================================================================
-- TAGS — workspace-scoped, colored labels
-- =============================================================================
CREATE TABLE IF NOT EXISTS platform.document_tags (
    id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
    label        text NOT NULL CHECK (btrim(label) <> '' AND length(label) <= 100),
    color        text NOT NULL DEFAULT 'gray' CHECK (color IN (
                     'red','orange','amber','green','teal','blue',
                     'indigo','purple','pink','gray')),
    created_by   uuid REFERENCES auth.users(id) ON DELETE SET NULL,
    created_at   timestamptz NOT NULL DEFAULT now(),
    UNIQUE (workspace_id, label)
);

-- Many-to-many: document <-> tag
CREATE TABLE IF NOT EXISTS platform.document_tag_assignments (
    id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    document_id uuid NOT NULL REFERENCES platform.documents(id) ON DELETE CASCADE,
    tag_id      uuid NOT NULL REFERENCES platform.document_tags(id) ON DELETE CASCADE,
    assigned_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
    assigned_at timestamptz NOT NULL DEFAULT now(),
    UNIQUE (document_id, tag_id)
);

-- =============================================================================
-- CATEGORIES — workspace-scoped, seeded from scanner's DocumentType
-- =============================================================================
CREATE TABLE IF NOT EXISTS platform.document_categories (
    id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
    slug         text NOT NULL CHECK (btrim(slug) <> ''),
    display_name text NOT NULL CHECK (btrim(display_name) <> ''),
    icon         text,
    sort_order   int NOT NULL DEFAULT 0,
    created_at   timestamptz NOT NULL DEFAULT now(),
    UNIQUE (workspace_id, slug)
);

-- Link documents to their category (one category per document)
-- Uses the existing documents table: add category_id column
ALTER TABLE platform.documents
    ADD COLUMN IF NOT EXISTS folder_id    uuid REFERENCES platform.document_folders(id) ON DELETE SET NULL,
    ADD COLUMN IF NOT EXISTS category_id  uuid REFERENCES platform.document_categories(id) ON DELETE SET NULL,
    ADD COLUMN IF NOT EXISTS source       text CHECK (source IS NULL OR source IN (
        'scanner_camera','scanner_gallery','scanner_file','scanner_pdf',
        'connector_import','manual_upload','migration'));

CREATE INDEX IF NOT EXISTS idx_documents_folder
    ON platform.documents(folder_id) WHERE folder_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_documents_category
    ON platform.documents(category_id) WHERE category_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_documents_source
    ON platform.documents(source) WHERE source IS NOT NULL;

-- =============================================================================
-- SMART COLLECTIONS — saved queries per user
-- =============================================================================
CREATE TABLE IF NOT EXISTS platform.smart_collections (
    id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
    name         text NOT NULL CHECK (btrim(name) <> '' AND length(name) <= 255),
    filters      jsonb NOT NULL DEFAULT '[]'::jsonb,
    match_all    boolean NOT NULL DEFAULT true,
    created_by   uuid REFERENCES auth.users(id) ON DELETE SET NULL,
    created_at   timestamptz NOT NULL DEFAULT now(),
    updated_at   timestamptz NOT NULL DEFAULT now(),
    UNIQUE (workspace_id, name, created_by)
);

-- =============================================================================
-- DOCUMENT RELATIONSHIPS — links between documents
-- =============================================================================
CREATE TABLE IF NOT EXISTS platform.document_relationships (
    id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id        uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
    source_document_id  uuid NOT NULL REFERENCES platform.documents(id) ON DELETE CASCADE,
    target_document_id  uuid NOT NULL REFERENCES platform.documents(id) ON DELETE CASCADE,
    relationship_type   text NOT NULL CHECK (relationship_type IN (
                            'duplicate','parent_child','related','supersedes','references')),
    confidence          numeric(4,3) CHECK (confidence IS NULL OR (confidence >= 0 AND confidence <= 1)),
    created_by          uuid REFERENCES auth.users(id) ON DELETE SET NULL,
    created_at          timestamptz NOT NULL DEFAULT now(),
    UNIQUE (source_document_id, target_document_id, relationship_type),
    CHECK (source_document_id <> target_document_id)
);

CREATE INDEX IF NOT EXISTS idx_doc_relationships_source
    ON platform.document_relationships(source_document_id);
CREATE INDEX IF NOT EXISTS idx_doc_relationships_target
    ON platform.document_relationships(target_document_id);
CREATE INDEX IF NOT EXISTS idx_doc_relationships_type
    ON platform.document_relationships(relationship_type);

-- =============================================================================
-- DOCUMENT METADATA — extended surface metadata per document
-- =============================================================================
CREATE TABLE IF NOT EXISTS platform.document_metadata (
    document_id        uuid PRIMARY KEY REFERENCES platform.documents(id) ON DELETE CASCADE,
    source             text CHECK (source IS NULL OR source IN (
        'scanner_camera','scanner_gallery','scanner_file','scanner_pdf',
        'connector_import','manual_upload','migration')),
    original_filename  text,
    mime_type          text,
    ocr_text           text,
    ocr_language       text,
    pii_fields         text[] DEFAULT '{}',
    scanner_session_id uuid,
    connector_id       uuid,
    page_count         int CHECK (page_count IS NULL OR page_count > 0),
    thumbnail_path     text,
    created_at         timestamptz NOT NULL DEFAULT now(),
    updated_at         timestamptz NOT NULL DEFAULT now()
);

-- =============================================================================
-- DOCUMENT ACTION LOG — audit trail of user interactions
-- =============================================================================
CREATE TABLE IF NOT EXISTS platform.document_action_log (
    id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    document_id uuid NOT NULL REFERENCES platform.documents(id) ON DELETE CASCADE,
    workspace_id uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
    action      text NOT NULL CHECK (action IN (
                    'viewed','downloaded','previewed',
                    'tagged','untagged',
                    'moved','categorized',
                    'shared','unshared',
                    'hold_applied','hold_released',
                    'version_added',
                    'deletion_requested','deleted','erased',
                    'relationship_created','relationship_removed',
                    'metadata_updated')),
    details     jsonb DEFAULT '{}',
    actor_id    uuid REFERENCES auth.users(id) ON DELETE SET NULL,
    created_at  timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_action_log_document
    ON platform.document_action_log(document_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_action_log_workspace
    ON platform.document_action_log(workspace_id, created_at DESC);

-- =============================================================================
-- VAULT VIEW PREFERENCES (per user via preference_definitions)
-- =============================================================================
INSERT INTO public.preference_definitions(key, description, value_type, default_value, category, lockable) VALUES
    ('vault_view_mode',    'Default vault view mode (list/grid/detail)', 'text', '"list"', 'appearance', false),
    ('vault_sort_field',   'Default vault sort field',                   'text', '"updated_at"', 'appearance', false),
    ('vault_sort_order',   'Default vault sort order',                   'text', '"desc"', 'appearance', false),
    ('vault_auto_categorize', 'Auto-categorize documents from scanner', 'boolean', 'true', 'privacy', true)
ON CONFLICT (key) DO NOTHING;

-- =============================================================================
-- RLS
-- =============================================================================
ALTER TABLE platform.document_folders       ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform.document_tags          ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform.document_tag_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform.document_categories    ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform.smart_collections      ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform.document_relationships ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform.document_metadata      ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform.document_action_log    ENABLE ROW LEVEL SECURITY;

-- Workspace-member read policies
CREATE POLICY folders_member_read ON platform.document_folders
    FOR SELECT TO authenticated USING (public.user_has_workspace_membership(workspace_id));
CREATE POLICY tags_member_read ON platform.document_tags
    FOR SELECT TO authenticated USING (public.user_has_workspace_membership(workspace_id));
CREATE POLICY tag_assignments_member_read ON platform.document_tag_assignments
    FOR SELECT TO authenticated USING (EXISTS (
        SELECT 1 FROM platform.documents d WHERE d.id = document_id
          AND public.user_has_workspace_membership(d.workspace_id)));
CREATE POLICY categories_member_read ON platform.document_categories
    FOR SELECT TO authenticated USING (public.user_has_workspace_membership(workspace_id));
CREATE POLICY collections_own_read ON platform.smart_collections
    FOR SELECT TO authenticated USING (created_by = auth.uid());
CREATE POLICY relationships_member_read ON platform.document_relationships
    FOR SELECT TO authenticated USING (public.user_has_workspace_membership(workspace_id));
CREATE POLICY metadata_member_read ON platform.document_metadata
    FOR SELECT TO authenticated USING (EXISTS (
        SELECT 1 FROM platform.documents d WHERE d.id = document_id
          AND public.user_has_workspace_membership(d.workspace_id)));
CREATE POLICY action_log_member_read ON platform.document_action_log
    FOR SELECT TO authenticated USING (public.user_has_workspace_membership(workspace_id));

-- Service-role full access
DO $$
DECLARE t text;
BEGIN
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'service_role') THEN
        FOREACH t IN ARRAY ARRAY[
            'document_folders','document_tags','document_tag_assignments',
            'document_categories','smart_collections','document_relationships',
            'document_metadata','document_action_log'
        ] LOOP
            EXECUTE format('GRANT SELECT, INSERT, UPDATE, DELETE ON platform.%I TO service_role', t);
            EXECUTE format('CREATE POLICY %I ON platform.%I FOR ALL TO service_role USING (true) WITH CHECK (true)',
                           t || '_service_all', t);
            EXECUTE format('GRANT SELECT ON platform.%I TO authenticated', t);
        END LOOP;
    END IF;
END $$;

-- Revoke default PUBLIC EXECUTE on new platform.* functions (S0.5 hardening)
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
