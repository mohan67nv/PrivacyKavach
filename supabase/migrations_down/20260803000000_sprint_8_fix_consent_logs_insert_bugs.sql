-- Down-migration for supabase/migrations/20260803000000_sprint_8_fix_consent_logs_insert_bugs.sql
--
-- Deliberate no-op, same reasoning as the other bug-fix migrations in
-- this directory (20260802000000, 20260802000001): this migration fixed
-- two real correctness bugs (an AFTER trigger that made every
-- consent_logs insert silently fail to write its audit row, and a hash-
-- chain lookup that produced colliding hashes for multi-row inserts).
-- The chain_seq column it adds is technically droppable without an FK
-- issue, but doing so would reintroduce the multi-row hash-collision
-- bug -- there is no safe "undo" for either fix, so this is a documented
-- no-op rather than a script that would make consent_logs' audit trail
-- less correct.

SELECT 1; -- no-op, see comment above
