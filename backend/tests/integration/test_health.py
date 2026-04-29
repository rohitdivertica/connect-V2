"""Integration tests for the health endpoints.

These run the real FastAPI app in-process via TestClient — no network, no
Docker required. They exercise routing, middleware, and response serialization
end-to-end.
"""

from __future__ import annotations

import pytest
from fastapi.testclient import TestClient


@pytest.mark.integration
def test_healthz_returns_ok(client: TestClient) -> None:
    response = client.get("/healthz")
    assert response.status_code == 200
    body = response.json()
    assert body["status"] == "ok"
    assert body["service"] == "connect"


@pytest.mark.integration
def test_root_returns_landing_message(client: TestClient) -> None:
    response = client.get("/")
    assert response.status_code == 200
    assert "connect" in response.json()["message"]


@pytest.mark.integration
def test_openapi_schema_served(client: TestClient) -> None:
    """FastAPI's auto-generated OpenAPI schema should be reachable."""
    response = client.get("/openapi.json")
    assert response.status_code == 200
    schema = response.json()
    assert schema["info"]["title"] == "connect"
