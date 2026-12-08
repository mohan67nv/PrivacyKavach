-- Migration: SLA Timers and Escalation (PK-BLG-010)

CREATE TABLE sla_rules (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    request_type text NOT NULL UNIQUE,
    sla_duration_hours int NOT NULL,
    created_at timestamptz DEFAULT now()
);

-- Seed default DPDP SLA Rules
INSERT INTO sla_rules (request_type, sla_duration_hours) VALUES
    ('access', 168),     -- 7 days = 168 hours
    ('correction', 168),
    ('erasure', 168),
    ('nomination', 168),
    ('grievance', 720);  -- 30 days = 720 hours

-- Add due_at column to existing tables to track deadlines
ALTER TABLE rights_requests ADD COLUMN due_at timestamptz;
ALTER TABLE grievance_tickets ADD COLUMN due_at timestamptz;

-- Add OVERDUE to grievance_status enum
ALTER TYPE grievance_status ADD VALUE IF NOT EXISTS 'OVERDUE';

-- Update check constraint on rights_requests to allow 'overdue'
ALTER TABLE rights_requests DROP CONSTRAINT IF EXISTS rights_requests_status_check;
ALTER TABLE rights_requests ADD CONSTRAINT rights_requests_status_check 
    CHECK (status IN ('pending', 'verified', 'in_progress', 'completed', 'rejected', 'overdue'));

-- Function to automatically set due_at on rights_requests
CREATE OR REPLACE FUNCTION set_rights_request_due_at()
RETURNS TRIGGER AS $$
DECLARE
    sla_hours int;
BEGIN
    SELECT sla_duration_hours INTO sla_hours FROM sla_rules WHERE request_type = NEW.right_type;
    IF sla_hours IS NOT NULL THEN
        NEW.due_at := NEW.created_at + (sla_hours || ' hours')::interval;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER rights_request_due_at_trigger
BEFORE INSERT ON rights_requests
FOR EACH ROW EXECUTE FUNCTION set_rights_request_due_at();

-- Function to automatically set due_at on grievance_tickets
CREATE OR REPLACE FUNCTION set_grievance_due_at()
RETURNS TRIGGER AS $$
DECLARE
    sla_hours int;
BEGIN
    SELECT sla_duration_hours INTO sla_hours FROM sla_rules WHERE request_type = 'grievance';
    IF sla_hours IS NOT NULL THEN
        NEW.due_at := NEW.created_at + (sla_hours || ' hours')::interval;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER grievance_due_at_trigger
BEFORE INSERT ON grievance_tickets
FOR EACH ROW EXECUTE FUNCTION set_grievance_due_at();

-- RLS
ALTER TABLE sla_rules ENABLE ROW LEVEL SECURITY;
CREATE POLICY "SLA rules are viewable by all authenticated users"
ON sla_rules FOR SELECT TO authenticated USING (true);
