-- ================================================================================
-- KAVACH DATABASE SCHEMA - MIGRATION 011
-- Mobile Vault RLS Policies
-- ================================================================================
-- Description: Grants Data Principals secure read-only access to their own
-- vaulted documents in the pii_inventory via their authenticated phone number.

CREATE POLICY "data_principal_vault_access" ON pii_inventory
FOR SELECT 
USING (
  data_principal_phone = (
    SELECT phone FROM auth.users WHERE id = auth.uid()
  )
);
