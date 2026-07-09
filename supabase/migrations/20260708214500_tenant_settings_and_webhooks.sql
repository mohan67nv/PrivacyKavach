-- Migration: Tenant Settings & Native Webhook Queue (PK-BLG-011 & 012)

CREATE TABLE tenant_settings (
    tenant_id uuid PRIMARY KEY REFERENCES tenants(id) ON DELETE CASCADE,
    display_name text,
    logo_url text,
    contact_email text,
    webhook_url text,
    webhook_secret text,
    updated_at timestamptz DEFAULT now()
);

-- RLS
ALTER TABLE tenant_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can view tenant branding"
ON tenant_settings FOR SELECT USING (true);

CREATE POLICY "Tenants can update their own settings"
ON tenant_settings FOR UPDATE USING (
    tenant_id IN (SELECT tenant_id FROM profiles WHERE id = auth.uid())
);

CREATE POLICY "Tenants can insert their own settings"
ON tenant_settings FOR INSERT WITH CHECK (
    tenant_id IN (SELECT tenant_id FROM profiles WHERE id = auth.uid())
);

-- Native Webhook Queue using SKIP LOCKED
CREATE TABLE webhook_delivery_queue (
    id bigserial PRIMARY KEY,
    tenant_id uuid REFERENCES tenants(id) ON DELETE CASCADE,
    event_type text NOT NULL,
    payload jsonb NOT NULL,
    status text DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'completed', 'failed')),
    retry_count int DEFAULT 0,
    next_retry_at timestamptz DEFAULT now(),
    created_at timestamptz DEFAULT now(),
    processed_at timestamptz,
    error_log text
);

CREATE INDEX idx_webhook_queue_processing ON webhook_delivery_queue (status, next_retry_at) WHERE status IN ('pending', 'processing');

-- Triggers to enqueue webhook events when Rights Requests change status
CREATE OR REPLACE FUNCTION enqueue_rights_webhook()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.status != OLD.status THEN
        INSERT INTO webhook_delivery_queue (tenant_id, event_type, payload)
        VALUES (
            NEW.tenant_id,
            'rights_request.' || NEW.status,
            jsonb_build_object(
                'request_id', NEW.id,
                'status', NEW.status,
                'right_type', NEW.right_type,
                'due_at', NEW.due_at
            )
        );
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER rights_webhook_trigger
AFTER UPDATE ON rights_requests
FOR EACH ROW EXECUTE FUNCTION enqueue_rights_webhook();

-- Triggers to enqueue webhook events when Grievance Tickets change status
CREATE OR REPLACE FUNCTION enqueue_grievance_webhook()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.status != OLD.status THEN
        INSERT INTO webhook_delivery_queue (tenant_id, event_type, payload)
        VALUES (
            NEW.tenant_id,
            'grievance_ticket.' || lower(NEW.status::text),
            jsonb_build_object(
                'ticket_id', NEW.id,
                'status', NEW.status,
                'subject', NEW.subject,
                'due_at', NEW.due_at
            )
        );
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER grievance_webhook_trigger
AFTER UPDATE ON grievance_tickets
FOR EACH ROW EXECUTE FUNCTION enqueue_grievance_webhook();

-- Function to claim a batch of webhook jobs using SKIP LOCKED
CREATE OR REPLACE FUNCTION claim_webhook_jobs(batch_size int)
RETURNS TABLE (
    id bigint,
    tenant_id uuid,
    event_type text,
    payload jsonb,
    retry_count int
) AS $$
BEGIN
    RETURN QUERY
    WITH claimed AS (
        SELECT q.id
        FROM webhook_delivery_queue q
        WHERE q.status IN ('pending', 'processing')
          AND q.next_retry_at <= now()
        ORDER BY q.next_retry_at ASC, q.id ASC
        FOR UPDATE SKIP LOCKED
        LIMIT batch_size
    )
    UPDATE webhook_delivery_queue w
    SET status = 'processing'
    FROM claimed c
    WHERE w.id = c.id
    RETURNING w.id, w.tenant_id, w.event_type, w.payload, w.retry_count;
END;
$$ LANGUAGE plpgsql;
