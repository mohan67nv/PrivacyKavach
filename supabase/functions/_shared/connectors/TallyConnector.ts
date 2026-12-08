import { ConnectorInterface, FileInfo } from '../ConnectorInterface.ts';

// Tally Prime connector -- see README.md's "Adding a new connector"
// walkthrough, which uses this exact file as its worked example. Kept
// as an honestly-labeled not-yet-implemented scaffold (same convention
// as S3Connector/GDriveConnector/OneDriveConnector's mocked responses --
// this one goes one step further and throws rather than returning fake
// data, since there's no real Tally test environment in this session to
// build a genuine XML-protocol integration against).
export class TallyConnector implements ConnectorInterface {
  private config: any = {};

  async connect(config: any): Promise<boolean> {
    if (!config.tally_server_url) {
      throw new Error('tally_server_url is required for Tally Connector');
    }
    // Tally Prime exposes an XML-over-HTTP API on the local network
    // (typically port 9000) -- config.tally_server_url points at that,
    // e.g. http://192.168.1.50:9000. No OAuth; Tally trusts requests
    // from allowed IPs on the LAN it runs on, which also means this
    // connector can only ever reach a Tally instance the scanning
    // machine has network access to -- worth documenting clearly in
    // any real setup guide, not something to work around here.
    this.config = { serverUrl: config.tally_server_url, company: config.company_name };
    return true;
  }

  async listFiles(): Promise<FileInfo[]> {
    // Real implementation: POST an XML request envelope to
    // this.config.serverUrl (Tally's ENVELOPE/HEADER/BODY XML protocol)
    // asking for exported ledger/voucher/masters reports, parse the XML
    // response into FileInfo entries. Needs a real Tally Prime instance
    // to build and verify against -- not available in this environment.
    throw new Error('TallyConnector.listFiles: not yet implemented -- needs a real Tally Prime test instance to build against');
  }

  async downloadSample(_file_id: string): Promise<Uint8Array> {
    throw new Error('TallyConnector.downloadSample: not yet implemented');
  }

  disconnect(): void {
    this.config = {};
  }
}
