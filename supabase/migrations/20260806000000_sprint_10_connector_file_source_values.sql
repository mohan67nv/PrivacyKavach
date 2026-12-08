-- Migration: 20260806000000_sprint_10_connector_file_source_values.sql
-- Sprint 10 Story 2: connector/plugin architecture.
--
-- connector-worker/index.ts (the scan-job worker that drives every
-- ConnectorInterface implementation -- S3, GDrive, OneDrive, Postgres,
-- Email) has always inserted into pii_inventory using column names that
-- don't exist on the real table at all (document_name, file_path,
-- scan_status, retention_period_days -- real columns are document_type,
-- s3_key, consent_status, retention_until) and, separately, file_source
-- values ('s3', 'gdrive', etc.) that were never in the file_source enum
-- (001_initial_schema.sql only defined whatsapp*/camera/screenshots/
-- gallery/downloads/email_attachment/manual_upload -- values for the
-- mobile-app/WhatsApp intake flows, not the newer cloud-connector
-- scanning flows added later). Every one of connector-worker's inserts
-- has always failed. The column-name bug is fixed directly in
-- connector-worker/index.ts's own commit; this migration adds the
-- missing enum values that fix requires.

ALTER TYPE file_source ADD VALUE IF NOT EXISTS 's3';
ALTER TYPE file_source ADD VALUE IF NOT EXISTS 'gdrive';
ALTER TYPE file_source ADD VALUE IF NOT EXISTS 'onedrive';
ALTER TYPE file_source ADD VALUE IF NOT EXISTS 'postgres_connector';
ALTER TYPE file_source ADD VALUE IF NOT EXISTS 'email_connector';

-- Registered alongside the worked "add a new connector" example in
-- _shared/connectors/README.md / TallyConnector.ts.
ALTER TYPE file_source ADD VALUE IF NOT EXISTS 'tally';
