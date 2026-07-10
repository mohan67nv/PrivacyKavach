import { ConnectorInterface, FileInfo } from '../ConnectorInterface.ts';
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";

export class EmailConnector implements ConnectorInterface {
  private config: any = {};
  private supabase: any;

  async connect(config: any): Promise<boolean> {
    this.supabase = createClient(config.supabase_url, config.supabase_key);
    
    if (!config.vault_credential_id && !config.imap_password) {
      throw new Error("vault_credential_id or imap_password is required for Email Connector");
    }

    // Mocking the IMAP/Gmail connection for v1
    this.config = {
      email_account: config.email_account || 'compliance@example.com',
      folder: config.folder || 'INBOX'
    };

    return true;
  }

  async listFiles(): Promise<FileInfo[]> {
    // Real IMAP/Gmail API connectivity isn't wired up yet (connect()
    // above never actually authenticates) -- returning a fabricated
    // attachment listing here would let connector-worker insert fake
    // pii_inventory rows that a tenant would see in the real Vault UI
    // as if they were genuinely discovered attachments in their own
    // inbox. Throwing (matching TallyConnector's established pattern)
    // fails the scan_jobs row closed instead of lying about what was
    // found. Replace this with a real IMAP/Gmail API call once
    // vault_credential_id/imap_password resolves to a real credential.
    throw new Error('EmailConnector.listFiles: not yet implemented -- real IMAP/Gmail API integration pending real credentials');
  }

  async downloadSample(_file_id: string): Promise<Uint8Array> {
    throw new Error('EmailConnector.downloadSample: not yet implemented');
  }

  disconnect(): void {
    this.config = {};
  }
}
