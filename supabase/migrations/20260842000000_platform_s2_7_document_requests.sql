-- =============================================================================
-- S2.7 — Document Requests + Minimal Reports
-- Sprint: S2.7  |  Bounded context: B5 (request workflow) + C2 (reports)
--
-- CA creates purpose/due-date request → client receives → client fulfills.
-- Minimal permission-scoped Privacy/Client report generation via C2 internal-BETA.
-- =============================================================================

-- =============================================================================
-- TABLE 1: document_requests — the main request from CA to client
-- =============================================================================
CREATE TABLE IF NOT EXISTS platform.document_requests (
    id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id    uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
    type            text NOT NULL CHECK (type IN ('document_collection','document_update','information_request','verification_request')),
    status          text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','sent','received','in_progress','fulfilled','expired','cancelled')),
    requester_id    uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    recipient_id    uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    title           text NOT NULL,
    purpose         text NOT NULL,
    due_date        timestamptz NOT NULL,
    priority        text NOT NULL DEFAULT 'normal' CHECK (priority IN ('normal','high','urgent')),
    description     text DEFAULT '',
    item_count      int NOT NULL DEFAULT 0,
    fulfilled_count int NOT NULL DEFAULT 0,
    sent_at         timestamptz,
    fulfilled_at    timestamptz,
    cancelled_at    timestamptz,
    created_at      timestamptz NOT NULL DEFAULT now(),
    updated_at      timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE platform.document_requests ENABLE ROW LEVEL SECURITY;

CREATE INDEX IF NOT EXISTS idx_document_requests_workspace
    ON platform.document_requests(workspace_id);
CREATE INDEX IF NOT EXISTS idx_document_requests_recipient
    ON platform.document_requests(recipient_id, status);
CREATE INDEX IF NOT EXISTS idx_document_requests_due_date
    ON platform.document_requests(due_date)
    WHERE status IN ('sent','received','in_progress');

-- =============================================================================
-- TABLE 2: request_items — individual document types requested
-- =============================================================================
CREATE TABLE IF NOT EXISTS platform.request_items (
    id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    request_id      uuid NOT NULL REFERENCES platform.document_requests(id) ON DELETE CASCADE,
    document_type   text NOT NULL,
    description     text NOT NULL DEFAULT '',
    required        boolean NOT NULL DEFAULT true,
    status          text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','submitted','accepted','rejected')),
    document_id     uuid,
    submitted_at    timestamptz,
    reviewed_at     timestamptz,
    review_note     text,
    created_at      timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE platform.request_items ENABLE ROW LEVEL SECURITY;

CREATE INDEX IF NOT EXISTS idx_request_items_request
    ON platform.request_items(request_id);

-- =============================================================================
-- TABLE 3: request_responses — communication within a request
-- =============================================================================
CREATE TABLE IF NOT EXISTS platform.request_responses (
    id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    request_id      uuid NOT NULL REFERENCES platform.document_requests(id) ON DELETE CASCADE,
    responder_id    uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    message         text NOT NULL,
    created_at      timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE platform.request_responses ENABLE ROW LEVEL SECURITY;

CREATE INDEX IF NOT EXISTS idx_request_responses_request
    ON platform.request_responses(request_id);

-- =============================================================================
-- TABLE 4: request_notifications — tracks notification delivery for requests
-- =============================================================================
CREATE TABLE IF NOT EXISTS platform.request_notifications (
    id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    request_id      uuid NOT NULL REFERENCES platform.document_requests(id) ON DELETE CASCADE,
    user_id         uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    notification_type text NOT NULL CHECK (notification_type IN ('request_sent','reminder','overdue','fulfilled','cancelled','item_submitted','item_reviewed')),
    delivered       boolean NOT NULL DEFAULT false,
    delivered_at    timestamptz,
    created_at      timestamptz NOT NULL DEFAULT now(),
    UNIQUE(request_id, user_id, notification_type)
);

ALTER TABLE platform.request_notifications ENABLE ROW LEVEL SECURITY;

-- =============================================================================
-- TABLE 5: request_templates — reusable request templates per workspace
-- =============================================================================
CREATE TABLE IF NOT EXISTS platform.request_templates (
    id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id    uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
    name            text NOT NULL,
    type            text NOT NULL CHECK (type IN ('document_collection','document_update','information_request','verification_request')),
    purpose         text NOT NULL DEFAULT '',
    default_items   jsonb NOT NULL DEFAULT '[]'::jsonb,
    created_by      uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    created_at      timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE platform.request_templates ENABLE ROW LEVEL SECURITY;

CREATE INDEX IF NOT EXISTS idx_request_templates_workspace
    ON platform.request_templates(workspace_id);

-- =============================================================================
-- TABLE 6: report_downloads — tracks report download history
-- =============================================================================
CREATE TABLE IF NOT EXISTS platform.report_downloads (
    id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    report_id       uuid NOT NULL REFERENCES platform.reports(id) ON DELETE CASCADE,
    downloaded_by   uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    format          text NOT NULL CHECK (format IN ('json','csv','pdf','xlsx')),
    downloaded_at   timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE platform.report_downloads ENABLE ROW LEVEL SECURITY;

-- =============================================================================
-- SEED: additional report templates (extending C2 internal-BETA from S0.7)
-- =============================================================================
INSERT INTO platform.report_templates(key, title_key, required_permission, maturity, description) VALUES
    ('client_summary', 'report.client_summary.title', 'reports.request', 'BETA',
     'Per-client document/consent/activity summary for CA workspace.'),
    ('document_inventory', 'report.document_inventory.title', 'reports.request', 'BETA',
     'Complete document inventory with classification and retention status.'),
    ('consent_audit', 'report.consent_audit.title', 'reports.request', 'BETA',
     'Consent coverage and compliance audit trail.')
ON CONFLICT (key) DO NOTHING;

-- =============================================================================
-- PREFERENCES — 4 new keys
-- =============================================================================
INSERT INTO public.preference_definitions(key, description, value_type, default_value, category, lockable) VALUES
    ('request_default_priority',     'Default priority for new document requests',      'text',    '"normal"',  'notification', false),
    ('request_reminder_days',        'Days before due date to send reminder',            'number',  '3',         'notification', false),
    ('request_auto_expire',          'Auto-expire requests past due date',               'boolean', 'false',     'privacy',      true),
    ('report_default_format',        'Default format for generated reports',             'text',    '"pdf"',     'advanced',     false)
ON CONFLICT (key) DO NOTHING;

-- =============================================================================
-- EVENTS — 10 new event types
-- =============================================================================
INSERT INTO platform.event_types(type, version, lane, description) VALUES
    ('request.created',              1, 'domain',    'A document request was created'),
    ('request.sent',                 1, 'domain',    'A document request was sent to recipient'),
    ('request.received',             1, 'domain',    'A document request was received by recipient'),
    ('request.fulfilled',            1, 'domain',    'A document request was fully fulfilled'),
    ('request.expired',              1, 'domain',    'A document request expired past due date'),
    ('request.cancelled',            1, 'audit',     'A document request was cancelled'),
    ('request.item_submitted',       1, 'domain',    'A request item was submitted by recipient'),
    ('request.item_reviewed',        1, 'audit',     'A request item was reviewed by requester'),
    ('request.reminder_sent',        1, 'analytics', 'A request reminder was sent'),
    ('report.downloaded',            1, 'analytics', 'A report was downloaded')
ON CONFLICT (type) DO NOTHING;
