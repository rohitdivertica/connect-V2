"""Health check endpoints.

`/healthz` is used by Cloud Run's startup and liveness probes.
Keep it cheap — no DB calls, no external I/O.
"""

from __future__ import annotations

from fastapi import APIRouter

from connect.config import get_settings

router = APIRouter(tags=["health"])


@router.get("/healthz")
def healthz() -> dict[str, str]:
    """Liveness probe. Returns 200 as long as the process is up."""
    settings = get_settings()
    return {
        "status": "ok",
        "service": settings.service_name,
        "environment": settings.environment,
    }


@router.get("/")
def root() -> dict[str, str]:
    """Friendly landing for humans hitting the root URL."""
    return {"message": "connect is running. See /healthz and /docs."}
