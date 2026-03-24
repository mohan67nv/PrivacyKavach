import re

with open("Audit-Test/test_rls_policies.py", "r") as f:
    content = f.read()

# Replace `response.raise_for_status()` with printing
new_code = """
        if response.status_code != 201:
            print("TENANTS FAILED:", response.status_code, response.text)
        response.raise_for_status()
"""

content = content.replace("        response.raise_for_status()", new_code)

with open("Audit-Test/test_rls_policies.py", "w") as f:
    f.write(content)
