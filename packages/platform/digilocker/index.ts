/**
 * DigiLocker Integration Contract
 */

export const DIGILOCKER_DOCUMENT_TYPES = [
  "aadhaar",
  "pan",
  "driving_license",
  "vehicle_rc",
  "covid_vaccine_certificate"
] as const;

export type DigilockerDocumentType = typeof DIGILOCKER_DOCUMENT_TYPES[number];

export interface DigilockerCredential {
  documentType: DigilockerDocumentType;
  issuedBy: string;
  issuedAt: string;
  documentData: Record<string, unknown>;
  digitalSignature: string;
}

export interface DigilockerConnectionResponse {
  success: boolean;
  message?: string;
  importedDocumentsCount?: number;
}

export const DIGILOCKER_RPC = {
  exchangeCodeAndImport: "exchange_digilocker_code",
  disconnect: "disconnect_digilocker",
} as const;
