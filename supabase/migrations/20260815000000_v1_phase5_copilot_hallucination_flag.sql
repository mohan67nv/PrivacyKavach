-- V1 Launch Readiness Phase 5 Story 5.2: copilot-query now runs a
-- deterministic grounding check (supabase/functions/_shared/
-- hallucination_guard.ts) on every answer before caching it, flagging
-- confident-sounding answers that had nothing real to ground them in.
-- copilot_query_cache needs to persist the result so a cache hit returns
-- the same flag a fresh call would have computed, rather than silently
-- defaulting to "not flagged".

ALTER TABLE public.copilot_query_cache
    ADD COLUMN IF NOT EXISTS flagged BOOLEAN NOT NULL DEFAULT false,
    ADD COLUMN IF NOT EXISTS flag_reasons TEXT[] NOT NULL DEFAULT '{}';
