# Connector Plugin Architecture

Sprint 10 Story 2. `connector-worker/index.ts` scans external data
sources (S3/R2 buckets, Google Drive, OneDrive, a Postgres database, an
email inbox, or a tenant's own manual upload folder) for PII, one
`scan_jobs` row at a time. Every source shares the same three-method
contract (`ConnectorInterface.ts`), so the worker never needs to know
which specific source it's talking to.

## Adding a new connector without touching core code

This is a worked example, not just a description -- follow these exact
steps and you'll produce a connector `connector-worker/index.ts` can run
without a single line of that file changing.

Say you want to add a **Tally** connector (Tally Prime, the accounting
software many Indian SMBs/CA firms already use, per the sprint plan's own
"Tally, school ERP, hospital systems" framing for future connectors).

### 1. Implement `ConnectorInterface`

```ts
// _shared/connectors/TallyConnector.ts
import { ConnectorInterface, FileInfo } from '../ConnectorInterface.ts';

export class TallyConnector implements ConnectorInterface {
  private config: any = {};

  async connect(config: any): Promise<boolean> {
    if (!config.tally_server_url) {
      throw new Error('tally_server_url is required for Tally Connector');
    }
    // Tally Prime exposes an XML-over-HTTP API on the local network
    // (typically port 9000) -- config.tally_server_url points at that,
    // e.g. http://192.168.1.50:9000. No OAuth; Tally trusts requests
    // from allowed IPs on the LAN it runs on.
    this.config = { serverUrl: config.tally_server_url, company: config.company_name };
    return true;
  }

  async listFiles(): Promise<FileInfo[]> {
    // Real implementation: POST an XML request-envelope to
    // this.config.serverUrl asking for exported ledger/voucher reports,
    // parse the XML response into FileInfo entries.
    throw new Error('TallyConnector.listFiles: not yet implemented -- see README for real integration steps');
  }

  async downloadSample(file_id: string): Promise<Uint8Array> {
    throw new Error('TallyConnector.downloadSample: not yet implemented');
  }

  disconnect(): void {
    this.config = {};
  }
}
```

(A real implementation needs a genuine Tally test environment to build
and verify against, which this session doesn't have -- see the scaffold
actually committed, `TallyConnector.ts`, for the honestly-labeled
not-yet-implemented version of this exact file. The other five
connectors in this directory (`S3Connector`, `GDriveConnector`,
`OneDriveConnector`, `PostgresConnector`, `EmailConnector`) are
similarly honest about being `listFiles()`/`downloadSample()` stubs
returning simulated data pending real credentials -- `ManualUploadConnector`
is the one fully real implementation, since it only needs Supabase
Storage, already available in this environment.)

### 2. Register it — the only place that changes

```ts
// _shared/connectors/registry.ts
import { TallyConnector } from "./TallyConnector.ts";

const CONNECTOR_REGISTRY: Record<string, ConnectorConstructor> = {
  // ...existing entries...
  tally: TallyConnector,
};

const CONNECTOR_FILE_SOURCE: Record<string, string> = {
  // ...existing entries...
  tally: 'tally', // needs adding to the file_source enum, see step 3
};
```

### 3. Add the `file_source` enum value

`pii_inventory.file_source` is a Postgres enum
(`public.file_source`, `001_initial_schema.sql`). Every connector's
scanned files need a value in it -- add one in a new migration:

```sql
ALTER TYPE file_source ADD VALUE IF NOT EXISTS 'tally';
```

(This is exactly the bug fixed in this same story:
`connector-worker` used to insert `file_source` values -- `'s3'`,
`'gdrive'`, etc. -- that had never been added to this enum, so every
connector-driven insert failed. `20260806000000_sprint_10_connector_file_source_values.sql`
added the five that were missing.)

### 4. Add `connector_type` to `scan_jobs`' allowlist, if one exists

Check `scan_jobs.connector_type`'s constraint (currently a free-text
column with a documenting comment, not a hard CHECK, per
`20260717000001_sprint_11_scan_jobs.sql`) — if a future migration adds a
CHECK constraint there, a new connector needs its type added to it too.

### That's the whole list

`connector-worker/index.ts` calls `getConnector(job.connector_type)` and
`getFileSourceFor(job.connector_type)` — it has no `if`/`else` chain,
no import of any specific connector class, and needs zero changes to
support a fifth, sixth, or twentieth connector type. This is what the
acceptance criterion ("a new connector can be added following a
documented interface without touching core code") means concretely: the
diff for adding `TallyConnector` touches `TallyConnector.ts` (new file),
`registry.ts` (two-line addition), and one migration -- never
`connector-worker/index.ts`.

## Design notes

- **`ConnectorInterface`** (`ConnectorInterface.ts`) is deliberately
  minimal: `connect(config)`, `listFiles()`, `downloadSample(file_id)`,
  `disconnect()`. Anything connector-specific (auth style, pagination,
  rate limits) lives inside the implementation, never leaks into the
  interface.
- **`registry.ts`** is the single seam between "core code"
  (`connector-worker/index.ts`) and "plugins" (everything in this
  directory). It also owns the `file_source` mapping so a new connector
  can't repeat the enum-mismatch bug this story fixed by construction —
  the mapping lives next to the registration, not guessed at the call
  site.
- **Credentials**: every existing cloud connector (`S3Connector`,
  `GDriveConnector`, `OneDriveConnector`) expects a
  `config.vault_credential_id` and comments that real credentials should
  come from Supabase Vault (`vault.secrets`) via an RPC, not be embedded
  in `connector_config` JSON directly — none of them actually call that
  RPC yet (mocked credentials, explicitly labeled "for v1"). A real
  connector implementation should wire up the vault RPC rather than
  reading secrets from the job's own config row.
