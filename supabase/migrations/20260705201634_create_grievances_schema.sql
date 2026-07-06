-- Create enum for grievance status if it doesn't exist
DO $$ BEGIN
    CREATE TYPE grievance_status AS ENUM ('OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- Create grievance tickets table
CREATE TABLE IF NOT EXISTS public.grievance_tickets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
    principal_id UUID, -- Optional, if authenticated data principal
    principal_email TEXT NOT NULL,
    principal_phone TEXT,
    subject TEXT NOT NULL,
    description TEXT NOT NULL,
    status grievance_status NOT NULL DEFAULT 'OPEN',
    resolution TEXT,
    assigned_to UUID REFERENCES auth.users(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    resolved_at TIMESTAMPTZ
);

-- RLS policies
ALTER TABLE public.grievance_tickets ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public grievance submission"
    ON public.grievance_tickets FOR INSERT
    WITH CHECK (true);

CREATE POLICY "Allow tenant to view their grievances"
    ON public.grievance_tickets FOR SELECT
    USING (
        tenant_id IN (
            SELECT tenant_id FROM profiles WHERE id = auth.uid()
        )
    );

CREATE POLICY "Allow tenant to update their grievances"
    ON public.grievance_tickets FOR UPDATE
    USING (
        tenant_id IN (
            SELECT tenant_id FROM profiles WHERE id = auth.uid()
        )
    );

-- Add update trigger for updated_at
CREATE TRIGGER update_grievance_tickets_updated_at
    BEFORE UPDATE ON public.grievance_tickets
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Optional: Add an index on tenant_id
CREATE INDEX IF NOT EXISTS idx_grievance_tickets_tenant_id ON public.grievance_tickets(tenant_id);
