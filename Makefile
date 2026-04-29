# =============================================================================
# connect
# =============================================================================
# One Makefile to rule them all. Run `make help` for the list.
#
# Philosophy: local dev + tests + infra plan/apply live here. DEPLOYS do not.
# Deploys run in Cloud Build, triggered manually from the GCP console (or via
# `gcloud builds triggers run`). See README.md > Deploy.
# =============================================================================

.DEFAULT_GOAL := help
SHELL := /bin/bash

# ---------------------------------------------------------------------------
# Config
# ---------------------------------------------------------------------------
PROJECT_SLUG := connect
TF_DIR       := infra
TF_STATE_BUCKET := tfstate-infra-487621
TF_STATE_PREFIX := connect

# ---------------------------------------------------------------------------
# Help
# ---------------------------------------------------------------------------
.PHONY: help
help:  ## Show this help
	@awk 'BEGIN {FS = ":.*?## "} /^[a-zA-Z_-]+:.*?## / {printf "  \033[36m%-22s\033[0m %s\n", $$1, $$2}' $(MAKEFILE_LIST)

# ---------------------------------------------------------------------------
# Install
# ---------------------------------------------------------------------------
.PHONY: install
install:  ## Install all deps (backend + frontend + pre-commit)
	cd backend && uv sync
	cd frontend && pnpm install
	pre-commit install

# ---------------------------------------------------------------------------
# Local dev (docker-compose with hot reload — monorepo mode)
# ---------------------------------------------------------------------------
.PHONY: run run-detached stop logs ps rebuild
run:  ## Bring the stack up with hot reload (foreground + watch)
	docker compose up --build --watch

run-detached:  ## Bring the stack up in the background
	docker compose up -d --build

stop:  ## Tear the stack down
	docker compose down

logs:  ## Tail logs from all services
	docker compose logs -f

ps:  ## Show running services
	docker compose ps

rebuild:  ## Force a clean rebuild (no cache)
	docker compose build --no-cache

# ---------------------------------------------------------------------------
# Backend (Python / uv)
# ---------------------------------------------------------------------------
.PHONY: be-dev be-test be-test-unit be-test-integration be-lint be-format be-typecheck be-check
be-dev:  ## Run backend locally without Docker (uvicorn --reload)
	cd backend && uv run uvicorn main:app --reload --host 0.0.0.0 --port 8090

be-test:  ## Run all backend tests
	cd backend && uv run pytest

be-test-unit:  ## Run backend unit tests only
	cd backend && uv run pytest -m unit

be-test-integration:  ## Run backend integration tests only
	cd backend && uv run pytest -m integration

be-lint:  ## Ruff lint (no format)
	cd backend && uv run ruff check .

be-format:  ## Ruff format
	cd backend && uv run ruff format .

be-typecheck:  ## Pyright type check
	cd backend && uv run pyright

be-check: be-format be-lint be-typecheck be-test  ## Format + lint + types + tests

# ---------------------------------------------------------------------------
# Frontend (Vite / React / TS)
# ---------------------------------------------------------------------------
.PHONY: fe-dev fe-build fe-test fe-lint fe-format fe-typecheck fe-check
fe-dev:  ## Run frontend locally without Docker (Vite dev server)
	cd frontend && pnpm dev

fe-build:  ## Production build
	cd frontend && pnpm build

fe-test:  ## Vitest
	cd frontend && pnpm test

fe-lint:  ## ESLint
	cd frontend && pnpm lint

fe-format:  ## Prettier
	cd frontend && pnpm format

fe-typecheck:  ## tsc --noEmit
	cd frontend && pnpm typecheck

fe-check: fe-format fe-lint fe-typecheck fe-test  ## Format + lint + types + tests

.PHONY: ui-sync ui-add
ui-sync:  ## Re-apply the shadcn preset (b2BnxKXia) — refreshes tokens + base components
	cd frontend && pnpm ui:init

ui-add:  ## Add a shadcn component: make ui-add COMPONENT=button
	@if [ -z "$(COMPONENT)" ]; then echo "Usage: make ui-add COMPONENT=<name>"; exit 1; fi
	cd frontend && pnpm ui:add $(COMPONENT)

# ---------------------------------------------------------------------------
# Aggregate check (what pre-commit + CI run)
# ---------------------------------------------------------------------------
.PHONY: check
check:  ## Run every check for every enabled stack
	$(MAKE) be-check
	$(MAKE) fe-check

# ---------------------------------------------------------------------------
# Terraform (per-env). State lives in gs://$(TF_STATE_BUCKET)/$(TF_STATE_PREFIX)/<env>.
# Deploys are NOT here — Cloud Build handles image build + rollout.
# ---------------------------------------------------------------------------
.PHONY: tf-init-dev tf-plan-dev tf-apply-dev tf-destroy-dev
tf-init-dev:  ## terraform init (dev)
	cd $(TF_DIR) && terraform init -reconfigure -backend-config=envs/dev.tfbackend

tf-plan-dev:  ## terraform plan (dev)
	cd $(TF_DIR) && terraform plan -var-file=envs/dev.tfvars

tf-apply-dev:  ## terraform apply (dev)
	cd $(TF_DIR) && terraform apply -var-file=envs/dev.tfvars

tf-destroy-dev:  ## terraform destroy (dev) - BE CAREFUL
	cd $(TF_DIR) && terraform destroy -var-file=envs/dev.tfvars

.PHONY: tf-init-prod tf-plan-prod tf-apply-prod
tf-init-prod:  ## terraform init (prod)
	cd $(TF_DIR) && terraform init -reconfigure -backend-config=envs/prod.tfbackend

tf-plan-prod:  ## terraform plan (prod)
	cd $(TF_DIR) && terraform plan -var-file=envs/prod.tfvars

tf-apply-prod:  ## terraform apply (prod) - requires confirmation
	cd $(TF_DIR) && terraform apply -var-file=envs/prod.tfvars

.PHONY: tf-fmt tf-validate
tf-fmt:  ## terraform fmt -recursive
	cd $(TF_DIR) && terraform fmt -recursive

tf-validate:  ## terraform validate
	cd $(TF_DIR) && terraform validate

# ---------------------------------------------------------------------------
# Cloud Build - trigger a deploy from the CLI (optional; UI "Run" works too)
# ---------------------------------------------------------------------------
.PHONY: deploy-backend-dev
deploy-backend-dev:  ## Kick the Cloud Build "backend" trigger for dev
	gcloud builds triggers run $(PROJECT_SLUG)-backend-dev \
		--project=infra-487621 \
		--region=us-central1 \
		--branch=main
.PHONY: deploy-frontend-dev
deploy-frontend-dev:  ## Kick the Cloud Build "frontend" trigger for dev
	gcloud builds triggers run $(PROJECT_SLUG)-frontend-dev \
		--project=infra-487621 \
		--region=us-central1 \
		--branch=main

# ---------------------------------------------------------------------------
# Housekeeping
# ---------------------------------------------------------------------------
.PHONY: clean
clean:  ## Remove caches, build artifacts, venvs
	rm -rf backend/.venv backend/.pytest_cache backend/.ruff_cache backend/.mypy_cache backend/dist backend/build
	find backend -name "__pycache__" -type d -exec rm -rf {} + 2>/dev/null || true
	rm -rf frontend/dist frontend/coverage
