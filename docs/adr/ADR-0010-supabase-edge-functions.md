# ADR-0010: Supabase Edge Functions as API Layer

**Status:** Accepted  
**Decided:** Original decision  
**Review:** Revisit if cold-start latency becomes a customer-visible problem

## Context

The backend logic runs in Supabase Edge Functions (Deno TypeScript). This is the existing approach and partially implemented.

## Decision

Continue using Edge Functions for all server-side business logic that requires:

1. External API calls (WhatsApp, SMS, R2, webhooks).
2. Operations needing service-role access (bypass RLS for system operations).
3. Complex multi-step transactions.

Use Supabase PostgREST directly (via Supabase client) for simple CRUD with RLS.

## Why

1. Edge Functions colocate with Supabase. Low latency for DB operations.
2. Deno is secure by default and familiar enough.
3. Avoids running a separate Node.js API server.
4. Supabase handles auth, PostgREST, and function deployment as one system.

## Migration Path

If Edge Function limitations become blocking (e.g., long-running jobs, memory limits), extract those specific functions to a separate Node.js/Bun service. Do not replace the whole layer.

## Consequences

**Positive:** Simple deployment. Single platform.  
**Negative:** Cold starts. Deno ecosystem is narrower than Node. Limited to 50MB memory.
