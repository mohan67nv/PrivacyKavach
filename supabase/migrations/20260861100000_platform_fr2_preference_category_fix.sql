-- =============================================================================
-- FR-2 gap fix — preference_definitions category check breaks the chain
--
-- S1.5 (`20260831000000`) defined `preference_definitions.category` with
-- CHECK (category IN ('appearance','accessibility','privacy','notification',
-- 'advanced')). S6.4 (`20260862000000_platform_s6_4_security_privacy.sql`)
-- later inserts rows with category 'security' (3 rows) and 'legal' (1 row) —
-- neither in the allowed set — so the full migration chain has been failing
-- at S6.4 ever since S6.4 shipped. Every other sprint's preference inserts
-- already fit the original five categories (verified by grepping every
-- category literal across every `preference_definitions` insert in the
-- migration tree); this is the only offending pair.
--
-- Found while locally validating an unrelated S1.2/FR-2 migration
-- (`20260865000000`) — logged in `docs/Audit/KNOWN_GAPS.md`.
-- =============================================================================

ALTER TABLE public.preference_definitions
    DROP CONSTRAINT preference_definitions_category_check;

ALTER TABLE public.preference_definitions
    ADD CONSTRAINT preference_definitions_category_check
    CHECK (category IN ('appearance','accessibility','privacy','notification','advanced','security','legal'));
