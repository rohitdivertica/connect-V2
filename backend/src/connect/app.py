from __future__ import annotations

import logging
from collections.abc import AsyncGenerator
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from connect.clients.firestore import close_firestore, init_firestore
from connect.config import get_settings
from connect.routes import api_keys, dashboard, health, service_accounts, webhooks


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncGenerator[None, None]:
    settings = get_settings()
    init_firestore(settings)
    yield
    close_firestore()


def create_app() -> FastAPI:
    """Build and configure the FastAPI application."""
    settings = get_settings()

    logging.basicConfig(
        level=settings.log_level,
        format="%(asctime)s %(levelname)s %(name)s: %(message)s",
    )

    settings.validate_cors_for_environment()

    app = FastAPI(
        title="connect",
        description="A VerifyYou service",
        version="0.1.0",
        lifespan=lifespan,
    )

    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_allowed_origins,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    app.include_router(health.router)
    app.include_router(service_accounts.router)
    app.include_router(api_keys.router)
    app.include_router(webhooks.router)
    app.include_router(dashboard.router)

    return app
