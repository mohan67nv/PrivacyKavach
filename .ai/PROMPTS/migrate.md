# Prompt: Database Migration

Use this prompt when writing or reviewing a database schema migration.

---

## Context to Load First

1. `docs/architecture/DATA_MODEL.md` — Target schema design.
2. `.ai/CODING_STANDARDS.md` — Migration standards.
3. `.ai/SECURITY_RULES.md` — RLS and tenant isolation.

---

## Migration Rules (Non-Negotiable)

```
□ Migration file is in supabase/migrations/ with timestamp prefix
□ Rollback comment at the top of the file
□ All new tables have: id UUID PRIMARY KEY DEFAULT gen_random_uuid()
□ All new tables have: created_at TIMESTAMPTZ DEFAULT now()
□ All tenant-scoped tables have: tenant_id UUID NOT NULL REFERENCES tenants(id)
□ All new tables have RLS ENABLED
□ All new tables have at least one RLS policy
□ All changes are ADDITIVE: no DROP COLUMN, no RENAME COLUMN on live tables
□ New status fields use TEXT CHECK (...) or named ENUMs
□ All new foreign keys have ON DELETE behavior specified
□ Indexes added for tenant_id + commonly filtered columns
□ Migration tested in staging before production
```

---

## Migration Template

```sql
-- Migration: [description]
-- Rollback: [exact SQL to undo this migration]
-- Date: YYYY-MM-DD

-- [Migration SQL here]

-- RLS
ALTER TABLE [table_name] ENABLE ROW LEVEL SECURITY;

CREATE POLICY "[table_name]_tenant_isolation" ON [table_name]
  FOR ALL USING (
    tenant_id IN (
      SELECT tenant_id FROM profiles WHERE id = auth.uid()
    )
  );

-- Indexes
CREATE INDEX IF NOT EXISTS idx_[table]_tenant ON [table_name] (tenant_id);

-- Trigger for updated_at (if table has updated_at)
CREATE TRIGGER update_[table]_updated_at
  BEFORE UPDATE ON [table_name]
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
```

---

## Post-Migration Verification

```
□ Migration applies without errors in staging
□ RLS test passes: tenant A cannot see tenant B's data
□ All relevant edge functions still work against new schema
□ No existing edge function references dropped or renamed columns
```

---

## Output Format

1. Migration SQL with rollback comment.
2. Explanation of what changed and why.
3. List of edge functions that reference affected tables (for verification).
4. RLS test cases that should pass.
