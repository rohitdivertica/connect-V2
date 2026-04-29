from __future__ import annotations

import logging

from fastapi import APIRouter, Depends, HTTPException, status
from google.cloud.firestore_v1.async_client import AsyncClient
from pydantic import BaseModel

from connect.auth import AuthenticatedUser, require_user
from connect.clients.firestore import get_db
from connect.services.service_accounts import (
    ServiceAccount,
    create_service_account,
    get_service_account_by_org,
)

log = logging.getLogger(__name__)
router = APIRouter(prefix="/v1/service-accounts", tags=["service-accounts"])


class ServiceAccountResponse(BaseModel):
    id: str
    clerk_org_id: str
    name: str
    verified: bool
    is_sandbox: bool
    created_at: int


def _to_response(sa: ServiceAccount) -> ServiceAccountResponse:
    return ServiceAccountResponse(
        id=sa.id,
        clerk_org_id=sa.clerk_org_id,
        name=sa.name,
        verified=sa.verified,
        is_sandbox=sa.is_sandbox,
        created_at=sa.created_at,
    )


class CreateServiceAccountRequest(BaseModel):
    clerk_org_id: str
    name: str


@router.post("", response_model=ServiceAccountResponse, status_code=status.HTTP_201_CREATED)
async def create(
    body: CreateServiceAccountRequest,
    db: AsyncClient = Depends(get_db),
) -> ServiceAccountResponse:
    sa = await create_service_account(db, body.clerk_org_id, body.name)
    return _to_response(sa)


@router.get("/me", response_model=ServiceAccountResponse)
async def get_mine(
    user: AuthenticatedUser = Depends(require_user),
    db: AsyncClient = Depends(get_db),
) -> ServiceAccountResponse:
    if not user.org_id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="No active organisation")
    sa = await get_service_account_by_org(db, user.org_id)
    if sa is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Service account not found")
    log.info("service_account.me.fetched", extra={"org_id": user.org_id})
    return _to_response(sa)
