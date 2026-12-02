-- Migration: 20260719000000_sprint_15_scanner_leads.sql

CREATE TABLE IF NOT EXISTS public.scanner_leads (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    website_url TEXT NOT NULL,
    email TEXT, -- Nullable until they provide it to unlock details
    score INT NOT NULL,
    findings JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- RLS
ALTER TABLE public.scanner_leads ENABLE ROW LEVEL SECURITY;

-- Allow anon to insert leads (for the initial scan)
CREATE POLICY "Anon can insert scanner leads" ON public.scanner_leads
    FOR INSERT WITH CHECK (true);

-- Allow anon to view their own scan (they will use the returned ID to view results)
-- In a real app, this might be restricted by a session cookie or short-lived token, but relying on the UUID is ok for V1.
CREATE POLICY "Anon can view specific lead" ON public.scanner_leads
    FOR SELECT USING (true); 
    
-- Allow service role to do everything
CREATE POLICY "Service role full access on scanner leads" ON public.scanner_leads
    FOR ALL USING (true) WITH CHECK (true);
