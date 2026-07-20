-- Migration: Close remaining non-allowlisted S0.2 public RLS paths
-- Rollback: restore individual public policies only after endpoint validation and security review.

-- Tenant settings contain webhook configuration and must never be publicly enumerable.
DROP POLICY IF EXISTS "Public can view tenant branding" ON public.tenant_settings;
REVOKE SELECT ON public.tenant_settings FROM anon;

DROP POLICY IF EXISTS "Tenant members can view tenant settings" ON public.tenant_settings;
CREATE POLICY "Tenant members can view tenant settings" ON public.tenant_settings
  FOR SELECT TO authenticated
  USING (tenant_id IN (SELECT tenant_id FROM public.profiles WHERE id = auth.uid()));

-- Public intake must pass through validated, fail-closed Edge Functions.
DROP POLICY IF EXISTS "Anon can insert scanner leads" ON public.scanner_leads;
REVOKE INSERT ON public.scanner_leads FROM anon;

DROP POLICY IF EXISTS "Allow public grievance submission" ON public.grievance_tickets;
REVOKE INSERT ON public.grievance_tickets FROM anon;

DROP POLICY IF EXISTS "Allow anonymous subscription" ON public.newsletter_subscriptions;
REVOKE INSERT ON public.newsletter_subscriptions FROM anon;

-- Website cookie preferences are local-only until a dedicated, minimized analytics
-- consent contract exists. They must not enter the immutable product consent ledger.
DROP POLICY IF EXISTS "Allow anonymous consent logging" ON public.consent_logs;
REVOKE INSERT ON public.consent_logs FROM anon;

-- Historical service policies omitted TO and therefore applied to PUBLIC.
DROP POLICY IF EXISTS "Allow service_role to view subscriptions" ON public.newsletter_subscriptions;
CREATE POLICY "Allow service_role to view subscriptions" ON public.newsletter_subscriptions
  FOR SELECT TO service_role USING (true);

DROP POLICY IF EXISTS "Allow service_role to view consent logs" ON public.consent_logs;
-- The canonical consent ledger service policy is managed by the security migrations;
-- do not create a second overlapping policy here.
