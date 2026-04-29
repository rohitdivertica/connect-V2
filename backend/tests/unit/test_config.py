"""Unit tests for the Settings loader."""

from __future__ import annotations

import pytest

from connect.config import Settings, get_settings


@pytest.mark.unit
def test_settings_defaults() -> None:
    """Settings should load without error and pick up the default service name."""
    get_settings.cache_clear()
    settings = get_settings()
    assert settings.service_name == "connect"
    assert settings.port == 8090


@pytest.mark.unit
def test_settings_override_via_env(monkeypatch: pytest.MonkeyPatch) -> None:
    """Environment variables should override .env / defaults."""
    monkeypatch.setenv("ENVIRONMENT", "dev")
    monkeypatch.setenv("LOG_LEVEL", "DEBUG")
    # Bypass the singleton cache so we actually re-read env vars.
    settings = Settings()  # type: ignore[call-arg]
    assert settings.environment == "dev"
    assert settings.log_level == "DEBUG"
