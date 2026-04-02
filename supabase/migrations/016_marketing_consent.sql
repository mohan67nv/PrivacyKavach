-- Create table for newsletter subscriptions
CREATE TABLE IF NOT EXISTS public.newsletter_subscriptions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email TEXT NOT NULL UNIQUE,
    is_active BOOLEAN DEFAULT TRUE,
    subscribed_at TIMESTAMPTZ DEFAULT NOW(),
    unsubscribed_at TIMESTAMPTZ,
    source TEXT DEFAULT 'web_popup'
);

-- Enable RLS
ALTER TABLE public.newsletter_subscriptions ENABLE ROW LEVEL SECURITY;

-- Allow anonymous inserts for newsletter (subscriptions)
DROP POLICY IF EXISTS "Allow anonymous subscription" ON public.newsletter_subscriptions;
CREATE POLICY "Allow anonymous subscription" ON public.newsletter_subscriptions
    FOR INSERT
    WITH CHECK (true);

-- Allow admins/service_role to view subscriptions
DROP POLICY IF EXISTS "Allow service_role to view subscriptions" ON public.newsletter_subscriptions;
CREATE POLICY "Allow service_role to view subscriptions" ON public.newsletter_subscriptions
    FOR SELECT
    USING (auth.role() = 'service_role');


-- Create table for consent logs (anonymous tracking) if it doesn't exist
CREATE TABLE IF NOT EXISTS public.consent_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Safely add columns if they don't exist
DO $$
BEGIN
    BEGIN
        ALTER TABLE public.consent_logs ADD COLUMN visitor_id UUID;
    EXCEPTION
        WHEN duplicate_column THEN NULL;
    END;
    
    BEGIN
        ALTER TABLE public.consent_logs ADD COLUMN ip_hash TEXT;
    EXCEPTION
        WHEN duplicate_column THEN NULL;
    END;

    BEGIN
        ALTER TABLE public.consent_logs ADD COLUMN user_agent TEXT;
    EXCEPTION
        WHEN duplicate_column THEN NULL;
    END;

    BEGIN
        ALTER TABLE public.consent_logs ADD COLUMN preferences JSONB DEFAULT '{}'::jsonb;
    EXCEPTION
        WHEN duplicate_column THEN NULL;
    END;
END $$;

-- Enable RLS
ALTER TABLE public.consent_logs ENABLE ROW LEVEL SECURITY;

-- Allow anonymous inserts for consent logs
DROP POLICY IF EXISTS "Allow anonymous consent logging" ON public.consent_logs;
CREATE POLICY "Allow anonymous consent logging" ON public.consent_logs
    FOR INSERT
    WITH CHECK (true);

-- Allow service_role to view logs
DROP POLICY IF EXISTS "Allow service_role to view consent logs" ON public.consent_logs;
CREATE POLICY "Allow service_role to view consent logs" ON public.consent_logs
    FOR SELECT
    USING (auth.role() = 'service_role');

-- Create index for faster lookup (if not exists)
DROP INDEX IF EXISTS idx_consent_visitor;
CREATE INDEX idx_consent_visitor ON public.consent_logs(visitor_id);
DROP INDEX IF EXISTS idx_newsletter_email;
CREATE INDEX idx_newsletter_email ON public.newsletter_subscriptions(email);

-- Comment
COMMENT ON TABLE public.newsletter_subscriptions IS 'Stores email subscriptions for the newsletter';
COMMENT ON TABLE public.consent_logs IS 'Stores anonymous consent preferences for visitors';
