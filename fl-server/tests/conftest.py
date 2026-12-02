import os
import sys
import tempfile

import pytest

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from server.db import Database  # noqa: E402


@pytest.fixture
def db():
    """A fresh, isolated SQLite database per test -- a real temp file
    (not :memory:) so tests exercise the exact same code path
    (Database._connect opening a file) production does."""
    fd, path = tempfile.mkstemp(suffix=".db")
    os.close(fd)
    os.unlink(path)  # Database._init_schema creates it fresh
    database = Database(path)
    yield database
    os.unlink(path)
