export interface FileInfo {
  file_id: string;
  name: string;
  path: string;
  size?: number;
  mime_type?: string;
}

export interface ConnectorInterface {
  connect(config: any): Promise<boolean>;
  listFiles(): Promise<FileInfo[]>;
  downloadSample(file_id: string): Promise<Uint8Array>;
  disconnect(): void;
}
