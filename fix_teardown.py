import re

with open("Audit-Test/test_rls_policies.py", "r") as f:
    content = f.read()

cleanup_code = """
    # Cleanup auth users
    for tenant_users in users.values():
        for user in tenant_users.values():
            await admin_client.delete(
                f"/auth/v1/admin/users/{user.user_id}",
                headers={"apikey": SUPABASE_SERVICE_KEY}
            )
"""

content = content.replace("    # Cleanup (if needed)\n    # The database will be rolled back if we were using transactions, but we are using actual DB here", cleanup_code)

with open("Audit-Test/test_rls_policies.py", "w") as f:
    f.write(content)
