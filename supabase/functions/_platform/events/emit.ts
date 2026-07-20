// =============================================================================
// Platform · Event Backbone (A2) — Producer helper (backend)
// Frozen contract: PLATFORM_FOUNDATION_ARCHITECTURE.md §A2 (ADR-0013).
//
// The ONLY sanctioned way for edge-function producers to emit a domain event.
// It calls the SECURITY DEFINER platform.emit_event() RPC, which inserts into
// the outbox. For transactional atomicity with a state change (INV-2), the
// state change and the emit must run in the SAME database transaction:
//   * SQL/RPC producers: call platform.emit_event() inside your own function's
//     transaction (or a plpgsql trigger) — the outbox row commits/rolls back
//     with your state change automatically.
//   * Edge-function producers that perform their write via a single RPC should
//     emit inside that RPC. When a producer performs multiple statements over
//     PostgREST (no shared transaction), emit from a DB function/trigger, not
//     from the client — see the ADR-0013 "atomicity" note.
//
// This helper is the thin transport wrapper; it does not itself guarantee
// atomicity across separate HTTP calls (that is a property of where you call
// emit_event, per the rules above).
// =============================================================================

import { isKnownEventType } from "../../../../packages/platform/events/catalog.ts";
import type { EmitEventInput } from "../../../../packages/platform/events/envelope.ts";

// Minimal shape of the supabase-js client we depend on (avoids a hard import).
interface RpcClient {
  rpc(
    fn: string,
    args: Record<string, unknown>,
  ): Promise<{ data: unknown; error: { message: string } | null }>;
}

/**
 * Emit an event via platform.emit_event(). Returns the new event_id.
 * Throws if the type is not in the catalog (fail-fast; the DB enforces this too).
 */
export async function emitEvent(
  client: RpcClient,
  input: EmitEventInput,
): Promise<string> {
  if (!isKnownEventType(input.type)) {
    throw new Error(
      `emitEvent: "${input.type}" is not in the Event Catalog (packages/platform/events/catalog.ts)`,
    );
  }

  const { data, error } = await client.rpc("emit_event", {
    p_type: input.type,
    p_payload: input.payload ?? {},
    p_workspace_id: input.workspaceId ?? null,
    p_org_id: input.orgId ?? null,
    p_actor_id: input.actor?.id ?? null,
    p_actor_type: input.actor?.type ?? null,
    p_subject_kind: input.subject?.kind ?? null,
    p_subject_id: input.subject?.id ?? null,
    p_lane: input.lane ?? null,
    p_idempotency_key: input.idempotencyKey ?? null,
    p_causation_id: input.causationId ?? null,
    p_correlation_id: input.correlationId ?? null,
    p_version: input.version ?? null,
    p_occurred_at: input.occurredAt ?? null,
  });

  if (error) throw new Error(`emitEvent failed: ${error.message}`);
  return data as string;
}
