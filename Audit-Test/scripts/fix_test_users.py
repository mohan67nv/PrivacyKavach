import re

with open("Audit-Test/test_rls_policies.py", "r") as f:
    content = f.read()

new_fixture = """@pytest_asyncio.fixture(scope="function")
async def test_users(admin_client, test_tenants):
    \"\"\"Create users in each tenant for RLS testing\"\"\"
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
        "phone": f"+9198765{str(uuid.uuid4().int)[:6]}",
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
        "phone": f"+9198765{str(uuid.uuid4().int)[:6]}",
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
        "phone": f"+9198765{str(uuid.uuid4().int)[:6]}",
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
        "phone": f"+9198765{str(uuid.uuid4().int)[:6]}",
        "role": "solo_practitioner",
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
    users["tenant1"]["solo"] = UserContext(
        user_id=solo2_id,
        tenant_id=tenant2["id"],
        user_type="solo_practitioner",
        phone=solo2_data["phone"],
        access_token=solo2_token
    )
    users["tenant2"]["solo"] = users["tenant1"]["solo"]

    yield users

    # Cleanup
    for tenant_users in users.values():
        for role, ctx in tenant_users.items():
            if ctx:
                try:
                    await admin_client.delete(f"/auth/v1/admin/users/{ctx.user_id}")
                except Exception:
                    pass
"""

# Extract text before test_users
start_idx = content.find('@pytest_asyncio.fixture(scope="function")\nasync def test_users(')
# Extract text after test_users
end_match = re.search(r'    yield users\s+# Cleanup\s+for tenant_users in users\.values\(\):.*?pass\n', content[start_idx:], re.DOTALL)

if not end_match:
    # try matching the old cleanup
    end_match = re.search(r'    yield users\s+# Cleanup.*?pass\n', content[start_idx:], re.DOTALL)
if not end_match:
    # try just yield users
    end_match = re.search(r'    yield users\n', content[start_idx:], re.DOTALL)

if end_match:
    end_idx = start_idx + end_match.end()
    new_content = content[:start_idx] + new_fixture + "\n" + content[end_idx:]
    with open("Audit-Test/test_rls_policies.py", "w") as f:
        f.write(new_content)
    print("SUCCESS")
else:
    print("FAILED TO MATCH")
