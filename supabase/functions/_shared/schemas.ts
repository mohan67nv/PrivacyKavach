// Per-function Zod schemas for public/webhook-facing edge functions. One
// schema per function, named after the function's directory, so a schema
// is easy to find from the function that uses it. See validation.ts for
// the parsing wrapper these are used with.
import { z, indianPhone, uuid, nonEmptyString } from './validation.ts';

export const submitGrievanceSchema = z.object({
  tenant_id: z.string().uuid().optional(),
  tenant_gstin: z.string().trim().min(1).optional(),
  principal_email: z.string().trim().email('must be a valid email address'),
  principal_phone: z.string().trim().optional(),
  subject: nonEmptyString.max(500),
  description: nonEmptyString.max(10000),
}).refine((v) => v.tenant_id || v.tenant_gstin, {
  message: 'either tenant_id or tenant_gstin is required',
});

export const submitRightsRequestSchema = z.object({
  tenant_id: z.string().uuid().optional(),
  tenant_gstin: z.string().trim().min(1).optional(),
  data_principal_phone: indianPhone,
  // Must match rights_requests.right_type's CHECK constraint exactly
  // (20260722000000_sprint_1_nomination_right_type.sql) -- 'grievance' is
  // handled by the separate submit-grievance function/table, not this one.
  right_type: z.enum(['access', 'correction', 'erasure', 'nomination']),
  details: z.record(z.unknown()).optional(),
  captcha_token: z.string().optional(),
}).refine((v) => v.tenant_id || v.tenant_gstin, {
  message: 'either tenant_id or tenant_gstin is required',
});

export const verifyRightsRequestSchema = z.object({
  rights_request_id: uuid,
  otp: z.union([z.string(), z.number()]).transform((v) => v.toString()).pipe(z.string().min(4).max(10)),
});

export const processNominationSchema = z.object({
  rights_request_id: uuid,
  nomineeDetails: z.record(z.unknown()),
});

export const processAccessRequestSchema = z.object({
  rights_request_id: uuid,
});

export const processCorrectionSchema = z.object({
  rights_request_id: uuid,
  inventoryId: uuid,
  newMetadata: z.record(z.unknown()),
});

// process-erasure has two legitimate callers distinguished by the
// Authorization header (checked before body validation, see index.ts),
// not by a body field -- so this only needs to accept the union of both
// shapes; the handler picks which branch applies.
export const processErasureSchema = z.union([
  z.object({
    pii_inventory_id: uuid,
    tenant_id: uuid,
    reason: z.string().optional(),
  }),
  z.object({
    rights_request_id: uuid,
    pii_inventory_id: uuid,
  }),
]);

export const sendOtpSchema = z.object({
  phone: indianPhone,
});

export const verifyOtpSchema = z.object({
  phone: indianPhone,
  otp: z.union([z.string(), z.number()]).transform((v) => v.toString()).pipe(z.string().min(4).max(10)),
  sessionId: z.string().optional(),
});

export const viewSecureLinkSchema = z.object({
  link_token: nonEmptyString,
  otp_code: z.string().optional(),
  phone: z.string().optional(),
});

// Gupshup/WhatsApp inbound payloads vary by event type -- delivery
// receipts, read receipts, etc. legitimately have neither mobile/source
// nor text, and whatsapp-webhook's own handler already treats that as
// "ignore this event, ack with 200" rather than an error (BSPs retry or
// disable webhooks that error on event types they don't recognize). This
// schema only pins down the *types* of the fields it reads and stays
// permissive (.passthrough()) on the rest -- it must NOT require any of
// them to be present, that business rule belongs to the handler, not
// input validation.
export const whatsappWebhookPayloadSchema = z.object({
  mobile: z.string().optional(),
  source: z.string().optional(),
  text: z.string().optional(),
  message: z.object({ text: z.string().optional() }).passthrough().optional(),
  messageId: z.string().optional(),
  timestamp: z.union([z.string(), z.number()]).optional(),
  eventTime: z.union([z.string(), z.number()]).optional(),
  createdAt: z.union([z.string(), z.number()]).optional(),
}).passthrough();

export const autonomousComplianceAgentSchema = z.object({
  from_phone: indianPhone,
  message: nonEmptyString.max(4000),
  tenant_id: uuid,
});
