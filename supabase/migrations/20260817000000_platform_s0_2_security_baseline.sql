-- Migration: S0.2 production security baseline
-- Rollback: restore the prior rate_limits non-unique index/function grants and the legacy scanner_leads policies only after security review.

-- -----------------------------------------------------------------------------
-- Rate-limit buckets: one atomic row per IP/endpoint, fixed search_path, narrow RPC.
-- -----------------------------------------------------------------------------
DELETE FROM public.rate_limits a
USING public.rate_limits b
WHERE a.ip_address = b.ip_address
  AND a.endpoint = b.endpoint
  AND (a.updated_at, a.id) < (b.updated_at, b.id);

DROP INDEX IF EXISTS public.idx_rate_limits_ip_endpoint;
CREATE UNIQUE INDEX IF NOT EXISTS uq_rate_limits_ip_endpoint
  ON public.rate_limits (ip_address, endpoint);

CREATE OR REPLACE FUNCTION public.check_rate_limit(
    p_ip_address TEXT,
    p_endpoint TEXT,
    p_max_attempts INTEGER,
    p_window_seconds INTEGER
) RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $$
DECLARE
    v_attempt_count INTEGER;
BEGIN
    IF p_ip_address IS NULL OR p_endpoint IS NULL
       OR p_max_attempts < 1 OR p_window_seconds < 1 THEN
        RETURN FALSE;
    END IF;

    INSERT INTO public.rate_limits AS rate_limit
      (ip_address, endpoint, attempt_count, expires_at, created_at, updated_at)
    VALUES
      (p_ip_address, p_endpoint, 1, NOW() + make_interval(secs => p_window_seconds), NOW(), NOW())
    ON CONFLICT (ip_address, endpoint) DO UPDATE
      SET attempt_count = CASE
            WHEN rate_limit.expires_at <= NOW() THEN 1
            ELSE rate_limit.attempt_count + 1
          END,
          expires_at = CASE
            WHEN rate_limit.expires_at <= NOW() THEN NOW() + make_interval(secs => p_window_seconds)
            ELSE rate_limit.expires_at
          END,
          updated_at = NOW()
    RETURNING attempt_count INTO v_attempt_count;

    RETURN v_attempt_count <= p_max_attempts;
EXCEPTION WHEN OTHERS THEN
    -- Security-sensitive public callers must fail closed on infrastructure errors.
    RETURN FALSE;
END;
$$;

REVOKE ALL ON FUNCTION public.check_rate_limit(TEXT, TEXT, INTEGER, INTEGER) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.check_rate_limit(TEXT, TEXT, INTEGER, INTEGER) TO service_role;

DROP POLICY IF EXISTS "rate_limits_service_role" ON public.rate_limits;
CREATE POLICY "rate_limits_service_role" ON public.rate_limits
  FOR ALL TO service_role USING (true) WITH CHECK (true);

-- -----------------------------------------------------------------------------
-- Scanner leads: possession of a UUID is not authorization. Anonymous reads are
-- removed; the website-scanner Edge Function returns the result in its response.
-- Future retrieval requires a short-lived hashed token, never direct PostgREST.
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Anon can view specific lead" ON public.scanner_leads;
DROP POLICY IF EXISTS "Service role full access on scanner leads" ON public.scanner_leads;
CREATE POLICY "Service role full access on scanner leads" ON public.scanner_leads
  FOR ALL TO service_role USING (true) WITH CHECK (true);
REVOKE SELECT ON public.scanner_leads FROM anon;

-- Keep the existing anonymous insert temporarily for the deployed scanner flow;
-- it is explicitly registered as a remediation item and remains rate-limited by
-- the Edge Function. Direct insert will be revoked when that route is exclusive.
