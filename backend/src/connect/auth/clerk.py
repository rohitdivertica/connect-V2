from __future__ import annotations

import logging
import time

import httpx
from jose import JWTError, jwk, jwt

log = logging.getLogger(__name__)

_jwks_cache: dict[str, list[dict[str, object]]] = {}
_jwks_fetched_at: float = 0.0
_JWKS_TTL = 3600.0


async def _get_jwks(jwks_url: str) -> list[dict[str, object]]:
    global _jwks_cache, _jwks_fetched_at
    now = time.monotonic()
    if jwks_url in _jwks_cache and (now - _jwks_fetched_at) < _JWKS_TTL:
        return _jwks_cache[jwks_url]
    async with httpx.AsyncClient(timeout=10) as client:
        resp = await client.get(jwks_url)
        resp.raise_for_status()
        data: dict[str, object] = resp.json()
        keys: list[dict[str, object]] = data.get("keys", [])  # type: ignore[assignment]
        _jwks_cache[jwks_url] = keys
        _jwks_fetched_at = now
        log.info("clerk.jwks.refreshed")
        return keys


async def verify_clerk_token(token: str, jwks_url: str) -> tuple[str, str | None]:
    """Verify a Clerk JWT and return (user_id, org_id | None).

    Raises ValueError on invalid/expired tokens.
    """
    try:
        header = jwt.get_unverified_header(token)
        kid: str = header.get("kid", "")
        if not kid:
            raise ValueError("JWT missing kid header")

        keys = await _get_jwks(jwks_url)
        matching = [k for k in keys if k.get("kid") == kid]

        if not matching:
            # Kid not found — refresh cache once and retry
            _jwks_fetched_at = 0.0
            keys = await _get_jwks(jwks_url)
            matching = [k for k in keys if k.get("kid") == kid]

        if not matching:
            raise ValueError(f"No JWK found for kid={kid}")

        public_key = jwk.construct(matching[0])
        payload: dict[str, object] = jwt.decode(
            token,
            public_key,
            algorithms=["RS256"],
            options={"verify_aud": False},
        )

        user_id = str(payload.get("sub", ""))
        if not user_id:
            raise ValueError("JWT missing sub claim")

        o_claim = payload.get("o")
        org_id_raw = payload.get("org_id") or (
            o_claim.get("id") if isinstance(o_claim, dict) else None  # type: ignore[union-attr]
        )
        org_id: str | None = str(org_id_raw) if org_id_raw else None
        return user_id, org_id

    except JWTError as exc:
        raise ValueError(f"Invalid Clerk JWT: {exc}") from exc
