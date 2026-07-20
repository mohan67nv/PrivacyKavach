import asyncio
import httpx
import os
import uuid
from datetime import datetime

async def run():
    service_role_key = os.environ["SUPABASE_SERVICE_ROLE_KEY"]
    client = httpx.AsyncClient(
        base_url="http://127.0.0.1:54321",
        headers={
            "apikey": service_role_key,
            "Authorization": f"Bearer {service_role_key}"
        }
    )
    
    for i in range(5):
        tenant_data = {
            "gstin": f"29RLST0{uuid.uuid4().hex[:4]}Z5",
            "business_name": f"RLS Test Tenant 1",
            "industry": "diagnostic_lab",
            "primary_phone": f"+91900000000{datetime.now().strftime('%S')}",
            "primary_email": f"tenant0_{uuid.uuid4().hex[:8]}@example.com"
        }
        
        response = await client.post(
            "/rest/v1/tenants",
            json=tenant_data,
            headers={"Prefer": "return=representation"}
        )
        
        print("Status:", response.status_code)
        print("Body:", response.text)
        
    await client.aclose()

asyncio.run(run())
