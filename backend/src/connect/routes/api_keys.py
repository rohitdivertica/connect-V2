from __future__ import annotations

import logging

from fastapi import APIRouter, Depends, HTTPException, status
from google.cloud.firestore_v1.async_client import AsyncClient
from pydantic import BaseModel

from connect.auth import AuthenticatedUser, require_user
from connect.clients.firestore import get_db
from connect.services.api_keys import generate_api_key, invalidate_api_key, list_api_keys
from connect.services.service_accounts import get_service_account_by_org

log = logging.getLogger(__name__)
router = APIRouter(prefix="/v1/api-keys", tags=["api-keys"])


class ApiKeyResponse(BaseModel):
    id: str
    expires_at: int
    created_at: int


class GenerateApiKeyResponse(BaseModel):
    key: str
    id: str
    expires_at: int


async def _require_sa(user: AuthenticatedUser, db: AsyncClient) -> str:
    if not user.org_id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="No active organisation")
    sa = await get_service_account_by_org(db, user.org_id)
    if sa is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Service account not provisioned for this org")
    return sa.id


@router.post("", response_model=GenerateApiKeyResponse, status_code=status.HTTP_201_CREATED)
async def create_key(
    user: AuthenticatedUser = Depends(require_user),
    db: AsyncClient = Depends(get_db),
) -> GenerateApiKeyResponse:
    sa_id = await _require_sa(user, db)
    raw_key = await generate_api_key(db, sa_id)
    key_id = raw_key[:-64]
    log.info("api_key.created", extra={"org_id": user.org_id})
    # Return raw key once — caller must store it; we only keep the hash
    keys = await list_api_keys(db, sa_id)
    created = next((k for k in keys if k["id"] == key_id), {})
    return GenerateApiKeyResponse(
        key=raw_key,
        id=key_id,
        expires_at=int(created.get("expires_at") or 0),  # type: ignore[arg-type]
    )


@router.get("", response_model=list[ApiKeyResponse])
async def list_keys(
    user: AuthenticatedUser = Depends(require_user),
    db: AsyncClient = Depends(get_db),
) -> list[ApiKeyResponse]:
    sa_id = await _require_sa(user, db)
    keys = await list_api_keys(db, sa_id)
    return [
        ApiKeyResponse(
            id=str(k["id"]),
            expires_at=int(k.get("expires_at") or 0),  # type: ignore[arg-type]
            created_at=int(k.get("created_at") or 0),  # type: ignore[arg-type]
        )
        for k in keys
    ]


@router.delete("/{key_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_key(
    key_id: str,
    user: AuthenticatedUser = Depends(require_user),
    db: AsyncClient = Depends(get_db),
) -> None:
    sa_id = await _require_sa(user, db)
    deleted = await invalidate_api_key(db, key_id, sa_id)
    if not deleted:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="API key not found")
    log.info("api_key.deleted", extra={"key_id": key_id, "org_id": user.org_id})
