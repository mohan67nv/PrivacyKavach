import re

with open("Audit-Test/test_rls_policies.py", "r") as f:
    content = f.read()

# Fix phone generation to fit in 15 chars
# Current: "phone": f"+91987651{datetime.now().strftime('%M%S')}{str(uuid.uuid4().int)[:3]}"
# Replace with: "phone": f"+9198765{str(uuid.uuid4().int)[:6]}",

content = re.sub(r'f"\+9198765\d\{datetime.now\(\).strftime\(\'%M%S\'\)\}\{str\(uuid.uuid4\(\).int\)\[:3\]\}"', r'f"+919876{str(uuid.uuid4().int)[:8]}"', content)

with open("Audit-Test/test_rls_policies.py", "w") as f:
    f.write(content)
