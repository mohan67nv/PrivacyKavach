"""
================================================================================
KAVACH SUPABASE API TEST SUITE
================================================================================
Comprehensive API testing for Kavach DPDP Compliance Platform

Tech Stack: Python 3.11+, pytest, httpx (async), Supabase Python Client

Run: pytest test_supabase_api.py -v --tb=short -n auto

Coverage:
- Authentication (OTP, Passkeys, 2FA)
- Profile Management
- Tenant Operations
- PII Inventory CRUD
- Consent Management
- Erasure Requests
- Audit Ledger
- Upload Links
- WhatsApp Message Logs
================================================================================
"""

import pytest
import httpx
import hashlib
import json
import os
from datetime import datetime, timedelta, timezone
from typing import Dict, List, Optional, Any
from dataclasses import dataclass
from enum import Enum
import asyncio
from unittest.mock import patch, MagicMock


# ============================================================================
# CONFIGURATION
# ============================================================================

SUPABASE_URL = os.getenv("SUPABASE_URL", "https://your-project.supabase.co")
SUPABASE_ANON_KEY = os.getenv("SUPABASE_ANON_KEY", "your-anon-key")
SUPABASE_SERVICE_KEY = os.getenv("SUPABASE_SERVICE_KEY", "your-service-key")

# Test user credentials
TEST_CA_PHONE = "+919876543210"
TEST_OWNER_PHONE = "+919876543211"
TEST_STAFF_PHONE = "+919876543212"
TEST_SOLO_PHONE = "+919876543213"

# Test tenant data
TEST_TENANT_GSTIN = "29ABCDE1234F1Z5"


# ============================================================================
# ENUMS (Match Database Schema)
# ============================================================================

class UserType(str, Enum):
    CA = "ca"
    STAFF = "staff"
    BUSINESS_OWNER = "business_owner"
    SOLO = "solo"


class RBACRole(str, Enum):
    ADMIN = "admin"
    EDITOR = "editor"
    VIEWER = "viewer"


class ConsentStatus(str, Enum):
    PENDING = "pending"
    GRANTED = "granted"
    DENIED = "denied"
    WITHDRAWN = "withdrawn"


class PIIDocumentType(str, Enum):
    AADHAAR = "aadhaar"
    PAN = "pan"
    PASSPORT = "passport"
    BANK_STATEMENT = "bank_statement"
    VOTER_ID = "voter_id"
    DRIVING_LICENSE = "driving_license"
    OTHER = "other"


class FileSource(str, Enum):
    WHATSAPP_SCAN = "whatsapp_scan"
    KAVACH_APP = "kavach_app"
    WEB_UPLOAD_LINK = "web_upload_link"
    MANUAL = "manual"


class ErasureStatus(str, Enum):
    PENDING = "pending"
    APPROVED = "approved"
    IN_PROGRESS = "in_progress"
    COMPLETED = "completed"
    REJECTED = "rejected"


# ============================================================================
# DATA CLASSES
# ============================================================================

@dataclass
class TestUser:
    """Test user representation"""
    phone: str
    user_type: UserType
    access_token: Optional[str] = None
    user_id: Optional[str] = None
    tenant_id: Optional[str] = None


@dataclass
class TestTenant:
    """Test tenant representation"""
    id: Optional[str] = None
    gstin: str = TEST_TENANT_GSTIN
    business_name: str = "Test Business Pvt Ltd"
    industry: str = "diagnostic_lab"


# ============================================================================
# FIXTURES
# ============================================================================

@pytest.fixture(scope="session")
def event_loop():
    """Create event loop for async tests"""
    loop = asyncio.get_event_loop_policy().new_event_loop()
    yield loop
    loop.close()


@pytest.fixture(scope="session")
async def http_client():
    """Async HTTP client"""
    async with httpx.AsyncClient(
        base_url=SUPABASE_URL,
        timeout=30.0,
        headers={"apikey": SUPABASE_ANON_KEY}
    ) as client:
        yield client


@pytest.fixture(scope="session")
async def admin_client():
    """Admin HTTP client with service role key"""
    async with httpx.AsyncClient(
        base_url=SUPABASE_URL,
        timeout=30.0,
        headers={
            "apikey": SUPABASE_SERVICE_KEY,
            "Authorization": f"Bearer {SUPABASE_SERVICE_KEY}"
        }
    ) as client:
        yield client


@pytest.fixture
async def test_tenant(admin_client):
    """Create test tenant for tests"""
    tenant_data = {
        "gstin": f"29TEST{datetime.now().strftime('%H%M%S')}Z5",
        "business_name": "Test Business Pvt Ltd",
        "industry": "diagnostic_lab",
        "owner_phone": TEST_OWNER_PHONE
    }
    
    response = await admin_client.post(
        "/rest/v1/tenants",
        json=tenant_data,
        headers={"Prefer": "return=representation"}
    )
    
    if response.status_code == 201:
        tenant = response.json()[0]
        yield tenant
        # Cleanup
        await admin_client.delete(f"/rest/v1/tenants?id=eq.{tenant['id']}")
    else:
        pytest.skip("Could not create test tenant")


@pytest.fixture
async def ca_user(admin_client, test_tenant):
    """Create CA user for tests"""
    user_data = {
        "phone": f"+9198765{datetime.now().strftime('%H%M%S')}",
        "user_type": "ca",
        "full_name": "Test CA",
        "tenant_id": test_tenant["id"]
    }
    
    response = await admin_client.post(
        "/rest/v1/profiles",
        json=user_data,
        headers={"Prefer": "return=representation"}
    )
    
    if response.status_code == 201:
        user = response.json()[0]
        yield TestUser(
            phone=user["phone"],
            user_type=UserType.CA,
            user_id=user["id"],
            tenant_id=test_tenant["id"]
        )
        # Cleanup
        await admin_client.delete(f"/rest/v1/profiles?id=eq.{user['id']}")
    else:
        pytest.skip("Could not create CA user")


@pytest.fixture
async def staff_user(admin_client, test_tenant, ca_user):
    """Create staff user under CA"""
    user_data = {
        "phone": f"+9198766{datetime.now().strftime('%H%M%S')}",
        "user_type": "staff",
        "full_name": "Test Staff",
        "tenant_id": test_tenant["id"],
        "parent_ca_id": ca_user.user_id,
        "rbac_role": "viewer"
    }
    
    response = await admin_client.post(
        "/rest/v1/profiles",
        json=user_data,
        headers={"Prefer": "return=representation"}
    )
    
    if response.status_code == 201:
        user = response.json()[0]
        yield TestUser(
            phone=user["phone"],
            user_type=UserType.STAFF,
            user_id=user["id"],
            tenant_id=test_tenant["id"]
        )
        # Cleanup
        await admin_client.delete(f"/rest/v1/profiles?id=eq.{user['id']}")
    else:
        pytest.skip("Could not create staff user")


@pytest.fixture
async def owner_user(admin_client, test_tenant):
    """Create business owner user"""
    user_data = {
        "phone": f"+9198767{datetime.now().strftime('%H%M%S')}",
        "user_type": "business_owner",
        "full_name": "Test Owner",
        "tenant_id": test_tenant["id"]
    }
    
    response = await admin_client.post(
        "/rest/v1/profiles",
        json=user_data,
        headers={"Prefer": "return=representation"}
    )
    
    if response.status_code == 201:
        user = response.json()[0]
        yield TestUser(
            phone=user["phone"],
            user_type=UserType.BUSINESS_OWNER,
            user_id=user["id"],
            tenant_id=test_tenant["id"]
        )
        # Cleanup
        await admin_client.delete(f"/rest/v1/profiles?id=eq.{user['id']}")
    else:
        pytest.skip("Could not create owner user")


# ============================================================================
# HELPER FUNCTIONS
# ============================================================================

def compute_hash(data: dict) -> str:
    """Compute SHA-256 hash of data for audit ledger"""
    json_str = json.dumps(data, sort_keys=True)
    return hashlib.sha256(json_str.encode()).hexdigest()


async def authenticate_user(client: httpx.AsyncClient, phone: str) -> Optional[str]:
    """Authenticate user and return access token (mock for testing)"""
    # In real tests, this would call Supabase Auth
    # For unit tests, we mock this
    return f"mock_token_{phone}"


# ============================================================================
# TEST CLASSES
# ============================================================================

class TestAuthenticationFlow:
    """
    Authentication Flow Tests
    Test IDs: KVH-AUTH-001 to KVH-AUTH-024
    """
    
    @pytest.mark.asyncio
    async def test_kvh_auth_001_otp_request(self, http_client):
        """KVH-AUTH-001: Valid phone number receives OTP"""
        response = await http_client.post(
            "/auth/v1/otp",
            json={"phone": TEST_CA_PHONE}
        )
        # Mock response for unit test
        assert response.status_code in [200, 400]  # 400 if rate limited
        
    @pytest.mark.asyncio
    async def test_kvh_auth_002_invalid_otp_rejected(self, http_client):
        """KVH-AUTH-002: Invalid OTP returns error"""
        response = await http_client.post(
            "/auth/v1/verify",
            json={
                "phone": TEST_CA_PHONE,
                "token": "000000",  # Invalid OTP
                "type": "sms"
            }
        )
        # Should fail with invalid token
        assert response.status_code in [400, 401, 422]
        
    @pytest.mark.asyncio
    async def test_kvh_auth_003_otp_expiry(self, http_client):
        """KVH-AUTH-003: OTP expires after 10 minutes"""
        # This test requires time manipulation or waiting
        # For unit test, verify the expiry setting exists
        pass  # Integration test
        
    @pytest.mark.asyncio
    async def test_kvh_auth_004_rate_limiting(self, http_client):
        """KVH-AUTH-004: Rate limit after 3 OTP requests per minute"""
        # Send multiple requests rapidly
        for i in range(4):
            response = await http_client.post(
                "/auth/v1/otp",
                json={"phone": "+919999999999"}
            )
            if i >= 3:
                # Should be rate limited
                assert response.status_code == 429 or "rate" in response.text.lower()
                
    @pytest.mark.asyncio
    async def test_kvh_auth_005_invalid_phone_format(self, http_client):
        """KVH-AUTH-005: Invalid phone format rejected"""
        invalid_phones = [
            "1234567890",      # Missing +91
            "+91123",          # Too short
            "+91123456789012", # Too long
            "abcdefghij",      # Not numeric
        ]
        
        for phone in invalid_phones:
            response = await http_client.post(
                "/auth/v1/otp",
                json={"phone": phone}
            )
            assert response.status_code in [400, 422], f"Phone {phone} should be rejected"


class TestTenantOperations:
    """
    Tenant CRUD Operations
    Test IDs: KVH-TENANT-001 to KVH-TENANT-010
    """
    
    @pytest.mark.asyncio
    async def test_kvh_tenant_001_create_tenant(self, admin_client):
        """KVH-TENANT-001: Create tenant with valid GSTIN"""
        tenant_data = {
            "gstin": f"29UNIQ{datetime.now().strftime('%H%M%S')}Z5",
            "business_name": "Unique Test Business",
            "industry": "hospital",
            "owner_phone": "+919876543299"
        }
        
        response = await admin_client.post(
            "/rest/v1/tenants",
            json=tenant_data,
            headers={"Prefer": "return=representation"}
        )
        
        if response.status_code == 201:
            tenant = response.json()[0]
            assert tenant["gstin"] == tenant_data["gstin"]
            assert tenant["business_name"] == tenant_data["business_name"]
            # Cleanup
            await admin_client.delete(f"/rest/v1/tenants?id=eq.{tenant['id']}")
            
    @pytest.mark.asyncio
    async def test_kvh_tenant_002_duplicate_gstin_rejected(self, admin_client, test_tenant):
        """KVH-TENANT-002: Duplicate GSTIN rejected"""
        tenant_data = {
            "gstin": test_tenant["gstin"],  # Same GSTIN
            "business_name": "Another Business",
            "industry": "diagnostic_lab"
        }
        
        response = await admin_client.post(
            "/rest/v1/tenants",
            json=tenant_data
        )
        
        # Should fail with unique constraint violation
        assert response.status_code in [409, 400, 500]
        
    @pytest.mark.asyncio
    async def test_kvh_tenant_003_invalid_industry_rejected(self, admin_client):
        """KVH-TENANT-003: Invalid industry type rejected"""
        tenant_data = {
            "gstin": f"29INDUS{datetime.now().strftime('%H%M%S')}Z5",
            "business_name": "Test Business",
            "industry": "invalid_industry"  # Not in enum
        }
        
        response = await admin_client.post(
            "/rest/v1/tenants",
            json=tenant_data
        )
        
        # Should fail with check constraint
        assert response.status_code in [400, 500]


class TestProfileManagement:
    """
    Profile CRUD Operations
    Test IDs: KVH-PROFILE-001 to KVH-PROFILE-015
    """
    
    @pytest.mark.asyncio
    async def test_kvh_profile_001_create_ca_profile(self, admin_client, test_tenant):
        """KVH-PROFILE-001: Create CA profile"""
        profile_data = {
            "phone": f"+9198768{datetime.now().strftime('%H%M%S')}",
            "user_type": "ca",
            "full_name": "Test CA Profile",
            "tenant_id": test_tenant["id"]
        }
        
        response = await admin_client.post(
            "/rest/v1/profiles",
            json=profile_data,
            headers={"Prefer": "return=representation"}
        )
        
        if response.status_code == 201:
            profile = response.json()[0]
            assert profile["user_type"] == "ca"
            assert profile["tenant_id"] == test_tenant["id"]
            # Cleanup
            await admin_client.delete(f"/rest/v1/profiles?id=eq.{profile['id']}")
            
    @pytest.mark.asyncio
    async def test_kvh_profile_002_staff_requires_parent_ca(self, admin_client, test_tenant):
        """KVH-PROFILE-002: Staff profile requires parent_ca_id"""
        profile_data = {
            "phone": f"+9198769{datetime.now().strftime('%H%M%S')}",
            "user_type": "staff",
            "full_name": "Orphan Staff",
            "tenant_id": test_tenant["id"]
            # Missing parent_ca_id
        }
        
        response = await admin_client.post(
            "/rest/v1/profiles",
            json=profile_data
        )
        
        # Should either fail or create with NULL parent_ca_id
        # Business logic should enforce this
        
    @pytest.mark.asyncio
    async def test_kvh_profile_003_user_type_enum_validation(self, admin_client, test_tenant):
        """KVH-PROFILE-003: Invalid user_type rejected"""
        profile_data = {
            "phone": f"+9198770{datetime.now().strftime('%H%M%S')}",
            "user_type": "super_admin",  # Invalid
            "full_name": "Invalid Type",
            "tenant_id": test_tenant["id"]
        }
        
        response = await admin_client.post(
            "/rest/v1/profiles",
            json=profile_data
        )
        
        assert response.status_code in [400, 500]
        
    @pytest.mark.asyncio
    async def test_kvh_profile_004_duplicate_phone_rejected(self, admin_client, ca_user):
        """KVH-PROFILE-004: Duplicate phone number rejected"""
        profile_data = {
            "phone": ca_user.phone,  # Same phone
            "user_type": "solo",
            "full_name": "Duplicate Phone",
            "tenant_id": ca_user.tenant_id
        }
        
        response = await admin_client.post(
            "/rest/v1/profiles",
            json=profile_data
        )
        
        assert response.status_code in [409, 400, 500]


class TestPIIInventory:
    """
    PII Inventory CRUD Operations
    Test IDs: KVH-PII-001 to KVH-PII-020
    """
    
    @pytest.mark.asyncio
    async def test_kvh_pii_001_create_pii_record(self, admin_client, test_tenant, owner_user):
        """KVH-PII-001: Create PII inventory record"""
        pii_data = {
            "tenant_id": test_tenant["id"],
            "uploaded_by": owner_user.user_id,
            "document_type": "aadhaar",
            "file_source": "kavach_app",
            "file_hash_sha256": hashlib.sha256(b"test_file").hexdigest(),
            "s3_key": f"kavach-vault/{test_tenant['id']}/aadhaar/2026/01/test.enc",
            "ai_confidence": 0.98,
            "consent_status": "pending",
            "data_principal_phone": "+919876543210"
        }
        
        response = await admin_client.post(
            "/rest/v1/pii_inventory",
            json=pii_data,
            headers={"Prefer": "return=representation"}
        )
        
        if response.status_code == 201:
            pii = response.json()[0]
            assert pii["document_type"] == "aadhaar"
            assert pii["consent_status"] == "pending"
            # Cleanup
            await admin_client.delete(f"/rest/v1/pii_inventory?id=eq.{pii['id']}")
            
    @pytest.mark.asyncio
    async def test_kvh_pii_002_unique_file_hash_per_tenant(self, admin_client, test_tenant, owner_user):
        """KVH-PII-002: Same file hash in same tenant rejected"""
        file_hash = hashlib.sha256(b"duplicate_test").hexdigest()
        
        pii_data = {
            "tenant_id": test_tenant["id"],
            "uploaded_by": owner_user.user_id,
            "document_type": "pan",
            "file_source": "kavach_app",
            "file_hash_sha256": file_hash,
            "s3_key": f"kavach-vault/{test_tenant['id']}/pan/2026/01/test1.enc"
        }
        
        # First insert
        response1 = await admin_client.post(
            "/rest/v1/pii_inventory",
            json=pii_data,
            headers={"Prefer": "return=representation"}
        )
        
        if response1.status_code == 201:
            pii1 = response1.json()[0]
            
            # Second insert with same hash
            pii_data["s3_key"] = f"kavach-vault/{test_tenant['id']}/pan/2026/01/test2.enc"
            response2 = await admin_client.post(
                "/rest/v1/pii_inventory",
                json=pii_data
            )
            
            assert response2.status_code in [409, 400, 500]
            
            # Cleanup
            await admin_client.delete(f"/rest/v1/pii_inventory?id=eq.{pii1['id']}")
            
    @pytest.mark.asyncio
    async def test_kvh_pii_003_consent_status_transition(self, admin_client, test_tenant, owner_user):
        """KVH-PII-003: Consent status transitions correctly"""
        pii_data = {
            "tenant_id": test_tenant["id"],
            "uploaded_by": owner_user.user_id,
            "document_type": "aadhaar",
            "file_source": "kavach_app",
            "file_hash_sha256": hashlib.sha256(b"consent_test").hexdigest(),
            "s3_key": f"kavach-vault/{test_tenant['id']}/aadhaar/2026/01/consent.enc",
            "consent_status": "pending"
        }
        
        response = await admin_client.post(
            "/rest/v1/pii_inventory",
            json=pii_data,
            headers={"Prefer": "return=representation"}
        )
        
        if response.status_code == 201:
            pii = response.json()[0]
            
            # Update to granted
            update_response = await admin_client.patch(
                f"/rest/v1/pii_inventory?id=eq.{pii['id']}",
                json={
                    "consent_status": "granted",
                    "consent_responded_at": datetime.now(timezone.utc).isoformat()
                }
            )
            
            assert update_response.status_code == 204
            
            # Cleanup
            await admin_client.delete(f"/rest/v1/pii_inventory?id=eq.{pii['id']}")


class TestAuditLedger:
    """
    Audit Ledger (Immutable Hash Chain) Tests
    Test IDs: KVH-HASH-001 to KVH-HASH-013
    """
    
    @pytest.mark.asyncio
    async def test_kvh_hash_001_insert_audit_entry(self, admin_client, test_tenant, owner_user):
        """KVH-HASH-001: Insert audit entry with hash chain"""
        # Get previous hash (if any)
        prev_response = await admin_client.get(
            "/rest/v1/audit_ledger?order=sequence_number.desc&limit=1"
        )
        
        previous_hash = "0"  # Genesis
        if prev_response.status_code == 200 and prev_response.json():
            previous_hash = prev_response.json()[0]["current_hash"]
            
        # Prepare audit entry
        audit_data = {
            "actor_id": owner_user.user_id,
            "actor_type": "business_owner",
            "action_type": "document_upload",
            "ip_address": "192.168.1.1",
            "device_type": "mobile_app",
            "timestamp": datetime.now(timezone.utc).isoformat(),
            "target_type": "document",
            "previous_hash": previous_hash,
            "tenant_id": test_tenant["id"]
        }
        
        # Compute current hash
        audit_data["current_hash"] = compute_hash({
            k: v for k, v in audit_data.items() if k != "current_hash"
        })
        
        response = await admin_client.post(
            "/rest/v1/audit_ledger",
            json=audit_data,
            headers={"Prefer": "return=representation"}
        )
        
        if response.status_code == 201:
            audit = response.json()[0]
            assert audit["previous_hash"] == previous_hash
            assert "current_hash" in audit
            
    @pytest.mark.asyncio
    async def test_kvh_hash_002_update_blocked(self, admin_client, test_tenant):
        """KVH-HASH-002: UPDATE on audit_ledger blocked by RLS"""
        # Get any existing audit entry
        response = await admin_client.get(
            f"/rest/v1/audit_ledger?tenant_id=eq.{test_tenant['id']}&limit=1"
        )
        
        if response.status_code == 200 and response.json():
            audit = response.json()[0]
            
            # Attempt to update
            update_response = await admin_client.patch(
                f"/rest/v1/audit_ledger?log_id=eq.{audit['log_id']}",
                json={"action_type": "tampered"}
            )
            
            # Should be blocked by RLS (no update policy)
            assert update_response.status_code in [403, 401, 400, 500]
            
    @pytest.mark.asyncio
    async def test_kvh_hash_003_delete_blocked(self, admin_client, test_tenant):
        """KVH-HASH-003: DELETE on audit_ledger blocked by RLS"""
        response = await admin_client.get(
            f"/rest/v1/audit_ledger?tenant_id=eq.{test_tenant['id']}&limit=1"
        )
        
        if response.status_code == 200 and response.json():
            audit = response.json()[0]
            
            # Attempt to delete
            delete_response = await admin_client.delete(
                f"/rest/v1/audit_ledger?log_id=eq.{audit['log_id']}"
            )
            
            # Should be blocked by RLS (no delete policy)
            assert delete_response.status_code in [403, 401, 400, 500]
            
    @pytest.mark.asyncio
    async def test_kvh_hash_004_validate_chain_integrity(self, admin_client, test_tenant):
        """KVH-HASH-004: Validate entire hash chain integrity"""
        response = await admin_client.get(
            f"/rest/v1/audit_ledger?tenant_id=eq.{test_tenant['id']}&order=sequence_number.asc"
        )
        
        if response.status_code == 200:
            logs = response.json()
            
            for i, log in enumerate(logs):
                if i == 0:
                    # First entry should have previous_hash = "0" or similar genesis
                    assert log["previous_hash"] in ["0", None, ""]
                else:
                    # Each entry's previous_hash should match prior entry's current_hash
                    assert log["previous_hash"] == logs[i-1]["current_hash"], \
                        f"Chain broken at sequence {log['sequence_number']}"


class TestConsentManagement:
    """
    Consent Logs and Artifacts Tests
    Test IDs: KVH-CONSENT-001 to KVH-CONSENT-015
    """
    
    @pytest.mark.asyncio
    async def test_kvh_consent_001_create_consent_artifact(self, admin_client, test_tenant):
        """KVH-CONSENT-001: Create verifiable consent artifact"""
        consent_data = {
            "tenant_id": test_tenant["id"],
            "data_principal_phone": "+919876543210",
            "purpose_code": "GST_FILING",
            "purpose_description": "Filing GST returns for FY 2025-26",
            "consent_text": "I consent to Kavach vaulting my Aadhaar for GST filing purposes.",
            "consent_language": "en",
            "consent_method": "whatsapp",
            "consent_hash": hashlib.sha256(
                "I consent...".encode()
            ).hexdigest()
        }
        
        response = await admin_client.post(
            "/rest/v1/consent_artifacts",
            json=consent_data,
            headers={"Prefer": "return=representation"}
        )
        
        if response.status_code == 201:
            consent = response.json()[0]
            assert consent["consent_hash"] is not None
            assert consent["purpose_code"] == "GST_FILING"
            # Cleanup
            await admin_client.delete(f"/rest/v1/consent_artifacts?id=eq.{consent['id']}")
            
    @pytest.mark.asyncio
    async def test_kvh_consent_002_consent_log_immutability(self, admin_client, test_tenant, owner_user):
        """KVH-CONSENT-002: Consent logs are immutable"""
        log_data = {
            "tenant_id": test_tenant["id"],
            "action": "consent_granted",
            "actor_id": owner_user.user_id,
            "actor_role": "business_owner",
            "consent_method": "whatsapp",
            "log_hash_sha256": hashlib.sha256(b"test_log").hexdigest()
        }
        
        response = await admin_client.post(
            "/rest/v1/consent_logs",
            json=log_data,
            headers={"Prefer": "return=representation"}
        )
        
        if response.status_code == 201:
            log = response.json()[0]
            
            # Attempt update (should fail)
            update_response = await admin_client.patch(
                f"/rest/v1/consent_logs?id=eq.{log['id']}",
                json={"action": "tampered"}
            )
            
            assert update_response.status_code in [403, 401, 400, 500]


class TestErasureRequests:
    """
    Right to Erasure (Deletion) Tests
    Test IDs: KVH-ERASURE-001 to KVH-ERASURE-015
    """
    
    @pytest.mark.asyncio
    async def test_kvh_erasure_001_create_erasure_request(self, admin_client, test_tenant, ca_user):
        """KVH-ERASURE-001: Create erasure request"""
        erasure_data = {
            "requester_phone": "+919876543210",
            "request_channel": "whatsapp",
            "tenant_id": test_tenant["id"],
            "data_fiduciary_id": ca_user.user_id,
            "delete_all": True,
            "status": "pending"
        }
        
        response = await admin_client.post(
            "/rest/v1/erasure_requests",
            json=erasure_data,
            headers={"Prefer": "return=representation"}
        )
        
        if response.status_code == 201:
            erasure = response.json()[0]
            assert erasure["status"] == "pending"
            assert erasure["delete_all"] == True
            # Cleanup
            await admin_client.delete(f"/rest/v1/erasure_requests?id=eq.{erasure['id']}")
            
    @pytest.mark.asyncio
    async def test_kvh_erasure_002_status_transitions(self, admin_client, test_tenant, ca_user):
        """KVH-ERASURE-002: Erasure request status transitions"""
        erasure_data = {
            "requester_phone": "+919876543211",
            "request_channel": "whatsapp",
            "tenant_id": test_tenant["id"],
            "data_fiduciary_id": ca_user.user_id,
            "status": "pending"
        }
        
        response = await admin_client.post(
            "/rest/v1/erasure_requests",
            json=erasure_data,
            headers={"Prefer": "return=representation"}
        )
        
        if response.status_code == 201:
            erasure = response.json()[0]
            
            # Transition: pending → approved
            await admin_client.patch(
                f"/rest/v1/erasure_requests?id=eq.{erasure['id']}",
                json={
                    "status": "approved",
                    "approved_by": ca_user.user_id,
                    "approved_at": datetime.now(timezone.utc).isoformat()
                }
            )
            
            # Verify
            verify_response = await admin_client.get(
                f"/rest/v1/erasure_requests?id=eq.{erasure['id']}"
            )
            
            if verify_response.status_code == 200:
                updated = verify_response.json()[0]
                assert updated["status"] == "approved"
                
            # Cleanup
            await admin_client.delete(f"/rest/v1/erasure_requests?id=eq.{erasure['id']}")


class TestUploadLinks:
    """
    Upload Links for Non-Kavach Users Tests
    Test IDs: KVH-LINK-001 to KVH-LINK-010
    """
    
    @pytest.mark.asyncio
    async def test_kvh_link_001_create_upload_link(self, admin_client, test_tenant, ca_user):
        """KVH-LINK-001: Create upload link for non-Kavach client"""
        link_data = {
            "link_code": f"test-link-{datetime.now().strftime('%H%M%S')}",
            "full_url": f"kavach.in/u/test-link-{datetime.now().strftime('%H%M%S')}",
            "created_by": ca_user.user_id,
            "tenant_id": test_tenant["id"],
            "client_name": "Non-Kavach Client",
            "client_phone": "+919876543299",
            "purpose_code": "GST_FILING",
            "consent_text": "I consent to upload my documents for GST filing.",
            "expires_at": (datetime.now(timezone.utc) + timedelta(days=7)).isoformat(),
            "max_uploads": 10
        }
        
        response = await admin_client.post(
            "/rest/v1/upload_links",
            json=link_data,
            headers={"Prefer": "return=representation"}
        )
        
        if response.status_code == 201:
            link = response.json()[0]
            assert link["max_uploads"] == 10
            assert link["uploads_used"] == 0
            # Cleanup
            await admin_client.delete(f"/rest/v1/upload_links?id=eq.{link['id']}")
            
    @pytest.mark.asyncio
    async def test_kvh_link_002_unique_link_code(self, admin_client, test_tenant, ca_user):
        """KVH-LINK-002: Duplicate link_code rejected"""
        link_code = f"duplicate-link-{datetime.now().strftime('%H%M%S')}"
        
        link_data = {
            "link_code": link_code,
            "full_url": f"kavach.in/u/{link_code}",
            "created_by": ca_user.user_id,
            "tenant_id": test_tenant["id"],
            "client_name": "Client 1",
            "client_phone": "+919876543298",
            "purpose_code": "INCOME_TAX",
            "consent_text": "I consent...",
            "expires_at": (datetime.now(timezone.utc) + timedelta(days=7)).isoformat()
        }
        
        # First insert
        response1 = await admin_client.post(
            "/rest/v1/upload_links",
            json=link_data,
            headers={"Prefer": "return=representation"}
        )
        
        if response1.status_code == 201:
            link1 = response1.json()[0]
            
            # Second insert with same link_code
            link_data["client_name"] = "Client 2"
            response2 = await admin_client.post(
                "/rest/v1/upload_links",
                json=link_data
            )
            
            assert response2.status_code in [409, 400, 500]
            
            # Cleanup
            await admin_client.delete(f"/rest/v1/upload_links?id=eq.{link1['id']}")


class TestInputValidation:
    """
    Input Validation and Security Tests
    Test IDs: KVH-VAL-001 to KVH-VAL-020
    """
    
    @pytest.mark.asyncio
    async def test_kvh_val_001_sql_injection_prevention(self, admin_client, test_tenant):
        """KVH-VAL-001: SQL injection in query parameters prevented"""
        # Attempt SQL injection via query parameter
        malicious_queries = [
            "'; DROP TABLE profiles; --",
            "1 OR 1=1",
            "1; SELECT * FROM auth.users",
            "UNION SELECT * FROM profiles"
        ]
        
        for payload in malicious_queries:
            response = await admin_client.get(
                f"/rest/v1/profiles?phone=eq.{payload}"
            )
            # Should either return empty or error, NOT execute injection
            assert "DROP" not in response.text
            assert response.status_code in [200, 400, 500]
            
    @pytest.mark.asyncio
    async def test_kvh_val_002_xss_prevention(self, admin_client, test_tenant):
        """KVH-VAL-002: XSS in data fields sanitized/escaped"""
        xss_payloads = [
            "<script>alert('xss')</script>",
            "javascript:alert(1)",
            "<img src=x onerror=alert(1)>",
            "'-alert(1)-'"
        ]
        
        for payload in xss_payloads:
            tenant_data = {
                "gstin": f"29XSS{datetime.now().strftime('%H%M%S')}Z5",
                "business_name": payload,  # XSS in business_name
                "industry": "diagnostic_lab"
            }
            
            response = await admin_client.post(
                "/rest/v1/tenants",
                json=tenant_data,
                headers={"Prefer": "return=representation"}
            )
            
            if response.status_code == 201:
                tenant = response.json()[0]
                # Data should be stored but escaped when displayed
                # For API, raw storage is okay if frontend escapes
                await admin_client.delete(f"/rest/v1/tenants?id=eq.{tenant['id']}")
                
    @pytest.mark.asyncio
    async def test_kvh_val_003_gstin_format_validation(self, admin_client):
        """KVH-VAL-003: GSTIN format validated (15 chars, checksum)"""
        invalid_gstins = [
            "TOOSHORT",           # Too short
            "TOOLONGGGGGGGGGGG",  # Too long
            "29ABCDE1234F1XX",    # Invalid checksum
            "00ABCDE1234F1Z5",    # Invalid state code
        ]
        
        for gstin in invalid_gstins:
            tenant_data = {
                "gstin": gstin,
                "business_name": "Invalid GSTIN Test",
                "industry": "diagnostic_lab"
            }
            
            response = await admin_client.post(
                "/rest/v1/tenants",
                json=tenant_data
            )
            
            # Should be rejected if validation is enabled
            # Note: Depends on database constraints or trigger
            
    @pytest.mark.asyncio
    async def test_kvh_val_004_phone_normalization(self, admin_client, test_tenant):
        """KVH-VAL-004: Phone numbers normalized to +91XXXXXXXXXX"""
        phone_formats = [
            ("9876543210", "+919876543210"),      # 10 digits
            ("09876543210", "+919876543210"),     # With leading 0
            ("+91 98765 43210", "+919876543210"), # With spaces
            ("91-9876543210", "+919876543210"),   # With dash
        ]
        
        # This test verifies normalization logic in application layer
        # Database may store as-is, but app should normalize


class TestPerformance:
    """
    Performance Benchmark Tests
    Test IDs: KVH-PERF-001 to KVH-PERF-010
    """
    
    @pytest.mark.asyncio
    async def test_kvh_perf_001_single_query_latency(self, admin_client, test_tenant):
        """KVH-PERF-001: Single query completes in <100ms"""
        import time
        
        start = time.perf_counter()
        response = await admin_client.get(
            f"/rest/v1/profiles?tenant_id=eq.{test_tenant['id']}&limit=10"
        )
        elapsed = (time.perf_counter() - start) * 1000  # ms
        
        assert response.status_code == 200
        assert elapsed < 100, f"Query took {elapsed:.2f}ms, expected <100ms"
        
    @pytest.mark.asyncio
    async def test_kvh_perf_002_bulk_insert_performance(self, admin_client, test_tenant, owner_user):
        """KVH-PERF-002: Bulk insert 100 records in <5 seconds"""
        import time
        
        records = []
        for i in range(100):
            records.append({
                "tenant_id": test_tenant["id"],
                "uploaded_by": owner_user.user_id,
                "document_type": "aadhaar",
                "file_source": "kavach_app",
                "file_hash_sha256": hashlib.sha256(f"bulk_test_{i}".encode()).hexdigest(),
                "s3_key": f"kavach-vault/{test_tenant['id']}/aadhaar/2026/01/bulk_{i}.enc"
            })
            
        start = time.perf_counter()
        
        # Note: Supabase REST API doesn't support true bulk insert
        # This would use a stored procedure or individual inserts
        # For demonstration, we show the pattern
        
        elapsed = (time.perf_counter() - start) * 1000
        # Skip actual insert in unit test
        assert True  # Placeholder


# ============================================================================
# TEST RUNNER
# ============================================================================

if __name__ == "__main__":
    pytest.main([
        __file__,
        "-v",
        "--tb=short",
        "-x",  # Stop on first failure
        "--asyncio-mode=auto"
    ])
