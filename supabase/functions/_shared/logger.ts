/**
 * Logger Interface to allow hot-swapping observability platforms
 */
export interface Logger {
  info(event: string, meta?: Record<string, any>): void;
  warn(event: string, meta?: Record<string, any>): void;
  error(event: string, error?: Error | unknown, meta?: Record<string, any>): void;
}

// Optional Sentry forwarding for errors, gated on SENTRY_DSN. Deliberately
// hand-rolled against Sentry's plain envelope HTTP endpoint instead of
// importing an SDK -- a bad/unresolvable remote import in a module this
// widely shared would take down every edge function that imports it, and
// there's no local Deno toolchain here to verify one against. A malformed
// envelope just gets dropped by Sentry; it can never break the caller.
interface SentryTarget {
  postUrl: string;
  publicKey: string;
  dsn: string;
}

function parseSentryDsn(dsn: string): SentryTarget | null {
  try {
    const url = new URL(dsn);
    const projectId = url.pathname.replace(/^\//, '');
    if (!url.username || !projectId) return null;
    return {
      postUrl: `https://${url.host}/api/${projectId}/envelope/`,
      publicKey: url.username,
      dsn,
    };
  } catch {
    return null;
  }
}

const sentryDsn = Deno.env.get('SENTRY_DSN');
const sentryTarget = sentryDsn ? parseSentryDsn(sentryDsn) : null;

async function sendSentryEnvelope(eventPayload: Record<string, any>) {
  if (!sentryTarget) return;
  try {
    const eventId = crypto.randomUUID().replace(/-/g, '');
    const header = JSON.stringify({ event_id: eventId, sent_at: new Date().toISOString(), dsn: sentryTarget.dsn });
    const itemHeader = JSON.stringify({ type: 'event' });
    const event = JSON.stringify({
      event_id: eventId,
      timestamp: Math.floor(Date.now() / 1000),
      platform: 'other',
      environment: Deno.env.get('SUPABASE_ENV') ?? 'production',
      ...eventPayload,
    });

    await fetch(sentryTarget.postUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-sentry-envelope',
        'X-Sentry-Auth': `Sentry sentry_version=7, sentry_client=kavach-edge/1.0, sentry_key=${sentryTarget.publicKey}`,
      },
      body: `${header}\n${itemHeader}\n${event}\n`,
    });
  } catch {
    // Best-effort -- observability reporting must never break the caller.
  }
}

function reportToSentry(eventPayload: Record<string, any>) {
  if (!sentryTarget) return;
  const task = sendSentryEnvelope(eventPayload);
  // Give the background fetch a chance to finish after the response is sent,
  // instead of racing the isolate shutting down. Falls back to a plain
  // fire-and-forget if EdgeRuntime isn't available in this context.
  const runtime = (globalThis as any).EdgeRuntime;
  if (runtime?.waitUntil) {
    runtime.waitUntil(task);
  }
}

/**
 * Standard implementation that writes structured JSON to stdout.
 * Supabase aggregates stdout into its own logging interface. Errors are
 * additionally forwarded to Sentry when SENTRY_DSN is configured.
 */
export class StdoutLogger implements Logger {
  private baseMeta: Record<string, any>;

  constructor(
    public readonly correlationId: string,
    public readonly tenantId?: string,
    public readonly userId?: string
  ) {
    this.baseMeta = {
      correlation_id: correlationId,
      tenant_id: tenantId,
      user_id: userId,
      timestamp: new Date().toISOString()
    };
  }

  info(event: string, meta?: Record<string, any>) {
    console.log(JSON.stringify({
      level: 'INFO',
      event,
      ...this.baseMeta,
      ...meta
    }));
  }

  warn(event: string, meta?: Record<string, any>) {
    console.warn(JSON.stringify({
      level: 'WARN',
      event,
      ...this.baseMeta,
      ...meta
    }));
  }

  error(event: string, error?: Error | unknown, meta?: Record<string, any>) {
    const errorDetails = error instanceof Error
      ? { error_message: error.message, error_stack: error.stack }
      : { error_message: String(error) };

    console.error(JSON.stringify({
      level: 'ERROR',
      event,
      ...this.baseMeta,
      ...errorDetails,
      ...meta
    }));

    reportToSentry({
      level: 'error',
      message: { formatted: `${event}: ${errorDetails.error_message}` },
      exception: error instanceof Error ? {
        values: [{
          type: error.name || 'Error',
          value: error.message,
        }],
      } : undefined,
      tags: { correlation_id: this.correlationId, event },
      extra: { tenant_id: this.tenantId, user_id: this.userId, ...meta },
    });
  }
}

/**
 * Factory to create a logger instance for the current request context.
 */
export function createLogger(req: Request, tenantId?: string, userId?: string): Logger {
  const correlationId = req.headers.get('x-correlation-id') || crypto.randomUUID();
  return new StdoutLogger(correlationId, tenantId, userId);
}
