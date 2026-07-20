// Connector registry -- the one place connector-worker/index.ts (or any
// future caller) needs to look up a ConnectorInterface implementation by
// scan_jobs.connector_type. Adding a new connector means adding one line
// here and never touching connector-worker/index.ts itself -- see
// _shared/connectors/README.md for the full worked example.

import { ConnectorInterface } from "../ConnectorInterface.ts";
import { ManualUploadConnector } from "./ManualUploadConnector.ts";
import { S3Connector } from "./S3Connector.ts";
import { GDriveConnector } from "./GDriveConnector.ts";
import { OneDriveConnector } from "./OneDriveConnector.ts";
import { PostgresConnector } from "./PostgresConnector.ts";
import { EmailConnector } from "./EmailConnector.ts";
import { TallyConnector } from "./TallyConnector.ts";

type ConnectorConstructor = new () => ConnectorInterface;

// Keyed by scan_jobs.connector_type. 'r2' is an alias for the same
// S3-compatible connector, matching the pre-existing behavior in
// connector-worker before this registry (Cloudflare R2 speaks the S3
// API, so one implementation legitimately serves both).
const CONNECTOR_REGISTRY: Record<string, ConnectorConstructor> = {
  manual: ManualUploadConnector,
  s3: S3Connector,
  r2: S3Connector,
  gdrive: GDriveConnector,
  onedrive: OneDriveConnector,
  postgres: PostgresConnector,
  email: EmailConnector,
  // Registered as a real, worked example of adding a connector (see
  // README.md) -- listFiles()/downloadSample() intentionally throw a
  // clear "not yet implemented" error rather than returning fake data,
  // since there's no real Tally Prime test instance in this environment
  // to build a genuine integration against.
  tally: TallyConnector,
};

// The file_source enum value (public.file_source, 001_initial_schema.sql
// + 20260806000000_sprint_10_connector_file_source_values.sql) each
// connector's scanned files should be recorded under in pii_inventory.
// Kept alongside the constructor map, not guessed at the call site, so
// adding a connector can't forget this and repeat the "file_source value
// doesn't exist in the enum" bug this same story fixed.
const CONNECTOR_FILE_SOURCE: Record<string, string> = {
  manual: 'manual_upload',
  s3: 's3',
  r2: 's3',
  gdrive: 'gdrive',
  onedrive: 'onedrive',
  postgres: 'postgres_connector',
  email: 'email_connector',
  tally: 'tally',
};

export function getConnector(connectorType: string): ConnectorInterface {
  const Ctor = CONNECTOR_REGISTRY[connectorType];
  if (!Ctor) {
    const known = Object.keys(CONNECTOR_REGISTRY).join(', ');
    throw new Error(`Unsupported connector type: '${connectorType}'. Known types: ${known}`);
  }
  return new Ctor();
}

export function getFileSourceFor(connectorType: string): string {
  return CONNECTOR_FILE_SOURCE[connectorType] ?? 'manual_upload';
}

export function listRegisteredConnectorTypes(): string[] {
  return Object.keys(CONNECTOR_REGISTRY);
}
