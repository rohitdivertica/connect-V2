"""Shared pytest fixtures.

Anything in here is auto-discovered and available to every test file.
"""

from __future__ import annotations

import sys
from collections.abc import Iterator
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

# Make `src/` importable. Mirrors what main.py does at runtime.
_BACKEND_ROOT = Path(__file__).resolve().parents[1]
_SRC_DIR = _BACKEND_ROOT / "src"
if str(_SRC_DIR) not in sys.path:
    sys.path.insert(0, str(_SRC_DIR))

from connect.app import create_app  # noqa: E402
from connect.config import get_settings  # noqa: E402


@pytest.fixture
def client() -> Iterator[TestClient]:
    """Fresh TestClient with a freshly-built app for each test."""
    # Clear the settings cache so tests that twiddle env vars see a fresh read.
    get_settings.cache_clear()
    app = create_app()
    with TestClient(app) as test_client:
        yield test_client
