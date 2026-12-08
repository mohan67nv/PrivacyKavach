-- Platform S0.2 security baseline verification.
BEGIN;

DO $$
DECLARE
  v_roles name[];
BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'scanner_leads'
      AND policyname = 'Anon can view specific lead'
  ) THEN
    RAISE EXCEPTION 'unsafe anonymous scanner_leads read policy remains';
  END IF;

  IF EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public'
      AND ((tablename = 'scanner_leads' AND policyname = 'Anon can insert scanner leads')
        OR (tablename = 'grievance_tickets' AND policyname = 'Allow public grievance submission')
        OR (tablename = 'newsletter_subscriptions' AND policyname = 'Allow anonymous subscription')
        OR (tablename = 'consent_logs' AND policyname = 'Allow anonymous consent logging')
        OR (tablename = 'tenant_settings' AND policyname = 'Public can view tenant branding'))
  ) THEN
    RAISE EXCEPTION 'non-allowlisted public RLS policy remains';
  END IF;

  SELECT roles INTO v_roles FROM pg_policies
  WHERE schemaname = 'public' AND tablename = 'scanner_leads'
    AND policyname = 'Service role full access on scanner leads';
  IF v_roles IS NULL OR NOT (v_roles @> ARRAY['service_role']::name[]) THEN
    RAISE EXCEPTION 'scanner_leads service policy is not scoped to service_role';
  END IF;

  SELECT roles INTO v_roles FROM pg_policies
  WHERE schemaname = 'public' AND tablename = 'rate_limits'
    AND policyname = 'rate_limits_service_role';
  IF v_roles IS NULL OR NOT (v_roles @> ARRAY['service_role']::name[]) THEN
    RAISE EXCEPTION 'rate_limits policy is not scoped to service_role';
  END IF;

  SELECT roles INTO v_roles FROM pg_policies
  WHERE schemaname = 'public' AND tablename = 'tenant_settings'
    AND policyname = 'Tenant members can view tenant settings';
  IF v_roles IS NULL OR NOT (v_roles @> ARRAY['authenticated']::name[]) THEN
    RAISE EXCEPTION 'tenant_settings read policy is not authenticated-only';
  END IF;

  IF to_regclass('public.payment_orders') IS NULL
     OR to_regclass('public.inbound_webhook_events') IS NULL THEN
    RAISE EXCEPTION 'payment or inbound webhook security table is missing';
  END IF;
END $$;

DO $$
DECLARE
  first_allowed boolean;
  second_allowed boolean;
  third_allowed boolean;
  row_count integer;
BEGIN
  SELECT public.check_rate_limit('203.0.113.10', 's0.2-test', 2, 60) INTO first_allowed;
  SELECT public.check_rate_limit('203.0.113.10', 's0.2-test', 2, 60) INTO second_allowed;
  SELECT public.check_rate_limit('203.0.113.10', 's0.2-test', 2, 60) INTO third_allowed;
  SELECT count(*) INTO row_count FROM public.rate_limits
    WHERE ip_address = '203.0.113.10' AND endpoint = 's0.2-test';

  IF first_allowed IS DISTINCT FROM true OR second_allowed IS DISTINCT FROM true
     OR third_allowed IS DISTINCT FROM false OR row_count <> 1 THEN
    RAISE EXCEPTION 'rate-limit boundary/uniqueness failed: %, %, %, rows=%',
      first_allowed, second_allowed, third_allowed, row_count;
  END IF;

  IF public.check_rate_limit(NULL, 's0.2-test', 2, 60) IS DISTINCT FROM false THEN
    RAISE EXCEPTION 'invalid rate-limit input did not fail closed';
  END IF;
END $$;

ROLLBACK;
