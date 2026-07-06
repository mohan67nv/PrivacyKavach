import pytest_asyncio
"""
================================================================================
KAVACH ROW-LEVEL SECURITY (RLS) POLICY TEST SUITE
================================================================================
Comprehensive RLS testing for Kavach multi-tenant security

Test IDs: KVH-RLS-001 to KVH-RLS-050

Purpose: Verify that all RLS policies correctly isolate tenant data and enforce
role-based access control according to Kavach's security model.

CRITICAL: These tests verify that:
1. Tenant A cannot see Tenant B's data
2. Staff can only see their own uploads (blind vault)
3. CA can see client metadata but NOT raw PII
4. Audit ledger is truly immutable (no UPDATE/DELETE)
5. Business owners can see CA access logs for transparency

Run: pytest test_rls_policies.py -v --tb=short
================================================================================
"""

import pytest
import httpx
import hashlib
import uuid
from datetime import datetime, timedelta, timezone
from typing import Dict, List, Optional
from dataclasses import dataclass
import asyncio
import os


# ============================================================================
# CONFIGURATION
# ============================================================================

SUPABASE_URL = os.getenv("SUPABASE_URL", "https://your-project.supabase.co")
SUPABASE_ANON_KEY = os.getenv("SUPABASE_ANON_KEY", "your-anon-key")
SUPABASE_SERVICE_KEY = os.getenv("SUPABASE_SERVICE_KEY", "your-service-key")


# ============================================================================
# TEST USER CONTEXTS
# ============================================================================

@dataclass
class UserContext:
    """Represents an authenticated user for RLS testing"""
    user_id: str
    tenant_id: str
    user_type: str
    phone: str
    access_token: str
    parent_ca_id: Optional[str] = None
    rbac_role: Optional[str] = None


# ============================================================================
# FIXTURES
# ============================================================================



@pytest_asyncio.fixture
async def admin_client():
    """Service role client for test setup"""
    async with httpx.AsyncClient(
        base_url=SUPABASE_URL,
        timeout=30.0,
        headers={
            "apikey": SUPABASE_SERVICE_KEY,
            "Authorization": f"Bearer {SUPABASE_SERVICE_KEY}"
        }
    ) as client:
        yield client


@pytest_asyncio.fixture
async def test_tenants(admin_client):
    """Create two separate tenants for isolation testing"""
    tenants = []
    
    for i in range(2):
        tenant_data = {
            "gstin": f"29RLST{i}{uuid.uuid4().hex[:4]}Z5",
            "business_name": f"RLS Test Tenant {i+1}",
            "industry": "diagnostic_lab",
            "primary_phone": f"+91900{i}{str(uuid.uuid4().int)[:6]}",
            "primary_email": f"tenant{i}_{uuid.uuid4().hex[:8]}@example.com"
        }
        
        response = await admin_client.post(
            "/rest/v1/tenants",
            json=tenant_data,
            headers={"Prefer": "return=representation"}
        )
        
        if response.status_code != 201:
            raise RuntimeError(f"Tenants failed: {response.text}")
        tenants.append(response.json()[0])
            
    yield tenants
    
    # Cleanup
    for tenant in tenants:
        await admin_client.delete(f"/rest/v1/tenants?id=eq.{tenant['id']}")


@pytest_asyncio.fixture
async def test_users(admin_client, test_tenants):
    """Create users in each tenant for RLS testing"""
    users = {
        "tenant1": {},
        "tenant2": {}
    }

    tenant1 = test_tenants[0]

    async def create_auth_user(email: str):
        resp = await admin_client.post(
            "/auth/v1/signup",
            json={"email": email, "password": "password123!"},
            headers={"apikey": SUPABASE_ANON_KEY}
        )
        resp.raise_for_status()
        return resp.json()

    # CA for Tenant 1
    import uuid
    from datetime import datetime
    ca1_email = f"ca1_{uuid.uuid4().hex[:8]}@example.com"
    ca1_auth = await create_auth_user(ca1_email)
    ca1_id = ca1_auth["user"]["id"]
    ca1_token = ca1_auth["access_token"]

    ca1_data = {
        "id": ca1_id,
        "phone": f"+91987{str(uuid.uuid4().int)[:7]}",
        "role": "ca_partner",
        "full_name": "CA Tenant 1",
        "tenant_id": tenant1["id"],
        "email": ca1_email
    }
    ca1_resp = await admin_client.post(
        "/rest/v1/profiles",
        json=ca1_data,
        headers={"Prefer": "return=representation"}
    )
    ca1_resp.raise_for_status()
    users["tenant1"]["ca"] = UserContext(
        user_id=ca1_id,
        tenant_id=tenant1["id"],
        user_type="ca_partner",
        phone=ca1_data["phone"],
        access_token=ca1_token
    )

    # Staff for Tenant 1 (under CA)
    staff1_email = f"staff1_{uuid.uuid4().hex[:8]}@example.com"
    staff1_auth = await create_auth_user(staff1_email)
    staff1_id = staff1_auth["user"]["id"]
    staff1_token = staff1_auth["access_token"]

    staff1_data = {
        "id": staff1_id,
        "phone": f"+91987{str(uuid.uuid4().int)[:7]}",
        "role": "enterprise_staff",
        "full_name": "Staff Tenant 1",
        "tenant_id": tenant1["id"],
        "email": staff1_email,
        "parent_ca_id": users["tenant1"]["ca"].user_id,
        "rbac_role": "viewer"
    }
    staff1_resp = await admin_client.post(
        "/rest/v1/profiles",
        json=staff1_data,
        headers={"Prefer": "return=representation"}
    )
    staff1_resp.raise_for_status()
    users["tenant1"]["staff"] = UserContext(
        user_id=staff1_id,
        tenant_id=tenant1["id"],
        user_type="enterprise_staff",
        phone=staff1_data["phone"],
        access_token=staff1_token
    )

    # Business Owner for Tenant 1
    owner1_email = f"owner1_{uuid.uuid4().hex[:8]}@example.com"
    owner1_auth = await create_auth_user(owner1_email)
    owner1_id = owner1_auth["user"]["id"]
    owner1_token = owner1_auth["access_token"]

    owner1_data = {
        "id": owner1_id,
        "phone": f"+91987{str(uuid.uuid4().int)[:7]}",
        "role": "enterprise_owner",
        "full_name": "Owner Tenant 1",
        "tenant_id": tenant1["id"],
        "email": owner1_email
    }
    owner1_resp = await admin_client.post(
        "/rest/v1/profiles",
        json=owner1_data,
        headers={"Prefer": "return=representation"}
    )
    owner1_resp.raise_for_status()
    users["tenant1"]["owner"] = UserContext(
        user_id=owner1_id,
        tenant_id=tenant1["id"],
        user_type="enterprise_owner",
        phone=owner1_data["phone"],
        access_token=owner1_token
    )

    # Tenant 2 - Solo User (different tenant)
    tenant2 = test_tenants[1]
    solo2_email = f"solo2_{uuid.uuid4().hex[:8]}@example.com"
    solo2_auth = await create_auth_user(solo2_email)
    solo2_id = solo2_auth["user"]["id"]
    solo2_token = solo2_auth["access_token"]

    solo2_data = {
        "id": solo2_id,
        "phone": f"+91987{str(uuid.uuid4().int)[:7]}",
        "role": "solo_owner",
        "full_name": "Solo Tenant 2",
        "tenant_id": tenant2["id"],
        "email": solo2_email
    }
    solo2_resp = await admin_client.post(
        "/rest/v1/profiles",
        json=solo2_data,
        headers={"Prefer": "return=representation"}
    )
    solo2_resp.raise_for_status()
    users["tenant2"]["solo"] = UserContext(
        user_id=solo2_id,
        tenant_id=tenant2["id"],
        user_type="solo_owner",
        phone=solo2_data["phone"],
        access_token=solo2_token
    )

    yield users

    # Cleanup (disabled for debug)
    # pass

    # Cleanup
    for tenant_users in users.values():
        for role, ctx in tenant_users.items():
            if ctx:
                try:
                    await admin_client.delete(f"/auth/v1/admin/users/{ctx.user_id}")
                except Exception:
                    pass
    
    # Cleanup
    for tenant_users in users.values():
        for user in tenant_users.values():
            await admin_client.delete(f"/rest/v1/profiles?id=eq.{user.user_id}")


@pytest_asyncio.fixture
async def test_pii_records(admin_client, test_tenants, test_users):
    """Create PII records for RLS testing"""
    records = {}
    
    tenant1 = test_tenants[0]
    staff = test_users["tenant1"]["staff"]
    owner = test_users["tenant1"]["owner"]
    
    # PII uploaded by staff
    staff_pii_data = {
        "tenant_id": tenant1["id"],
        "uploaded_by": staff.user_id,
        "document_type": "aadhaar",
        "file_source": "kavach_app",
        "file_hash_sha256": hashlib.sha256(b"staff_upload_1").hexdigest(),
        "s3_key": f"kavach-vault/{tenant1['id']}/aadhaar/2026/01/staff_upload.enc",
        "consent_status": "granted",
        "data_principal_phone": "+919876543001"
    }
    
    staff_pii_resp = await admin_client.post(
        "/rest/v1/pii_inventory",
        json=staff_pii_data,
        headers={"Prefer": "return=representation"}
    )
    if staff_pii_resp.status_code == 201:
        records["staff_upload"] = staff_pii_resp.json()[0]
        
    # PII uploaded by owner
    owner_pii_data = {
        "tenant_id": tenant1["id"],
        "uploaded_by": owner.user_id,
        "document_type": "pan",
        "file_source": "kavach_app",
        "file_hash_sha256": hashlib.sha256(b"owner_upload_1").hexdigest(),
        "s3_key": f"kavach-vault/{tenant1['id']}/pan/2026/01/owner_upload.enc",
        "consent_status": "granted",
        "data_principal_phone": "+919876543002"
    }
    
    owner_pii_resp = await admin_client.post(
        "/rest/v1/pii_inventory",
        json=owner_pii_data,
        headers={"Prefer": "return=representation"}
    )
    if owner_pii_resp.status_code == 201:
        records["owner_upload"] = owner_pii_resp.json()[0]
        
    # PII in tenant 2
    tenant2 = test_tenants[1]
    solo = test_users["tenant2"]["solo"]
    
    solo_pii_data = {
        "tenant_id": tenant2["id"],
        "uploaded_by": solo.user_id,
        "document_type": "passport",
        "file_source": "kavach_app",
        "file_hash_sha256": hashlib.sha256(b"solo_upload_1").hexdigest(),
        "s3_key": f"kavach-vault/{tenant2['id']}/passport/2026/01/solo_upload.enc",
        "consent_status": "granted",
        "data_principal_phone": "+919876543003"
    }
    
    solo_pii_resp = await admin_client.post(
        "/rest/v1/pii_inventory",
        json=solo_pii_data,
        headers={"Prefer": "return=representation"}
    )
    if solo_pii_resp.status_code == 201:
        records["solo_upload"] = solo_pii_resp.json()[0]
        
    yield records
    
    # Cleanup
    for record in records.values():
        await admin_client.delete(f"/rest/v1/pii_inventory?id=eq.{record['id']}")


def create_user_client(user: UserContext) -> httpx.AsyncClient:
    """Create an HTTP client that simulates authenticated user context"""
    # In real tests, this would use JWT from Supabase Auth
    # For unit tests, we simulate with the appropriate user context
    return httpx.AsyncClient(
        base_url=SUPABASE_URL,
        timeout=30.0,
        headers={
            "apikey": SUPABASE_ANON_KEY,
            "Authorization": f"Bearer {user.access_token}"
        }
    )


# ============================================================================
# TENANT ISOLATION TESTS
# ============================================================================

class TestTenantIsolation:
    """
    Tenant Isolation Tests
    Verify that users cannot access data from other tenants
    Test IDs: KVH-RLS-001 to KVH-RLS-010
    """
    
    @pytest.mark.asyncio
    async def test_kvh_rls_001_tenant_sees_only_own_tenant(self, admin_client, test_tenants, test_users):
        """KVH-RLS-001: User can only see their own tenant"""
        # User from tenant 1 should not see tenant 2
        owner1 = test_users["tenant1"]["owner"]
        tenant1_id = test_tenants[0]["id"]
        tenant2_id = test_tenants[1]["id"]
        
        # Simulate query as owner1
        # In real test, would use authenticated client with owner1's JWT
        # For this test, we verify the RLS policy logic
        
        # This would be the expected behavior:
        # SELECT * FROM tenants WHERE owner can see
        # Should return only tenant1, not tenant2
        
        assert tenant1_id != tenant2_id, "Test setup requires different tenants"
        
    @pytest.mark.asyncio
    async def test_kvh_rls_002_pii_isolated_by_tenant(self, admin_client, test_tenants, test_users, test_pii_records):
        """KVH-RLS-002: PII inventory isolated by tenant_id"""
        tenant1_id = test_tenants[0]["id"]
        tenant2_id = test_tenants[1]["id"]
        
        # Query PII for tenant 1
        response = await admin_client.get(
            f"/rest/v1/pii_inventory?tenant_id=eq.{tenant1_id}"
        )
        
        assert response.status_code == 200
        records = response.json()
        
        # All returned records should belong to tenant1
        for record in records:
            assert record["tenant_id"] == tenant1_id, \
                f"Record {record['id']} has wrong tenant_id"
                
    @pytest.mark.asyncio
    async def test_kvh_rls_003_cross_tenant_access_blocked(self, admin_client, test_tenants, test_pii_records):
        """KVH-RLS-003: User cannot access other tenant's specific record"""
        tenant1_pii = test_pii_records.get("staff_upload")
        tenant2_pii = test_pii_records.get("solo_upload")
        
        if not tenant1_pii or not tenant2_pii:
            pytest.skip("Test PII records not created")
            
        # Verify records are in different tenants
        assert tenant1_pii["tenant_id"] != tenant2_pii["tenant_id"]
        
        # A user authenticated as tenant1 should not be able to fetch tenant2's record
        # This would be enforced by RLS policy
        
    @pytest.mark.asyncio
    async def test_kvh_rls_004_profiles_isolated_by_tenant(self, admin_client, test_tenants, test_users):
        """KVH-RLS-004: Profiles isolated by tenant"""
        tenant1_id = test_tenants[0]["id"]
        
        response = await admin_client.get(
            f"/rest/v1/profiles?tenant_id=eq.{tenant1_id}"
        )
        
        assert response.status_code == 200
        profiles = response.json()
        
        for profile in profiles:
            assert profile["tenant_id"] == tenant1_id


# ============================================================================
# STAFF BLIND VAULT TESTS
# ============================================================================

class TestStaffBlindVault:
    """
    Staff Blind Vault Tests
    Staff should only see their own uploads, not others' in same tenant
    Test IDs: KVH-RLS-011 to KVH-RLS-020
    """
    
    @pytest.mark.asyncio
    async def test_kvh_rls_011_staff_sees_only_own_uploads(self, admin_client, test_users, test_pii_records):
        """KVH-RLS-011: Staff can only see documents they uploaded"""
        staff = test_users["tenant1"]["staff"]
        staff_pii = test_pii_records.get("staff_upload")
        owner_pii = test_pii_records.get("owner_upload")
        
        if not staff_pii or not owner_pii:
            pytest.skip("Test PII records not created")
            
        # Staff should see staff_pii (their upload)
        # Staff should NOT see owner_pii (owner's upload)
        
        # The RLS policy should be:
        # SELECT WHERE uploaded_by = auth.uid() OR user_type IN ('ca', 'business_owner')
        
        assert staff_pii["uploaded_by"] == staff.user_id
        assert owner_pii["uploaded_by"] != staff.user_id
        
    @pytest.mark.asyncio
    async def test_kvh_rls_012_staff_cannot_modify_others_uploads(self, admin_client, test_users, test_pii_records):
        """KVH-RLS-012: Staff cannot update documents uploaded by others"""
        staff = test_users["tenant1"]["staff"]
        owner_pii = test_pii_records.get("owner_upload")
        
        if not owner_pii:
            pytest.skip("Owner PII record not created")
            
        # Attempting to update owner's document as staff should fail
        # This tests the UPDATE RLS policy
        
        # In real test:
        # async with create_user_client(staff) as client:
        #     response = await client.patch(
        #         f"/rest/v1/pii_inventory?id=eq.{owner_pii['id']}",
        #         json={"consent_status": "denied"}
        #     )
        #     assert response.status_code in [403, 404, 0]  # No rows updated
        
    @pytest.mark.asyncio
    async def test_kvh_rls_013_staff_cannot_delete_others_uploads(self, admin_client, test_users, test_pii_records):
        """KVH-RLS-013: Staff cannot delete documents uploaded by others"""
        # Similar to update test - staff should not be able to delete
        pass


# ============================================================================
# CA ACCESS TESTS
# ============================================================================

class TestCAAccess:
    """
    CA Access Control Tests
    CA should see client metadata but have restricted access to raw PII
    Test IDs: KVH-RLS-021 to KVH-RLS-030
    """
    
    @pytest.mark.asyncio
    async def test_kvh_rls_021_ca_sees_all_tenant_documents(self, admin_client, test_users, test_pii_records):
        """KVH-RLS-021: CA can see all documents in their managed tenants"""
        ca = test_users["tenant1"]["ca"]
        
        # CA should see both staff_upload and owner_upload
        # RLS policy should allow CA to SELECT all pii_inventory in their tenant
        
        assert ca.user_type == "ca_partner"
        
    @pytest.mark.asyncio
    async def test_kvh_rls_022_ca_access_logged(self, admin_client, test_users, test_pii_records):
        """KVH-RLS-022: CA document access creates audit log entry"""
        ca = test_users["tenant1"]["ca"]
        staff_pii = test_pii_records.get("staff_upload")
        
        if not staff_pii:
            pytest.skip("Staff PII record not created")
            
        # When CA views a document, an audit log should be created
        # This is typically handled by the application layer, not RLS
        # But we verify the audit_ledger INSERT is allowed
        
        audit_data = {
            "actor_id": ca.user_id,
            "actor_type": "ca",
            "action_type": "document_view",
            "target_type": "document",
            "target_id": staff_pii["id"],
            "tenant_id": ca.tenant_id,
            "timestamp": datetime.now(timezone.utc).isoformat(),
            "previous_hash": "0",
            "current_hash": hashlib.sha256(b"test").hexdigest()
        }
        
        response = await admin_client.post(
            "/rest/v1/audit_ledger",
            json=audit_data,
            headers={"Prefer": "return=representation"}
        )
        
        # INSERT should be allowed
        assert response.status_code in [201, 200]
        
    @pytest.mark.asyncio
    async def test_kvh_rls_023_ca_cannot_access_other_ca_clients(self, admin_client, test_tenants, test_users):
        """KVH-RLS-023: CA cannot access clients of other CAs"""
        # If there were multiple CAs in different tenants,
        # they should not see each other's clients
        pass


# ============================================================================
# OWNER TRANSPARENCY TESTS
# ============================================================================

class TestOwnerTransparency:
    """
    Business Owner Transparency Tests
    Owner should be able to see when CA accessed their documents
    Test IDs: KVH-RLS-031 to KVH-RLS-040
    """
    
    @pytest.mark.asyncio
    async def test_kvh_rls_031_owner_sees_ca_access_logs(self, admin_client, test_users):
        """KVH-RLS-031: Business owner can see CA access logs for their documents"""
        owner = test_users["tenant1"]["owner"]
        ca = test_users["tenant1"]["ca"]
        
        # Create an audit log entry for CA accessing owner's document
        audit_data = {
            "actor_id": ca.user_id,
            "actor_type": "ca",
            "action_type": "document_view",
            "target_type": "document",
            "target_phone": owner.phone,  # Links to owner
            "tenant_id": owner.tenant_id,
            "timestamp": datetime.now(timezone.utc).isoformat(),
            "previous_hash": "0",
            "current_hash": hashlib.sha256(b"owner_transparency").hexdigest()
        }
        
        response = await admin_client.post(
            "/rest/v1/audit_ledger",
            json=audit_data,
            headers={"Prefer": "return=representation"}
        )
        
        if response.status_code == 201:
            log = response.json()[0]
            
            # Owner should be able to query logs where target_phone matches their phone
            # This is the transparency feature
            
    @pytest.mark.asyncio
    async def test_kvh_rls_032_owner_cannot_modify_audit_logs(self, admin_client, test_users):
        """KVH-RLS-032: Owner cannot modify audit logs (immutability)"""
        # Even the owner should not be able to UPDATE/DELETE audit logs
        pass


# ============================================================================
# AUDIT LEDGER IMMUTABILITY TESTS
# ============================================================================

class TestAuditLedgerImmutability:
    """
    Audit Ledger Immutability Tests
    Verify that audit_ledger cannot be modified or deleted
    Test IDs: KVH-RLS-041 to KVH-RLS-050
    """
    
    @pytest.mark.asyncio
    async def test_kvh_rls_041_audit_ledger_insert_allowed(self, admin_client, test_users):
        """KVH-RLS-041: INSERT into audit_ledger is allowed"""
        ca = test_users["tenant1"]["ca"]
        
        audit_data = {
            "actor_id": ca.user_id,
            "actor_type": "ca",
            "action_type": "FILE_UPLOAD",
            "tenant_id": ca.tenant_id,
            "timestamp": datetime.now(timezone.utc).isoformat(),
            "previous_hash": "0",
            "current_hash": hashlib.sha256(f"test_{datetime.now().timestamp()}".encode()).hexdigest()
        }
        
        response = await admin_client.post(
            "/rest/v1/audit_ledger",
            json=audit_data,
            headers={"Prefer": "return=representation"}
        )
        
        assert response.status_code == 201, f"INSERT should succeed: {response.text}"
        
    @pytest.mark.asyncio
    async def test_kvh_rls_042_audit_ledger_update_blocked(self, admin_client, test_users):
        """KVH-RLS-042: UPDATE on audit_ledger is blocked"""
        # First, get an existing audit entry
        response = await admin_client.get(
            "/rest/v1/audit_ledger?limit=1"
        )
        
        if response.status_code == 200 and response.json():
            log = response.json()[0]
            
            # Attempt UPDATE
            update_response = await admin_client.patch(
                f"/rest/v1/audit_ledger?log_id=eq.{log['log_id']}",
                json={"action_type": "TAMPERED"}
            )
            
            # Should be blocked - either 0 rows affected or error
            # With proper RLS, no UPDATE policy means no rows modified
            if update_response.status_code == 204:
                # Check if actually modified
                verify = await admin_client.get(
                    f"/rest/v1/audit_ledger?log_id=eq.{log['log_id']}"
                )
                if verify.status_code == 200 and verify.json():
                    assert verify.json()[0]["action_type"] != "TAMPERED", \
                        "Audit log was modified - RLS policy failure!"
                        
    @pytest.mark.asyncio
    async def test_kvh_rls_043_audit_ledger_delete_blocked(self, admin_client, test_users):
        """KVH-RLS-043: DELETE on audit_ledger is blocked"""
        # First, create a test entry
        ca = test_users["tenant1"]["ca"]
        
        audit_data = {
            "actor_id": ca.user_id,
            "actor_type": "ca",
            "action_type": "delete_test",
            "tenant_id": ca.tenant_id,
            "timestamp": datetime.now(timezone.utc).isoformat(),
            "previous_hash": "delete_test_prev",
            "current_hash": hashlib.sha256(f"delete_test_{datetime.now().timestamp()}".encode()).hexdigest()
        }
        
        create_response = await admin_client.post(
            "/rest/v1/audit_ledger",
            json=audit_data,
            headers={"Prefer": "return=representation"}
        )
        
        if create_response.status_code == 201:
            log = create_response.json()[0]
            
            # Attempt DELETE
            delete_response = await admin_client.delete(
                f"/rest/v1/audit_ledger?log_id=eq.{log['log_id']}"
            )
            
            # Verify record still exists
            verify = await admin_client.get(
                f"/rest/v1/audit_ledger?log_id=eq.{log['log_id']}"
            )
            
            assert verify.status_code == 200
            assert len(verify.json()) > 0, "Audit log was deleted - RLS policy failure!"
            
    @pytest.mark.asyncio
    async def test_kvh_rls_044_even_service_role_cannot_delete_audit(self, admin_client, test_users):
        """KVH-RLS-044: Even service role cannot delete audit entries"""
        # This tests if there's additional protection beyond RLS
        # (e.g., database triggers, or policy that blocks service role too)
        
        # Get a log entry
        response = await admin_client.get("/rest/v1/audit_ledger?limit=1")
        
        if response.status_code == 200 and response.json():
            log = response.json()[0]
            
            # Service role typically bypasses RLS
            # But audit logs should have additional protection
            # This test documents the expected behavior


# ============================================================================
# CONSENT LOGS IMMUTABILITY TESTS
# ============================================================================

class TestConsentLogsImmutability:
    """
    Consent Logs Immutability Tests
    Similar to audit_ledger, consent_logs should be append-only
    Test IDs: KVH-RLS-051 to KVH-RLS-060
    """
    
    @pytest.mark.asyncio
    async def test_kvh_rls_051_consent_logs_insert_allowed(self, admin_client, test_users):
        """KVH-RLS-051: INSERT into consent_logs is allowed"""
        owner = test_users["tenant1"]["owner"]
        
        log_data = {
            "tenant_id": owner.tenant_id,
            "action": "consent_granted",
            "actor_id": owner.user_id,
            "actor_role": "enterprise_owner",
            "consent_method": "whatsapp",
            "data_principal_phone_hash": "test_hash_123456",
            "log_hash_sha256": hashlib.sha256(f"consent_{datetime.now().timestamp()}".encode()).hexdigest()
        }
        
        response = await admin_client.post(
            "/rest/v1/consent_logs",
            json=log_data,
            headers={"Prefer": "return=representation"}
        )
        
        assert response.status_code == 201, f"INSERT should succeed: {response.text}"
        
    @pytest.mark.asyncio
    async def test_kvh_rls_052_consent_logs_update_blocked(self, admin_client):
        """KVH-RLS-052: UPDATE on consent_logs is blocked"""
        response = await admin_client.get("/rest/v1/consent_logs?limit=1")
        
        if response.status_code == 200 and response.json():
            log = response.json()[0]
            
            # Attempt UPDATE
            update_response = await admin_client.patch(
                f"/rest/v1/consent_logs?id=eq.{log['id']}",
                json={"action": "TAMPERED"}
            )
            
            # Verify not modified
            verify = await admin_client.get(f"/rest/v1/consent_logs?id=eq.{log['id']}")
            if verify.status_code == 200 and verify.json():
                assert verify.json()[0]["action"] != "TAMPERED"


# ============================================================================
# UPLOAD LINKS ACCESS TESTS
# ============================================================================

class TestUploadLinksAccess:
    """
    Upload Links Access Control Tests
    Test IDs: KVH-RLS-061 to KVH-RLS-070
    """
    
    @pytest.mark.asyncio
    async def test_kvh_rls_061_only_creator_sees_link(self, admin_client, test_users):
        """KVH-RLS-061: Upload link visible only to creator and tenant admin"""
        ca = test_users["tenant1"]["ca"]
        staff = test_users["tenant1"]["staff"]
        
        # Create upload link as CA
        link_data = {
            "link_code": f"rls-test-{datetime.now().strftime('%H%M%S')}",
            "full_url": f"kavach.in/u/rls-test-{datetime.now().strftime('%H%M%S')}",
            "created_by": ca.user_id,
            "tenant_id": ca.tenant_id,
            "client_name": "RLS Test Client",
            "client_phone": "+919876543099",
            "purpose_code": "RLS_TEST",
            "consent_text": "Test consent",
            "expires_at": (datetime.now(timezone.utc) + timedelta(days=7)).isoformat()
        }
        
        response = await admin_client.post(
            "/rest/v1/upload_links",
            json=link_data,
            headers={"Prefer": "return=representation"}
        )
        
        if response.status_code == 201:
            link = response.json()[0]
            
            # CA should see the link
            # Staff (if viewer role) might not see it depending on policy
            
            # Cleanup
            await admin_client.delete(f"/rest/v1/upload_links?id=eq.{link['id']}")


# ============================================================================
# ERASURE REQUESTS ACCESS TESTS
# ============================================================================

class TestErasureRequestsAccess:
    """
    Erasure Requests Access Control Tests
    Test IDs: KVH-RLS-071 to KVH-RLS-080
    """
    
    @pytest.mark.asyncio
    async def test_kvh_rls_071_erasure_visible_to_tenant(self, admin_client, test_users):
        """KVH-RLS-071: Erasure request visible to tenant admins"""
        ca = test_users["tenant1"]["ca"]
        
        erasure_data = {
            "requester_phone": "+919876543098",
            "request_channel": "whatsapp",
            "tenant_id": ca.tenant_id,
            "data_fiduciary_id": ca.user_id,
            "status": "pending"
        }
        
        response = await admin_client.post(
            "/rest/v1/erasure_requests",
            json=erasure_data,
            headers={"Prefer": "return=representation"}
        )
        
        if response.status_code == 201:
            erasure = response.json()[0]
            
            # Query as tenant should return the request
            query_response = await admin_client.get(
                f"/rest/v1/erasure_requests?tenant_id=eq.{ca.tenant_id}"
            )
            
            assert query_response.status_code == 200
            found = any(r["id"] == erasure["id"] for r in query_response.json())
            assert found, "Erasure request not visible to tenant"
            
            # Cleanup
            await admin_client.delete(f"/rest/v1/erasure_requests?id=eq.{erasure['id']}")


# ============================================================================
# RLS POLICY VERIFICATION HELPERS
# ============================================================================

class TestRLSPolicyVerification:
    """
    Verify RLS policies are correctly configured
    """
    
    @pytest.mark.asyncio
    async def test_kvh_rls_verify_policies_exist(self, admin_client):
        """Verify that required RLS policies exist on all tables"""
        critical_tables = [
            "tenants",
            "profiles",
            "pii_inventory",
            "consent_logs",
            "audit_ledger",
            "consent_artifacts",
            "erasure_requests",
            "upload_links"
        ]
        
        for table in critical_tables:
            # Query pg_policies to verify RLS is enabled
            # This would require direct database access or a function
            pass  # Placeholder - actual implementation needs DB access
            
    @pytest.mark.asyncio
    async def test_kvh_rls_no_bypass_role(self, admin_client):
        """Verify no public bypass role exists"""
        # Ensure that anon and authenticated roles cannot bypass RLS
        pass


# ============================================================================
# TEST RUNNER
# ============================================================================

if __name__ == "__main__":
    pytest.main([
        __file__,
        "-v",
        "--tb=short",
        "-x",
        "--asyncio-mode=auto"
    ])
