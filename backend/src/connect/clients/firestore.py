from __future__ import annotations

import logging
from collections.abc import AsyncGenerator

from fastapi import Depends
from google.cloud.firestore_v1.async_client import AsyncClient

from connect.config import Settings, get_settings

log = logging.getLogger(__name__)

_db: AsyncClient | None = None


def init_firestore(settings: Settings) -> None:
    global _db
    _db = AsyncClient(project=settings.gcp_project_id)
    log.info("firestore.client.initialized", extra={"project": settings.gcp_project_id})


def close_firestore() -> None:
    global _db
    _db = None


async def get_db(
    settings: Settings = Depends(get_settings),
) -> AsyncGenerator[AsyncClient, None]:
    if _db is None:
        init_firestore(settings)
    assert _db is not None
    yield _db
