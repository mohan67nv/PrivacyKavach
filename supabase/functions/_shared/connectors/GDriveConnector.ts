import { ConnectorInterface, FileInfo } from '../ConnectorInterface.ts';
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";

export class GDriveConnector implements ConnectorInterface {
  private config: any = {};
  private supabase: any;

  async connect(config: any): Promise<boolean> {
    this.supabase = createClient(config.supabase_url, config.supabase_key);
    
    if (!config.vault_credential_id) {
      throw new Error("vault_credential_id is required for GDrive Connector");
    }

    // Mocking the credentials for v1
    this.config = {
      folder_id: config.folder_id || 'root',
      access_token: 'mock_google_oauth_token' // from vault
    };

    return true;
  }

  async listFiles(): Promise<FileInfo[]> {
    // Real OAuth credentials aren't wired up yet (connect() above mocks
    // access_token) -- returning a fabricated file listing here would
    // let connector-worker insert a fake pii_inventory row that a
    // tenant would see in the real Vault UI as if it were a genuinely
    // discovered file. Throwing (matching TallyConnector's established
    // pattern) fails the scan_jobs row closed instead of lying about
    // what was found. Replace this with a real Drive API v3 call once
    // vault_credential_id resolves to a real Google OAuth token.
    throw new Error('GDriveConnector.listFiles: not yet implemented -- real Google Drive API v3 integration pending real OAuth credentials');
  }

  async downloadSample(_file_id: string): Promise<Uint8Array> {
    throw new Error('GDriveConnector.downloadSample: not yet implemented');
  }

  disconnect(): void {
    this.config = {};
  }
}
