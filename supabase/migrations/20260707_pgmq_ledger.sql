-- Sprint 11: Enterprise Scalability - Asynchronous Audit Ledger via pgmq
-- Enable the pgmq extension
CREATE EXTENSION IF NOT EXISTS pgmq CASCADE;

-- Create the queue for audit logs
SELECT pgmq.create('audit_ledger_queue');

-- Create a staging table if necessary, but pgmq handles payload storage natively.

-- 1. Redefine the trigger function to insert into pgmq INSTEAD of synchronously hashing.
-- We will replace the previous trigger that did heavy SHA-256 computation.
CREATE OR REPLACE FUNCTION enqueue_audit_log()
RETURNS TRIGGER AS $$
BEGIN
  -- Push the payload into the queue instantly
  PERFORM pgmq.send(
    'audit_ledger_queue',
    jsonb_build_object(
      'tenant_id', NEW.tenant_id,
      'actor_id', NEW.actor_id,
      'action', NEW.action,
      'resource', NEW.resource,
      'details', NEW.details,
      'ip_address', NEW.ip_address,
      'user_agent', NEW.user_agent,
      'created_at', NEW.created_at
    )
  );
  
  -- Prevent the row from being inserted into the main table synchronously
  -- (The background worker will insert it later with the proper hash)
  RETURN NULL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 2. Create an UNLOGGED staging table to act as the ingest endpoint
CREATE UNLOGGED TABLE audit_ledger_staging (
    tenant_id UUID,
    actor_id UUID,
    action TEXT,
    resource TEXT,
    details JSONB,
    ip_address INET,
    user_agent TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Attach the trigger to the staging table
CREATE TRIGGER audit_ledger_staging_trigger
BEFORE INSERT ON audit_ledger_staging
FOR EACH ROW EXECUTE FUNCTION enqueue_audit_log();

-- 3. Create the Background Worker function that processes the queue
CREATE OR REPLACE FUNCTION process_audit_ledger_queue(batch_size INT DEFAULT 100)
RETURNS VOID AS $$
DECLARE
    msg RECORD;
    prev_hash TEXT;
    new_hash TEXT;
    payload JSONB;
BEGIN
    -- Read messages from queue
    FOR msg IN SELECT * FROM pgmq.read('audit_ledger_queue', 30, batch_size)
    LOOP
        payload := msg.message;

        -- 1. Get previous hash for the tenant (locking the latest row to prevent race conditions)
        SELECT log_hash_sha256 INTO prev_hash
        FROM audit_ledger
        WHERE tenant_id = (payload->>'tenant_id')::UUID
        ORDER BY created_at DESC
        LIMIT 1
        FOR UPDATE;

        IF prev_hash IS NULL THEN
            prev_hash := 'GENESIS';
        END IF;

        -- 2. Compute new hash
        new_hash := encode(digest(prev_hash || (payload->>'action') || (payload->>'created_at'), 'sha256'), 'hex');

        -- 3. Insert into the main audit_ledger table
        INSERT INTO audit_ledger (
            tenant_id, actor_id, action, resource, details, ip_address, user_agent, created_at, previous_log_hash, log_hash_sha256
        ) VALUES (
            (payload->>'tenant_id')::UUID,
            (payload->>'actor_id')::UUID,
            payload->>'action',
            payload->>'resource',
            payload->>'details',
            (payload->>'ip_address')::INET,
            payload->>'user_agent',
            (payload->>'created_at')::TIMESTAMPTZ,
            prev_hash,
            new_hash
        );

        -- 4. Delete message from queue
        PERFORM pgmq.delete('audit_ledger_queue', msg.msg_id);
    END LOOP;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 4. Schedule the worker using pg_cron (runs every minute or faster)
-- Note: Requires pg_cron extension
CREATE EXTENSION IF NOT EXISTS pg_cron;
SELECT cron.schedule('process_audit_queue', '* * * * *', 'SELECT process_audit_ledger_queue(500)');
