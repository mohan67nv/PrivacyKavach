// Shared input-validation layer for public/webhook-facing edge functions.
// Before this, most public endpoints destructured req.json() directly and
// checked individual fields with ad-hoc `if (!x) return 400` blocks --
// inconsistent coverage (some fields never checked at all), and a
// malformed body (wrong type, extra whitespace-only string, deeply nested
// junk) could still slip through past a truthy check and fail later as an
// unhandled exception (a generic 500) or, worse, a silent bad-state write.
//
// parseJsonBody() gives every public function the same behavior: a
// malformed body always produces a structured 400 with field-level
// details, never a 500 and never a write with bad data.
import { z, ZodSchema, ZodIssue } from 'https://esm.sh/zod@3.22.4';

export { z };

export class ValidationError extends Error {
  issues: ZodIssue[];
  constructor(issues: ZodIssue[]) {
    super('Validation failed');
    this.name = 'ValidationError';
    this.issues = issues;
  }
}

// Parses the request body as JSON and validates it against `schema`.
// Throws ValidationError (never a raw SyntaxError or a generic Error) on
// any failure -- catch it specifically where you want a 400, or let it
// propagate into an existing catch-all if that already maps unknown
// errors to 400 (several functions in this codebase do).
export async function parseJsonBody<T>(req: Request, schema: ZodSchema<T>): Promise<T> {
  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    throw new ValidationError([
      { code: 'custom', path: [], message: 'Request body is not valid JSON' } as ZodIssue,
    ]);
  }

  const result = schema.safeParse(raw);
  if (!result.success) {
    throw new ValidationError(result.error.issues);
  }
  return result.data;
}

// Same as parseJsonBody, but validates already-parsed JSON (e.g. from a
// raw body string an HMAC signature was verified against first, where
// req.json() can't be called a second time -- see whatsapp-webhook).
export function parseJsonValue<T>(raw: unknown, schema: ZodSchema<T>): T {
  const result = schema.safeParse(raw);
  if (!result.success) {
    throw new ValidationError(result.error.issues);
  }
  return result.data;
}

export function validationErrorResponse(err: ValidationError, corsHeaders: Record<string, string> = {}): Response {
  return new Response(
    JSON.stringify({
      error: 'Validation failed',
      details: err.issues.map((i) => ({ path: i.path.join('.'), message: i.message })),
    }),
    { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
  );
}

// Common field shapes reused across several schemas -- kept here so a
// tightening/loosening decision (e.g. Indian 10-digit phone format) is
// made once, not redefined slightly differently in every schema file.
// Strips spaces before validating -- matches the tolerance every manual
// phone check in this codebase already had (`phone.replace(/\s/g, '')`
// before formatting), so this doesn't reject input that used to be
// accepted. Keeps a leading '+' (if present) rather than stripping it,
// since call sites format the digits themselves and may care whether
// one was given.
export const indianPhone = z
  .string()
  .transform((v) => v.replace(/\s/g, ''))
  .pipe(z.string().regex(/^\+?\d{10,15}$/, 'must be a valid phone number (10-15 digits, optional leading +)'));

export const uuid = z.string().uuid('must be a valid UUID');

export const nonEmptyString = z.string().trim().min(1, 'must not be empty');
