import re

with open("Audit-Test/test_rls_policies.py", "r") as f:
    content = f.read()

# Make it print the error for ANY raise_for_status on profiles
def replace_func(m):
    var_name = m.group(1)
    return f"""
        if {var_name}.status_code != 201:
            print("{var_name} FAILED:", {var_name}.status_code, {var_name}.text)
        {var_name}.raise_for_status()"""

content = re.sub(r'([a-zA-Z0-9_]+)_resp\.raise_for_status\(\)', replace_func, content)

with open("Audit-Test/test_rls_policies.py", "w") as f:
    f.write(content)
