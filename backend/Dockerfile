# syntax=docker/dockerfile:1.7
# =============================================================================
# connect - Backend container
# =============================================================================
# Multi-stage build:
#   1. `builder`  - Python + uv + keyring, runs `uv sync --frozen` with ADC
#                   mounted as a secret so private PyPI works without passing
#                   tokens via ARG.
#   2. `runtime`  - slim Python image with just the venv and app code.
#
# Local build:
#   docker build -f backend/Dockerfile \
#     --secret id=gcp_adc,src=$HOME/.config/gcloud/application_default_credentials.json \
#     -t connect:local backend/
#
# Cloud Build: ADC is provided by the Cloud Build worker's service account.
# =============================================================================

ARG PYTHON_VERSION=3.12

# -----------------------------------------------------------------------------
# Stage 1: builder
# -----------------------------------------------------------------------------
FROM python:${PYTHON_VERSION}-slim AS builder

ENV PYTHONUNBUFFERED=1 \
    PYTHONDONTWRITEBYTECODE=1 \
    PIP_NO_CACHE_DIR=1 \
    UV_KEYRING_PROVIDER=subprocess \
    UV_LINK_MODE=copy

# Minimal build deps. Add compilers here if a dep needs them.
RUN apt-get update \
    && apt-get install -y --no-install-recommends \
        build-essential \
        curl \
        ca-certificates \
    && rm -rf /var/lib/apt/lists/*

# Install uv + pipx + keyring + the Google Artifact Registry backend.
# This is what makes `uv sync` work against verifyyou-pypi with zero env vars.
RUN pip install --no-cache-dir uv pipx \
    && pipx install keyring \
    && pipx inject keyring keyrings.google-artifactregistry-auth

ENV PATH="/root/.local/bin:${PATH}"

WORKDIR /app

# Copy dep manifests first for better layer caching.
COPY pyproject.toml uv.lock* ./

# Mount the host's gcloud ADC as a Docker secret at /run/secrets/gcp_adc,
# point GOOGLE_APPLICATION_CREDENTIALS at it, and let uv pick up a fresh
# Artifact Registry token via the keyring subprocess.
RUN --mount=type=secret,id=gcp_adc,target=/run/secrets/gcp_adc,required=false \
    if [ -f /run/secrets/gcp_adc ]; then \
        export GOOGLE_APPLICATION_CREDENTIALS=/run/secrets/gcp_adc ; \
    fi ; \
    uv sync --frozen --no-dev --no-install-project

# Now copy the app source and install the package itself into the venv.
COPY src ./src
COPY main.py ./main.py
COPY .env ./.env

RUN uv sync --frozen --no-dev

# -----------------------------------------------------------------------------
# Stage 2: runtime
# -----------------------------------------------------------------------------
FROM python:${PYTHON_VERSION}-slim AS runtime

ENV PYTHONUNBUFFERED=1 \
    PYTHONDONTWRITEBYTECODE=1 \
    PATH="/app/.venv/bin:${PATH}" \
    PYTHONPATH="/app/src"

# Non-root user for Cloud Run safety.
RUN groupadd --system app && useradd --system --gid app --home /app app

WORKDIR /app

COPY --from=builder --chown=app:app /app /app

USER app

EXPOSE 8080

# Cloud Run sets $PORT. Fall back to 8080 for local runs.
CMD ["sh", "-c", "uvicorn main:app --host 0.0.0.0 --port ${PORT:-8080}"]
