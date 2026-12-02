-- =============================================================================
-- S3.3 — Federated Search
-- Server metadata + on-device content search with provenance labels.
-- =============================================================================

-- ─── Search Indexes ──────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS platform.search_indexes (
    id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id uuid NOT NULL,
    type         text NOT NULL CHECK (type IN ('lexical','semantic','device_content')),
    status       text NOT NULL DEFAULT 'building' CHECK (status IN ('building','ready','stale','rebuilding','error')),
    entity_count integer NOT NULL DEFAULT 0,
    last_built   timestamptz,
    maturity     text NOT NULL DEFAULT 'ready' CHECK (maturity IN ('ready','beta','preview')),
    created_at   timestamptz NOT NULL DEFAULT now(),
    updated_at   timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE platform.search_indexes ENABLE ROW LEVEL SECURITY;

-- ─── Search Index Entries ────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS platform.search_entries (
    id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id uuid NOT NULL,
    index_id     uuid NOT NULL REFERENCES platform.search_indexes(id) ON DELETE CASCADE,
    entity_type  text NOT NULL CHECK (entity_type IN ('document','consent','person','organization','event','policy','insight')),
    entity_id    uuid NOT NULL,
    title        text NOT NULL,
    content_tsv  tsvector,
    embedding    jsonb,
    data_class   text NOT NULL CHECK (data_class IN ('class_1','class_2','class_3')),
    location     text NOT NULL CHECK (location IN ('on_device','server_encrypted','server_plaintext')),
    source       text NOT NULL DEFAULT 'platform',
    indexed_at   timestamptz NOT NULL DEFAULT now(),
    UNIQUE (index_id, entity_type, entity_id)
);
ALTER TABLE platform.search_entries ENABLE ROW LEVEL SECURITY;

CREATE INDEX IF NOT EXISTS idx_search_entries_tsv ON platform.search_entries USING GIN (content_tsv);

-- ─── Recent Searches ─────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS platform.recent_searches (
    id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id uuid NOT NULL,
    user_id      uuid NOT NULL,
    query        text NOT NULL,
    mode         text NOT NULL CHECK (mode IN ('metadata','content','semantic','federated')),
    result_count integer NOT NULL DEFAULT 0,
    searched_at  timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE platform.recent_searches ENABLE ROW LEVEL SECURITY;

-- ─── Search Analytics ────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS platform.search_analytics (
    id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id  uuid NOT NULL,
    period        text NOT NULL CHECK (period IN ('daily','weekly','monthly')),
    period_start  date NOT NULL,
    total_queries integer NOT NULL DEFAULT 0,
    avg_latency_ms numeric(10,2) DEFAULT 0,
    zero_result_count integer NOT NULL DEFAULT 0,
    top_queries   jsonb NOT NULL DEFAULT '[]',
    mode_distribution jsonb NOT NULL DEFAULT '{}',
    created_at    timestamptz NOT NULL DEFAULT now(),
    UNIQUE (workspace_id, period, period_start)
);
ALTER TABLE platform.search_analytics ENABLE ROW LEVEL SECURITY;

-- ─── Search Suggestions ──────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS platform.search_suggestions (
    id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id uuid NOT NULL,
    text         text NOT NULL,
    entity_type  text NOT NULL CHECK (entity_type IN ('document','consent','person','organization','event','policy','insight')),
    score        numeric(5,3) NOT NULL DEFAULT 0,
    updated_at   timestamptz NOT NULL DEFAULT now(),
    UNIQUE (workspace_id, text, entity_type)
);
ALTER TABLE platform.search_suggestions ENABLE ROW LEVEL SECURITY;

-- ─── Preference keys ─────────────────────────────────────────────────────────
INSERT INTO public.preference_definitions (key, value_type, default_value, description, category) VALUES
    ('search_default_mode',       'text',    'federated', 'Default search mode',                  'advanced'),
    ('search_history_enabled',    'boolean', 'true',      'Store recent search history',          'privacy'),
    ('search_semantic_enabled',   'boolean', 'true',      'Enable semantic/embedding search',     'advanced'),
    ('search_device_index_enabled','boolean','true',      'Enable on-device content indexing',    'privacy')
ON CONFLICT (key) DO NOTHING;

-- ─── Events ──────────────────────────────────────────────────────────────────
INSERT INTO platform.event_types (type, lane, description) VALUES
    ('search.query_performed',    'analytics', 'User performed a search query'),
    ('search.result_clicked',     'analytics', 'User clicked a search result'),
    ('search.zero_results',       'analytics', 'Search returned zero results'),
    ('search.index_built',        'domain',    'A search index was built or rebuilt'),
    ('search.index_stale',        'domain',    'A search index became stale'),
    ('search.suggestion_used',    'analytics', 'User selected a search suggestion'),
    ('search.federated_merge',    'domain',    'Server and device results were federated'),
    ('search.device_indexed',     'domain',    'On-device content was indexed'),
    ('search.permission_filtered','audit',     'Results were filtered by permission'),
    ('search.semantic_fallback',  'domain',    'Semantic search fell back to lexical')
ON CONFLICT (type) DO NOTHING;
