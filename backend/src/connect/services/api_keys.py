from __future__ import annotations

import hashlib
import hmac
import logging
import secrets
import time

from google.cloud.firestore_v1.async_client import AsyncClient

log = logging.getLogger(__name__)

_COLLECTION = "api_keys"
_KEY_SECRET_BYTES = 32  # 64 hex chars
_DEFAULT_TTL_SECONDS = 60 * 60 * 24 * 365  # 1 year


class InvalidAuthException(Exception):
    pass


class ExpiredAuthException(Exception):
    pass


def _hash_key(secret: str) -> str:
    return hashlib.sha256(secret.encode()).hexdigest()


async def generate_api_key(
    db: AsyncClient,
    service_account_id: str,
    ttl_seconds: int = _DEFAULT_TTL_SECONDS,
) -> str:
    """Create an API key for a service account. Returns the raw key string."""
    key_id = f"ak:{secrets.token_hex(20)}"
    secret = secrets.token_hex(_KEY_SECRET_BYTES)  # 64 hex chars
    raw_key = key_id + secret

    await db.collection(_COLLECTION).document(key_id).set({
        "service_account_id": service_account_id,
        "hashed_key": _hash_key(secret),
        "expires_at": int(time.time()) + ttl_seconds,
        "invalidated": False,
        "created_at": int(time.time()),
    })

    log.info("api_key.generated", extra={"key_id": key_id, "sa_id": service_account_id})
    return raw_key


async def validate_api_key(db: AsyncClient, raw_key: str) -> str:
    """Validate a raw API key. Returns service_account_id or raises."""
    # key_id is everything before the last 64 chars; secret is the last 64
    if len(raw_key) < 65:
        raise InvalidAuthException("Invalid API key format")

    secret = raw_key[-64:]
    key_id = raw_key[:-64]

    doc = await db.collection(_COLLECTION).document(key_id).get()
    if not doc.exists:
        raise InvalidAuthException("API key not found")

    data = doc.to_dict() or {}
    if data.get("invalidated"):
        raise InvalidAuthException("API key has been invalidated")

    expected = data.get("hashed_key", "")
    if not hmac.compare_digest(_hash_key(secret), str(expected)):
        raise InvalidAuthException("Invalid API key")

    if int(data.get("expires_at", 0)) < int(time.time()):
        raise ExpiredAuthException("API key has expired")

    return str(data["service_account_id"])


async def invalidate_api_key(db: AsyncClient, key_id: str, service_account_id: str) -> bool:
    """Invalidate a key. Returns False if not found or doesn't belong to the SA."""
    doc = await db.collection(_COLLECTION).document(key_id).get()
    if not doc.exists:
        return False
    data = doc.to_dict() or {}
    if data.get("service_account_id") != service_account_id:
        return False
    await db.collection(_COLLECTION).document(key_id).update({"invalidated": True})
    log.info("api_key.invalidated", extra={"key_id": key_id})
    return True


async def list_api_keys(db: AsyncClient, service_account_id: str) -> list[dict[str, object]]:
    """Return non-sensitive key metadata for a service account."""
    docs = db.collection(_COLLECTION).where("service_account_id", "==", service_account_id).stream()
    results = []
    async for doc in docs:
        data = doc.to_dict() or {}
        if not data.get("invalidated"):
            results.append({
                "id": doc.id,
                "expires_at": data.get("expires_at"),
                "created_at": data.get("created_at"),
            })
    return results
