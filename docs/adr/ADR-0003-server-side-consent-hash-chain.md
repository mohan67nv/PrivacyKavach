# ADR-0003: Server-Side Consent Hash Chain Integrity

**Status:** Accepted  
**Decided:** 2026-07-08  
**Replaces:** Existing split client+server approach

## Context

The current code computes consent log hashes in the Flutter app (`supabase_service.dart` `createConsentLog`). The `trigger-consent-bot` Edge Function also inserts `consent_log` records without computing hashes. This creates integrity gaps.

## Decision

Consent log hash chain computation will be moved entirely server-side. A Postgres trigger computes the hash chain on every `consent_log` insert.

## Why

1. The hash chain only provides integrity guarantees if all writes go through the same hash-chain logic.
2. The mobile app can be decompiled. If it computes hashes, attackers can fake a valid-looking hash chain.
3. Server-side integrity is auditable and testable independently of any client.
4. Postgres triggers are the cleanest enforcement point.

## Implementation

```sql
CREATE OR REPLACE FUNCTION compute_consent_hash_chain()
RETURNS TRIGGER AS $$
DECLARE
  previous_hash text;
  new_hash text;
BEGIN
  SELECT log_hash_sha256 INTO previous_hash
  FROM consent_logs
  WHERE tenant_id = NEW.tenant_id
  ORDER BY created_at DESC
  LIMIT 1;

  IF previous_hash IS NULL THEN
    previous_hash := 'GENESIS';
  END IF;

  new_hash := encode(
    sha256((previous_hash || NEW.action || NEW.created_at::text)::bytea),
    'hex'
  );

  NEW.previous_log_hash := previous_hash;
  NEW.log_hash_sha256 := new_hash;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER consent_log_hash_chain
  BEFORE INSERT ON consent_logs
  FOR EACH ROW EXECUTE FUNCTION compute_consent_hash_chain();
```

## Consequences

**Positive:** Integrity is guaranteed regardless of which client writes the record.  
**Negative:** Remove hash computation from app-side code to avoid duplication.
