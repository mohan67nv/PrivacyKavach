import { ConnectorInterface, FileInfo } from '../ConnectorInterface.ts';
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";

export class OneDriveConnector implements ConnectorInterface {
  private config: any = {};
  private supabase: any;

  async connect(config: any): Promise<boolean> {
    this.supabase = createClient(config.supabase_url, config.supabase_key);
    
    if (!config.vault_credential_id) {
      throw new Error("vault_credential_id is required for OneDrive Connector");
    }

    // Mocking the Microsoft Graph API credentials for v1
    this.config = {
      folder_id: config.folder_id || 'root',
      access_token: 'mock_microsoft_graph_token' // from vault
    };

    return true;
  }

  async listFiles(): Promise<FileInfo[]> {
    // In a full implementation, we'd use raw fetch to https://graph.microsoft.com/v1.0/me/drive/items
    console.log(`[OneDrive] Listing objects in folder ${this.config.folder_id}`);
    
    return [
      {
        file_id: `onedrive_file_xyz789`,
        name: 'Financial_Records_2031.xlsx',
        path: `onedrive://${this.config.folder_id}/Financial_Records_2031.xlsx`,
        size: 10485,
        mime_type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      }
    ];
  }

  async downloadSample(file_id: string): Promise<Uint8Array> {
    console.log(`[OneDrive] Downloading ${file_id}`);
    const encoder = new TextEncoder();
    return encoder.encode("simulated financial data from OneDrive SharePoint");
  }

  disconnect(): void {
    this.config = {};
  }
}
