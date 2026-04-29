from __future__ import annotations

import logging

from fastapi import APIRouter, Depends, HTTPException, Request, status
from google.cloud.firestore_v1.async_client import AsyncClient
from svix.webhooks import Webhook, WebhookVerificationError

from connect.clients.firestore import get_db
from connect.config import Settings, get_settings
from connect.services.service_accounts import create_service_account

log = logging.getLogger(__name__)
router = APIRouter(prefix="/webhooks", tags=["webhooks"])


@router.post("/clerk", status_code=status.HTTP_200_OK)
async def clerk_webhook(
    request: Request,
    db: AsyncClient = Depends(get_db),
    settings: Settings = Depends(get_settings),
) -> dict[str, str]:
    payload = await request.body()
    headers = dict(request.headers)

    try:
        wh = Webhook(settings.clerk_webhook_secret)
        event = wh.verify(payload, headers)
    except WebhookVerificationError:
        log.warning("webhook.clerk.invalid_signature")
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid webhook signature") from None

    event_type = event.get("type")
    log.info("webhook.clerk.received", extra={"event_type": event_type})

    if event_type == "organization.created":
        data = event.get("data", {})
        org_id = data.get("id", "")
        org_name = data.get("name", org_id)
        if org_id:
            await create_service_account(db, org_id, org_name)
            log.info("webhook.clerk.org_provisioned", extra={"org_id": org_id})

    return {"status": "ok"}
