// =============================================================================
// Platform · Event Backbone (A2) — Consumer runner harness (backend)
// Frozen contract: PLATFORM_FOUNDATION_ARCHITECTURE.md §A2 (ADR-0013).
//
// A cursored, idempotent, at-least-once consumer for edge functions. It reads
// events from the log after the consumer's cursor, dispatches each to a handler,
// advances the cursor on success, and dead-letters an event that keeps failing
// (so one poison event never blocks the stream). This is the TypeScript peer of
// the in-database platform.consume() runner used for DB-side projections; use
// this one for consumers whose handler must run in the app tier (e.g. calling
// another edge function). Both share the same cursor + dead_letter tables.
// =============================================================================

import type { EventEnvelope } from "../../../../packages/platform/events/envelope.ts";

interface RpcClient {
  rpc(fn: string, args: Record<string, unknown>): Promise<{ data: unknown; error: { message: string } | null }>;
}

/** A raw event_log row as returned by platform.read_events(). */
interface EventLogRow {
  log_seq: number;
  event_id: string;
  type: string;
  version: number;
  occurred_at: string;
  actor_id: string | null;
  actor_type: string | null;
  workspace_id: string | null;
  org_id: string | null;
  subject_kind: string | null;
  subject_id: string | null;
  lane: string;
  payload: Record<string, unknown>;
  idempotency_key: string | null;
  causation_id: string | null;
  correlation_id: string | null;
}

export type EventHandler = (event: EventEnvelope) => Promise<void>;

export interface ConsumeResult {
  processed: number;
  deadLettered: number;
  stopped: boolean;
}

function toEnvelope(r: EventLogRow): EventEnvelope {
  return {
    eventId: r.event_id,
    // deno-lint-ignore no-explicit-any
    type: r.type as any,
    version: r.version,
    occurredAt: r.occurred_at,
    actor: { id: r.actor_id ?? undefined, type: r.actor_type ?? undefined },
    workspaceId: r.workspace_id ?? undefined,
    orgId: r.org_id ?? undefined,
    subject: r.subject_kind && r.subject_id ? { kind: r.subject_kind, id: r.subject_id } : undefined,
    // deno-lint-ignore no-explicit-any
    lane: r.lane as any,
    payload: r.payload,
    idempotencyKey: r.idempotency_key ?? undefined,
    causationId: r.causation_id ?? undefined,
    correlationId: r.correlation_id ?? undefined,
  };
}

/**
 * Run one pass of a consumer: read a batch from the cursor, handle each event
 * idempotently, advance the cursor, and dead-letter poison events after
 * maxAttempts. Returns counts. Call repeatedly (cron/interval) to drain.
 */
export async function runConsumer(
  client: RpcClient,
  opts: { consumerId: string; handler: EventHandler; batch?: number; maxAttempts?: number },
): Promise<ConsumeResult> {
  const batch = opts.batch ?? 200;
  const maxAttempts = opts.maxAttempts ?? 5;

  const { data, error } = await client.rpc("read_events", {
    p_consumer: opts.consumerId,
    p_batch: batch,
  });
  if (error) throw new Error(`runConsumer read_events failed: ${error.message}`);
  const rows = (data as EventLogRow[]) ?? [];

  let processed = 0;
  let deadLettered = 0;
  let stopped = false;

  for (const row of rows) {
    try {
      await opts.handler(toEnvelope(row));
      await client.rpc("advance_cursor", { p_consumer: opts.consumerId, p_seq: row.log_seq });
      await client.rpc("clear_consumer_failure", { p_consumer: opts.consumerId, p_event_id: row.event_id })
        .catch(() => {/* best-effort */});
      processed++;
    } catch (e) {
      const attempts = await recordFailure(client, opts.consumerId, row.event_id, String(e));
      if (attempts >= maxAttempts) {
        await client.rpc("dead_letter_event", {
          p_event_id: row.event_id,
          p_source: opts.consumerId,
          p_type: row.type,
          p_payload: row.payload,
          p_attempts: attempts,
          p_error: String(e),
          p_envelope: row,
        }).catch(() => {/* if the RPC is absent in this env, fall through */});
        await client.rpc("advance_cursor", { p_consumer: opts.consumerId, p_seq: row.log_seq });
        deadLettered++;
        // continue past the poison event
      } else {
        stopped = true; // preserve order; retry this event next pass
        break;
      }
    }
  }

  return { processed, deadLettered, stopped };
}

async function recordFailure(
  client: RpcClient,
  consumerId: string,
  eventId: string,
  error: string,
): Promise<number> {
  const { data } = await client.rpc("record_consumer_failure", {
    p_consumer: consumerId,
    p_event_id: eventId,
    p_error: error,
  });
  return (data as number) ?? maxSafeGuard();
}

// If the failure-tracking RPC is unavailable, treat as immediately dead-letterable
// rather than retrying forever.
function maxSafeGuard(): number {
  return Number.MAX_SAFE_INTEGER;
}
