-- Migration: S7.1 DigiLocker Integration
-- Description: Adds DigiLocker events to the platform.event_types table.

BEGIN;

INSERT INTO platform.event_types (type, version, lane, description) VALUES
('digilocker.connected', 1, 'audit', 'DigiLocker account was connected'),
('digilocker.document_imported', 1, 'domain', 'A document was imported from DigiLocker'),
('digilocker.disconnected', 1, 'audit', 'DigiLocker account was disconnected'),
('digilocker.error', 1, 'domain', 'An error occurred during DigiLocker integration')
ON CONFLICT (type, version) DO NOTHING;

COMMIT;
