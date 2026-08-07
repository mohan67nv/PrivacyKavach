import asyncio
import httpx
import os
import uuid
import pytest_asyncio
from datetime import datetime
import pytest

async def create_auth_user(admin_client, email: str):
    anon_key = os.environ["SUPABASE_ANON_KEY"]
    resp = await admin_client.post(
        "/auth/v1/signup",
        json={"email": email, "password": "password123!"},
        headers={"apikey": anon_key}
    )
    resp.raise_for_status()
    return resp.json()

async def run():
    service_role_key = os.environ["SUPABASE_SERVICE_ROLE_KEY"]
    admin_client = httpx.AsyncClient(
        base_url="http://127.0.0.1:54321",
        headers={
            "apikey": service_role_key,
            "Authorization": f"Bearer {service_role_key}"
        }
    )
    
    tenant_data = {
        "gstin": f"29RLST0{uuid.uuid4().hex[:4]}Z5",
        "business_name": f"RLS Test Tenant 1",
        "industry": "diagnostic_lab",
        "primary_phone": f"+91900000000{datetime.now().strftime('%S')}",
        "primary_email": f"tenant0_{uuid.uuid4().hex[:8]}@example.com"
    }
    
    t_resp = await admin_client.post(
        "/rest/v1/tenants",
        json=tenant_data,
        headers={"Prefer": "return=representation"}
    )
    tenant1 = t_resp.json()[0]

    # CA for Tenant 1
    ca1_email = f"ca1_{uuid.uuid4().hex[:8]}@example.com"
    ca1_auth = await create_auth_user(admin_client, ca1_email)
    ca1_id = ca1_auth["user"]["id"]
    
    ca1_data = {
        "id": ca1_id,
        "phone": f"+91987651{datetime.now().strftime('%M%S')}",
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
    if ca1_resp.status_code != 201:
        print("CA1 FAILED", ca1_resp.text)
        return

    # Staff for Tenant 1
    staff1_email = f"staff1_{uuid.uuid4().hex[:8]}@example.com"
    staff1_auth = await create_auth_user(admin_client, staff1_email)
    staff1_id = staff1_auth["user"]["id"]

    staff1_data = {
        "id": staff1_id,
        "phone": f"+91987652{datetime.now().strftime('%M%S')}",
        "role": "enterprise_staff",
        "full_name": "Staff Tenant 1",
        "tenant_id": tenant1["id"],
        "email": staff1_email,
        "parent_ca_id": ca1_id  # <--- staff1 needs parent_ca_id??
    }
    staff1_resp = await admin_client.post(
        "/rest/v1/profiles",
        json=staff1_data,
        headers={"Prefer": "return=representation"}
    )
    if staff1_resp.status_code != 201:
        print("STAFF1 FAILED", staff1_resp.text)
        return
        
    print("ALL SUCCESS")
    await admin_client.aclose()

asyncio.run(run())
