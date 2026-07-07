import re

with open("Audit-Test/test_rls_policies.py", "r") as f:
    content = f.read()

# Replace datetime.now().strftime('%H%M%S') with uuid.uuid4().hex[:8]
content = content.replace("datetime.now().strftime('%H%M%S')", "uuid.uuid4().hex[:8]")

with open("Audit-Test/test_rls_policies.py", "w") as f:
    f.write(content)
