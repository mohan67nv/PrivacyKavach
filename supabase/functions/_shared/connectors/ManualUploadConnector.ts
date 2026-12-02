import { ConnectorInterface, FileInfo } from '../ConnectorInterface.ts';
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";

export class ManualUploadConnector implements ConnectorInterface {
  private supabase: any;
  private tenantId: string = '';

  async connect(config: { tenant_id: string; supabase_url: string; supabase_key: string }): Promise<boolean> {
    this.tenantId = config.tenant_id;
    this.supabase = createClient(config.supabase_url, config.supabase_key);
    return true;
  }

  async listFiles(): Promise<FileInfo[]> {
    // For manual uploads, we look at the 'documents' storage bucket under the tenant's folder
    const { data, error } = await this.supabase
      .storage
      .from('documents')
      .list(`${this.tenantId}/unprocessed`);

    if (error || !data) {
      console.error('Failed to list files:', error);
      return [];
    }

    return data.filter((f: any) => f.name !== '.emptyFolderPlaceholder').map((f: any) => ({
      file_id: `${this.tenantId}/unprocessed/${f.name}`,
      name: f.name,
      path: `${this.tenantId}/unprocessed/${f.name}`,
      size: f.metadata?.size,
      mime_type: f.metadata?.mimetype
    }));
  }

  async downloadSample(file_id: string): Promise<Uint8Array> {
    const { data, error } = await this.supabase
      .storage
      .from('documents')
      .download(file_id);

    if (error || !data) {
      throw new Error(`Failed to download file ${file_id}: ${error?.message}`);
    }

    const arrayBuffer = await data.arrayBuffer();
    return new Uint8Array(arrayBuffer);
  }

  disconnect(): void {
    // No persistent connection to close for manual Supabase storage
    this.supabase = null;
  }
}
