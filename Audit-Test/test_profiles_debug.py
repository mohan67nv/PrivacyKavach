import asyncio
import httpx
import os
import uuid
from datetime import datetime

async def run():
    service_role_key = os.environ["SUPABASE_SERVICE_ROLE_KEY"]
    anon_key = os.environ["SUPABASE_ANON_KEY"]
    client = httpx.AsyncClient(
        base_url="http://127.0.0.1:54321",
        headers={
            "apikey": service_role_key,
            "Authorization": f"Bearer {service_role_key}"
        }
    )
    
    # 1. Create Tenant
    tenant_data = {
        "gstin": f"29RLST0{uuid.uuid4().hex[:4]}Z5",
        "business_name": f"RLS Test Tenant Debug",
        "industry": "diagnostic_lab",
        "primary_phone": f"+91900000000{datetime.now().strftime('%S')}",
        "primary_email": f"tenantdebug_{uuid.uuid4().hex[:8]}@example.com"
    }
    
    t_resp = await client.post(
        "/rest/v1/tenants",
        json=tenant_data,
        headers={"Prefer": "return=representation"}
    )
    tenant_id = t_resp.json()[0]["id"]
    
    # 2. Create Auth User
    ca_email = f"ca1_debug_{uuid.uuid4().hex[:8]}@example.com"
    auth_resp = await client.post(
        "/auth/v1/signup",
        json={"email": ca_email, "password": "password123!"},
        headers={"apikey": anon_key}
    )
    ca_id = auth_resp.json()["user"]["id"]
    
    # 3. Create Profile
    ca_data = {
        "id": ca_id,
        "phone": f"+91987651{datetime.now().strftime('%M%S')}",
        "role": "ca_partner",
        "full_name": "CA Tenant Debug",
        "tenant_id": tenant_id,
        "email": ca_email
    }
    p_resp = await client.post(
        "/rest/v1/profiles",
        json=ca_data,
        headers={"Prefer": "return=representation"}
    )
    print("PROFILES STATUS:", p_resp.status_code)
    print("PROFILES BODY:", p_resp.text)
    
    await client.aclose()

asyncio.run(run())
