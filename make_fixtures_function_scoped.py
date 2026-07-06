with open("Audit-Test/test_rls_policies.py", "r") as f:
    content = f.read()

# remove event_loop fixture completely
import re
content = re.sub(r'@pytest\.fixture\(scope="session"\)\ndef event_loop\(\):.*?loop\.close\(\)\n', '', content, flags=re.DOTALL)

# replace @pytest.fixture(scope="module") with @pytest_asyncio.fixture
content = content.replace('@pytest.fixture(scope="module")', '@pytest_asyncio.fixture')

with open("Audit-Test/test_rls_policies.py", "w") as f:
    f.write(content)

