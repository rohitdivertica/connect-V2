"""Application configuration.

Settings are loaded from environment variables (and from `.env` if present),
validated via pydantic-settings, and exposed as a singleton through
`get_settings()`. This keeps config loading lazy and testable.
"""

from __future__ import annotations

from functools import lru_cache
from pathlib import Path
from typing import Annotated

from pydantic import Field, field_validator
from pydantic_settings import BaseSettings, NoDecode, SettingsConfigDict

_BACKEND_ROOT = Path(__file__).resolve().parents[2]
_ENV_FILE = _BACKEND_ROOT / ".env"


class Settings(BaseSettings):
    """Runtime configuration for connect."""

    model_config = SettingsConfigDict(
        env_file=_ENV_FILE,
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",
    )

    # Core
    environment: str = Field(default="local", description="local | dev | prod")
    service_name: str = Field(default="connect")
    log_level: str = Field(default="INFO")

    # GCP
    gcp_project_id: str = Field(default="n")
    gcp_region: str = Field(default="us-central1")

    # Clerk
    clerk_jwks_url: str = Field(
        default="https://coherent-sunbird-51.clerk.accounts.dev/.well-known/jwks.json",
        description="Clerk JWKS endpoint for JWT verification",
    )
    clerk_webhook_secret: str = Field(
        default="",
        description="Svix webhook secret from Clerk dashboard",
    )

    # HTTP
    port: int = Field(default=8090)
    host: str = Field(default="0.0.0.0")

    # CORS
    # Comma-separated origin list. In local dev, a permissive allowlist for the
    # Vite dev server and preview server. In non-local environments, set the
    # real frontend origin(s) explicitly via env. Wildcards are rejected outside
    # local mode — see the validator below.
    # Annotated with NoDecode so pydantic-settings hands the raw env var string
    # to our `_split_cors_origins` validator instead of trying to JSON-parse it.
    cors_allowed_origins: Annotated[list[str], NoDecode] = Field(
        default_factory=lambda: [
            "http://localhost:5173",
            "http://localhost:4173",
        ],
        description="Allowed CORS origins (exact match). Never use '*' in prod.",
    )

    @field_validator("cors_allowed_origins", mode="before")
    @classmethod
    def _split_cors_origins(cls, value: object) -> object:
        """Accept a comma-separated string from env, emit a list."""
        if isinstance(value, str):
            return [item.strip() for item in value.split(",") if item.strip()]
        return value

    def validate_cors_for_environment(self) -> None:
        """Fail loudly on startup if CORS is misconfigured for this environment.

        `allow_origins=["*"]` silently breaks credentialed requests (browsers
        refuse to send cookies / Authorization headers to a wildcard origin)
        so we forbid it outside local dev. Better to crash on boot than serve
        a misconfigured gateway.
        """
        if self.environment == "local":
            return
        if not self.cors_allowed_origins:
            raise RuntimeError(
                "CORS_ALLOWED_ORIGINS is empty in a non-local environment. "
                "Set it to the frontend origin(s) for this deployment."
            )
        if "*" in self.cors_allowed_origins:
            raise RuntimeError(
                "CORS_ALLOWED_ORIGINS contains '*' in a non-local environment. "
                "Wildcards break credentialed requests and leak the API. "
                "List the exact frontend origins instead."
            )


@lru_cache(maxsize=1)
def get_settings() -> Settings:
    """Return the singleton Settings instance.

    Cached so repeated calls don't re-read the environment. Tests can clear
    the cache via `get_settings.cache_clear()` if they need to override env vars.
    """
    return Settings()  # type: ignore[call-arg]
