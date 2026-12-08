-- =============================================================================
-- Platform Sprint S2.6 — Inbox, Client Messaging + Notifications (B5)
--
-- Unified inbox with 7 tabs. Workspace-scoped messaging with threads,
-- assignment, mentions, labels, search, bulk actions. Multi-channel
-- notification routing with fallback and digest preferences.
--
-- Tables:
--   1. inbox_messages           — workspace-scoped messages
--   2. message_threads          — thread grouping
--   3. message_labels           — custom labels per workspace
--   4. message_label_assignments — label ↔ message many-to-many
--   5. message_mentions         — @mentions in messages
--   6. approval_requests        — approval workflow entries
--   7. notifications            — multi-channel notification entries
--   8. notification_preferences — per-user routing/digest preferences
-- =============================================================================

-- =============================================================================
-- 1. MESSAGE THREADS — thread grouping
-- =============================================================================
CREATE TABLE IF NOT EXISTS platform.message_threads (
    id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id    uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
    subject         text NOT NULL DEFAULT '' CHECK (length(subject) <= 500),
    participant_ids uuid[] NOT NULL DEFAULT '{}',
    last_message_at timestamptz NOT NULL DEFAULT now(),
    message_count   int NOT NULL DEFAULT 0 CHECK (message_count >= 0),
    archived        boolean NOT NULL DEFAULT false,
    created_by      uuid REFERENCES auth.users(id) ON DELETE SET NULL,
    created_at      timestamptz NOT NULL DEFAULT now(),
    updated_at      timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_message_threads_workspace
    ON platform.message_threads(workspace_id, last_message_at DESC);

-- =============================================================================
-- 2. INBOX MESSAGES — workspace-scoped messages
-- =============================================================================
CREATE TABLE IF NOT EXISTS platform.inbox_messages (
    id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id    uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
    thread_id       uuid REFERENCES platform.message_threads(id) ON DELETE SET NULL,
    type            text NOT NULL CHECK (type IN (
                        'direct','request_response','approval_request',
                        'system_alert','ai_recommendation','document_share',
                        'consent_request')),
    status          text NOT NULL DEFAULT 'sent' CHECK (status IN (
                        'draft','sent','delivered','read','archived')),
    sender_id       uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    recipient_id    uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    subject         text CHECK (subject IS NULL OR length(subject) <= 500),
    body            text NOT NULL CHECK (btrim(body) <> ''),
    assigned_to     uuid REFERENCES auth.users(id) ON DELETE SET NULL,
    priority        text NOT NULL DEFAULT 'normal' CHECK (priority IN ('normal','high','urgent')),
    sent_at         timestamptz,
    read_at         timestamptz,
    created_at      timestamptz NOT NULL DEFAULT now(),
    updated_at      timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_inbox_messages_recipient
    ON platform.inbox_messages(recipient_id, workspace_id, status, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_inbox_messages_thread
    ON platform.inbox_messages(thread_id, created_at);

CREATE INDEX IF NOT EXISTS idx_inbox_messages_search
    ON platform.inbox_messages USING gin(to_tsvector('english', coalesce(subject, '') || ' ' || body));

-- =============================================================================
-- 3. MESSAGE LABELS — custom labels per workspace
-- =============================================================================
CREATE TABLE IF NOT EXISTS platform.message_labels (
    id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id    uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
    name            text NOT NULL CHECK (btrim(name) <> '' AND length(name) <= 100),
    color           text NOT NULL DEFAULT 'gray' CHECK (color IN (
                        'red','orange','amber','green','teal','blue','indigo','purple','pink','gray')),
    system_label    boolean NOT NULL DEFAULT false,
    created_by      uuid REFERENCES auth.users(id) ON DELETE SET NULL,
    created_at      timestamptz NOT NULL DEFAULT now(),
    UNIQUE (workspace_id, name)
);

-- Seed default system labels
INSERT INTO platform.message_labels (workspace_id, name, color, system_label)
SELECT w.id, label.name, label.color, true
  FROM public.workspaces w
  CROSS JOIN (VALUES
    ('important',  'red'),
    ('follow_up',  'orange'),
    ('waiting',    'amber'),
    ('delegated',  'blue'),
    ('completed',  'green')
  ) AS label(name, color)
ON CONFLICT DO NOTHING;

-- =============================================================================
-- 4. MESSAGE LABEL ASSIGNMENTS — label ↔ message many-to-many
-- =============================================================================
CREATE TABLE IF NOT EXISTS platform.message_label_assignments (
    id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    message_id      uuid NOT NULL REFERENCES platform.inbox_messages(id) ON DELETE CASCADE,
    label_id        uuid NOT NULL REFERENCES platform.message_labels(id) ON DELETE CASCADE,
    assigned_by     uuid REFERENCES auth.users(id) ON DELETE SET NULL,
    created_at      timestamptz NOT NULL DEFAULT now(),
    UNIQUE (message_id, label_id)
);

-- =============================================================================
-- 5. MESSAGE MENTIONS — @mentions in messages
-- =============================================================================
CREATE TABLE IF NOT EXISTS platform.message_mentions (
    id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    message_id      uuid NOT NULL REFERENCES platform.inbox_messages(id) ON DELETE CASCADE,
    mentioned_user  uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    created_at      timestamptz NOT NULL DEFAULT now(),
    UNIQUE (message_id, mentioned_user)
);

-- =============================================================================
-- 6. APPROVAL REQUESTS — approval workflow entries
-- =============================================================================
CREATE TABLE IF NOT EXISTS platform.approval_requests (
    id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id    uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
    type            text NOT NULL CHECK (type IN (
                        'document_share','consent_request','role_change',
                        'data_export','account_deletion','bulk_operation')),
    requester_id    uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    approver_id     uuid REFERENCES auth.users(id) ON DELETE SET NULL,
    status          text NOT NULL DEFAULT 'pending' CHECK (status IN (
                        'pending','approved','rejected','expired','cancelled')),
    title           text NOT NULL CHECK (btrim(title) <> ''),
    description     text NOT NULL DEFAULT '',
    entity_type     text,
    entity_id       text,
    expires_at      timestamptz,
    decided_at      timestamptz,
    decided_by      uuid REFERENCES auth.users(id) ON DELETE SET NULL,
    created_at      timestamptz NOT NULL DEFAULT now(),
    updated_at      timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_approval_requests_workspace
    ON platform.approval_requests(workspace_id, status, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_approval_requests_approver
    ON platform.approval_requests(approver_id, status);

-- =============================================================================
-- 7. NOTIFICATIONS — multi-channel notification entries
-- =============================================================================
CREATE TABLE IF NOT EXISTS platform.notifications (
    id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id    uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
    user_id         uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    channel         text NOT NULL CHECK (channel IN (
                        'in_app','push','email','sms','whatsapp')),
    priority        text NOT NULL DEFAULT 'normal' CHECK (priority IN (
                        'low','normal','high','critical')),
    title           text NOT NULL CHECK (btrim(title) <> ''),
    body            text NOT NULL DEFAULT '',
    category        text NOT NULL DEFAULT 'system',
    delivered       boolean NOT NULL DEFAULT false,
    delivered_at    timestamptz,
    read            boolean NOT NULL DEFAULT false,
    read_at         timestamptz,
    action_url      text,
    fallback_used   boolean NOT NULL DEFAULT false,
    fallback_channel text CHECK (fallback_channel IS NULL OR fallback_channel IN (
                        'in_app','push','email','sms','whatsapp')),
    created_at      timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_notifications_user
    ON platform.notifications(user_id, workspace_id, read, created_at DESC);

-- =============================================================================
-- 8. NOTIFICATION PREFERENCES — per-user routing/digest preferences
-- =============================================================================
CREATE TABLE IF NOT EXISTS platform.notification_preferences (
    id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id        uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
    user_id             uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    category            text NOT NULL,
    channels            text[] NOT NULL DEFAULT '{in_app}',
    digest_frequency    text NOT NULL DEFAULT 'immediate' CHECK (digest_frequency IN (
                            'immediate','hourly','daily','weekly','off')),
    quiet_hours_enabled boolean NOT NULL DEFAULT false,
    quiet_hours_start   time,
    quiet_hours_end     time,
    created_at          timestamptz NOT NULL DEFAULT now(),
    updated_at          timestamptz NOT NULL DEFAULT now(),
    UNIQUE (workspace_id, user_id, category)
);

-- =============================================================================
-- ROW-LEVEL SECURITY — all 8 tables
-- =============================================================================
ALTER TABLE platform.message_threads           ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform.inbox_messages            ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform.message_labels            ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform.message_label_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform.message_mentions          ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform.approval_requests         ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform.notifications             ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform.notification_preferences  ENABLE ROW LEVEL SECURITY;

-- Service-role full access
CREATE POLICY srv_message_threads           ON platform.message_threads           FOR ALL TO service_role USING (true) WITH CHECK (true);
CREATE POLICY srv_inbox_messages            ON platform.inbox_messages            FOR ALL TO service_role USING (true) WITH CHECK (true);
CREATE POLICY srv_message_labels            ON platform.message_labels            FOR ALL TO service_role USING (true) WITH CHECK (true);
CREATE POLICY srv_message_label_assignments ON platform.message_label_assignments FOR ALL TO service_role USING (true) WITH CHECK (true);
CREATE POLICY srv_message_mentions          ON platform.message_mentions          FOR ALL TO service_role USING (true) WITH CHECK (true);
CREATE POLICY srv_approval_requests         ON platform.approval_requests         FOR ALL TO service_role USING (true) WITH CHECK (true);
CREATE POLICY srv_notifications             ON platform.notifications             FOR ALL TO service_role USING (true) WITH CHECK (true);
CREATE POLICY srv_notification_preferences  ON platform.notification_preferences  FOR ALL TO service_role USING (true) WITH CHECK (true);

-- =============================================================================
-- PREFERENCE DEFINITIONS — 4 keys
-- =============================================================================
INSERT INTO public.preference_definitions(key, description, value_type, default_value, category, lockable) VALUES
    ('inbox_default_tab',           'Default inbox tab on open',                  'text',    '"activity"', 'appearance', false),
    ('notification_channel_default','Default notification channel',               'text',    '"in_app"',   'notification', false),
    ('digest_frequency_default',    'Default digest frequency',                   'text',    '"daily"',    'notification', true),
    ('quiet_hours_enabled',         'Enable notification quiet hours globally',   'boolean', 'false',      'notification', false)
ON CONFLICT (key) DO NOTHING;

-- =============================================================================
-- EVENTS — 12 new event types
-- =============================================================================
INSERT INTO platform.event_types(type, version, lane, description) VALUES
    ('inbox.message_sent',          1, 'domain',    'A message was sent'),
    ('inbox.message_read',          1, 'analytics', 'A message was read'),
    ('inbox.message_assigned',      1, 'domain',    'A message was assigned'),
    ('inbox.thread_created',        1, 'domain',    'A message thread was created'),
    ('inbox.mention_created',       1, 'domain',    'A user was mentioned in a message'),
    ('inbox.bulk_action',           1, 'audit',     'A bulk action was performed on messages'),
    ('inbox.label_applied',         1, 'analytics', 'A label was applied to a message'),
    ('approval.requested',          1, 'domain',    'An approval was requested'),
    ('approval.decided',            1, 'audit',     'An approval was decided'),
    ('notification.sent',           1, 'domain',    'A notification was sent'),
    ('notification.preference_updated', 1, 'audit', 'Notification preferences were updated'),
    ('notification.fallback_used',  1, 'audit',     'Notification fallback channel was used')
ON CONFLICT (type) DO NOTHING;
