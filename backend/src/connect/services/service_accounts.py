from __future__ import annotations

import logging
import time
from dataclasses import dataclass
from uuid import uuid4

from google.cloud.firestore_v1.async_client import AsyncClient

log = logging.getLogger(__name__)

_COLLECTION = "service_accounts"


@dataclass(frozen=True, slots=True)
class ServiceAccount:
    id: str
    clerk_org_id: str
    name: str
    vy_user_id: str | None
    vy_auth_token: str | None
    business_webhook_shared_secret: str | None
    business_public_key: str | None
    verified: bool
    is_sandbox: bool
    created_at: int


def _from_doc(doc_id: str, data: dict[str, object]) -> ServiceAccount:
    return ServiceAccount(
        id=doc_id,
        clerk_org_id=str(data.get("clerk_org_id", "")),
        name=str(data.get("name", "")),
        vy_user_id=data.get("vy_user_id") and str(data["vy_user_id"]),  # type: ignore[arg-type]
        vy_auth_token=data.get("vy_auth_token") and str(data["vy_auth_token"]),  # type: ignore[arg-type]
        business_webhook_shared_secret=data.get("business_webhook_shared_secret") and str(data["business_webhook_shared_secret"]),  # type: ignore[arg-type]
        business_public_key=data.get("business_public_key") and str(data["business_public_key"]),  # type: ignore[arg-type]
        verified=bool(data.get("verified", False)),
        is_sandbox=bool(data.get("is_sandbox", False)),
        created_at=int(data.get("created_at") or 0),  # type: ignore[arg-type]
    )


async def create_service_account(
    db: AsyncClient,
    clerk_org_id: str,
    name: str,
) -> ServiceAccount:
    """Idempotent — returns existing SA if one already exists for this org."""
    existing = await get_service_account_by_org(db, clerk_org_id)
    if existing:
        log.info("service_account.already_exists", extra={"clerk_org_id": clerk_org_id})
        return existing

    sa_id = f"sa:{uuid4()}"
    now = int(time.time())
    data: dict[str, object] = {
        "clerk_org_id": clerk_org_id,
        "name": name,
        "vy_user_id": None,
        "vy_auth_token": None,
        "business_webhook_shared_secret": None,
        "business_public_key": None,
        "verified": False,
        "is_sandbox": False,
        "created_at": now,
    }
    await db.collection(_COLLECTION).document(sa_id).set(data)
    log.info("service_account.created", extra={"id": sa_id, "clerk_org_id": clerk_org_id})
    return ServiceAccount(id=sa_id, **{k: v for k, v in data.items() if k != "id"})  # type: ignore[arg-type]


async def get_service_account_by_org(
    db: AsyncClient,
    clerk_org_id: str,
) -> ServiceAccount | None:
    docs = (
        db.collection(_COLLECTION)
        .where("clerk_org_id", "==", clerk_org_id)
        .limit(1)
        .stream()
    )
    async for doc in docs:
        return _from_doc(doc.id, doc.to_dict() or {})
    return None


async def get_service_account(
    db: AsyncClient,
    sa_id: str,
) -> ServiceAccount | None:
    doc = await db.collection(_COLLECTION).document(sa_id).get()
    if not doc.exists:
        return None
    return _from_doc(doc.id, doc.to_dict() or {})
