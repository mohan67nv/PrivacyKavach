with open("Audit-Test/test_rls_policies.py", "r") as f:
    content = f.read()

old_code = """        if response.status_code == 201:
            tenants.append(response.json()[0])"""

new_code = """        if response.status_code != 201:
            raise RuntimeError(f"Tenants failed: {response.text}")
        tenants.append(response.json()[0])"""

content = content.replace(old_code, new_code)

with open("Audit-Test/test_rls_policies.py", "w") as f:
    f.write(content)
