-- Migration: Sprint 5 - Rate Limiting and Queues
-- Purpose: Create infrastructure for rate limiting public endpoints and queueing asynchronous notifications

-- 1. Rate Limiting Table
CREATE UNLOGGED TABLE IF NOT EXISTS public.rate_limits (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    ip_address TEXT NOT NULL,
    endpoint TEXT NOT NULL,
    attempt_count INTEGER DEFAULT 1,
    expires_at TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index for fast lookup and cleanup
CREATE INDEX IF NOT EXISTS idx_rate_limits_ip_endpoint ON public.rate_limits (ip_address, endpoint);
CREATE INDEX IF NOT EXISTS idx_rate_limits_expires ON public.rate_limits (expires_at);

-- RLS: Only accessible by service role
ALTER TABLE public.rate_limits ENABLE ROW LEVEL SECURITY;
CREATE POLICY "rate_limits_service_role" ON public.rate_limits FOR ALL USING (auth.role() = 'service_role');

-- RPC to enforce rate limit atomically
CREATE OR REPLACE FUNCTION public.check_rate_limit(
    p_ip_address TEXT,
    p_endpoint TEXT,
    p_max_attempts INTEGER,
    p_window_seconds INTEGER
) RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_expires_at TIMESTAMPTZ;
    v_current_attempts INTEGER;
BEGIN
    -- Delete expired records for this IP/endpoint
    DELETE FROM public.rate_limits 
    WHERE ip_address = p_ip_address AND endpoint = p_endpoint AND expires_at < NOW();

    -- Try to fetch current record
    SELECT expires_at, attempt_count INTO v_expires_at, v_current_attempts
    FROM public.rate_limits
    WHERE ip_address = p_ip_address AND endpoint = p_endpoint
    FOR UPDATE; -- Lock row for atomic increment

    IF NOT FOUND THEN
        -- First attempt
        INSERT INTO public.rate_limits (ip_address, endpoint, attempt_count, expires_at)
        VALUES (p_ip_address, p_endpoint, 1, NOW() + (p_window_seconds || ' seconds')::INTERVAL);
        RETURN TRUE;
    ELSE
        -- Increment attempt
        IF v_current_attempts < p_max_attempts THEN
            UPDATE public.rate_limits 
            SET attempt_count = attempt_count + 1, updated_at = NOW()
            WHERE ip_address = p_ip_address AND endpoint = p_endpoint;
            RETURN TRUE;
        ELSE
            -- Rate limit exceeded
            RETURN FALSE;
        END IF;
    END IF;
END;
$$;


-- 2. Delivery Queues (Consent and Webhooks)
CREATE TABLE IF NOT EXISTS public.delivery_queues (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    queue_name TEXT NOT NULL, -- 'webhook', 'consent_notification'
    tenant_id UUID REFERENCES public.tenants(id) ON DELETE CASCADE,
    payload JSONB NOT NULL,
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'completed', 'failed', 'dead_letter')),
    attempts INTEGER DEFAULT 0,
    next_retry_at TIMESTAMPTZ DEFAULT NOW(),
    last_error TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index for queue consumers
CREATE INDEX IF NOT EXISTS idx_delivery_queues_pending 
ON public.delivery_queues (queue_name, status, next_retry_at)
WHERE status IN ('pending', 'failed');

-- RLS: Only accessible by service role
ALTER TABLE public.delivery_queues ENABLE ROW LEVEL SECURITY;
CREATE POLICY "delivery_queues_service_role" ON public.delivery_queues FOR ALL USING (auth.role() = 'service_role');
