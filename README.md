# connect

A VerifyYou service

Full-stack service: FastAPI backend on Cloud Run + Vite/React frontend on GCS + Cloud CDN.

## First-time setup (once per machine)

You need these tools installed globally before anything below works:

1. **Docker Desktop** — for `make run`.
2. **Terraform** `>= 1.6` — `brew install terraform`.
3. **gcloud CLI** — `brew install --cask google-cloud-sdk`, then
   `gcloud auth login && gcloud auth application-default login`.
4. **pre-commit** — `brew install pre-commit` (or `uv tool install pre-commit`).
5. **uv** — `brew install uv`.
6. **Python 3.12** — `uv` will download it on demand; no pyenv needed.
7. **Keyring for the private PyPI index** — one command so `uv sync` can
   pull `vy-common` from Artifact Registry without you ever typing a token:

   ```bash
   uv tool install keyring --with keyrings.google-artifactregistry-auth
   ```

   That's it. `backend/pyproject.toml` is already configured with
   `keyring-provider = "subprocess"`, so `uv` shells out to keyring, which
   shells out to `gcloud` for an Artifact Registry token. As long as your
   `gcloud auth application-default login` session is fresh, `uv sync`
   just works.
8. **Node 20+** — `brew install node@20` or `nvm install 20`.
9. **pnpm** — `brew install pnpm` (or `corepack enable && corepack prepare pnpm@latest --activate`).

### Useful uv + pnpm commands

Once the tools above are installed, these are the everyday commands you'll
actually run:

**Backend (`cd backend/`)**

```bash
uv sync                     # install / refresh the virtualenv from uv.lock
uv sync --upgrade           # bump everything within your pyproject constraints
uv add <pkg>                # add a runtime dependency
uv add --group dev <pkg>    # add a dev-only dependency
uv remove <pkg>             # drop a dependency
uv lock                     # regenerate uv.lock without touching the venv
uv run pytest               # run any command inside the project venv
uv run python -m <module>
uv tool install <tool>      # install a CLI tool globally (pre-commit, ruff, etc.)
uv tool upgrade --all       # upgrade every uv-managed CLI tool
uv cache clean              # nuke the cache if something's wedged
```

If `uv sync` 403s on `vy-common`, your ADC token expired:
`gcloud auth application-default login` and try again. Nothing to
reinstall — keyring picks up the fresh token automatically.

**Frontend (`cd frontend/`)**

```bash
pnpm install                # install / refresh node_modules from pnpm-lock.yaml
pnpm add <pkg>               # add a runtime dependency
pnpm add -D <pkg>            # add a dev dependency
pnpm remove <pkg>            # drop a dependency
pnpm up                      # bump everything within your package.json constraints
pnpm up --latest             # bump to latest, rewriting package.json ranges
pnpm dev                     # vite dev server on http://localhost:5173
pnpm build                   # production build to dist/
pnpm preview                 # serve the prod build locally
pnpm test                    # vitest run
pnpm lint                    # eslint
pnpm typecheck               # tsc --noEmit
pnpm check                   # lint + typecheck + format + test (the full pre-push dance)
pnpm store prune             # reclaim disk if the global pnpm store gets big
```

## Install project deps

```bash
make install
```

This runs `uv sync` in `backend/`, `pnpm install` in `frontend/`, and `pre-commit install`.

## Environment variables (Clerk + Firestore)

Before running locally, set these in `backend/.env` and `frontend/.env`:

**`backend/.env`**
```bash
CLERK_JWKS_URL=https://<your-clerk-instance>.clerk.accounts.dev/.well-known/jwks.json
CLERK_WEBHOOK_SECRET=whsec_...   # Clerk Dashboard → Webhooks → your endpoint → Signing Secret
GCP_PROJECT_ID=infra-487621
```

**`frontend/.env`**
```bash
VITE_CLERK_PUBLISHABLE_KEY=pk_test_...   # Clerk Dashboard → API Keys
VITE_API_BASE_URL=http://localhost:8090
```

**Clerk webhook (local dev with ngrok)**

The backend listens at `POST /webhooks/clerk`. To receive Clerk events locally:

1. Start ngrok: `ngrok http 8090`
2. In Clerk Dashboard → **Webhooks** → Add Endpoint → paste `https://<ngrok-id>.ngrok-free.app/webhooks/clerk`
3. Select event: `organization.created`
4. Copy the **Signing Secret** → paste into `backend/.env` as `CLERK_WEBHOOK_SECRET`

When a user completes onboarding and creates an org, Clerk fires `organization.created` → the backend auto-provisions a service account in Firestore.

---

## Run locally (hot reload)

```bash
make run
```

That's it. Docker Compose brings everything up with watchers and hot reload:

- Backend: http://localhost:8090 (uvicorn `--reload` + `develop.watch` on `backend/src`)
- Backend health: http://localhost:8090/healthz
- Frontend: http://localhost:5173 (Vite HMR)

Stop with `make stop`. Rebuild from scratch with `make rebuild`.

### Run backend without Docker

```bash
make be-dev    # uv run uvicorn main:app --reload
```

### Run frontend without Docker

```bash
make fe-dev    # vite
```

## Tests, lint, types, format

```bash
make check     # runs everything for every enabled stack
```
Or individually:

```bash
make be-test             # pytest
make be-test-unit        # -m unit
make be-test-integration # -m integration (FastAPI TestClient)
make be-lint             # ruff check
make be-format           # ruff format
make be-typecheck        # pyright
```

```bash
make fe-test             # vitest
make fe-lint             # eslint
make fe-format           # prettier
make fe-typecheck        # tsc --noEmit
```

Pre-commit hooks run Ruff (format + lint), Prettier + ESLint,
and `terraform fmt` on every commit.

## Environment files

Each subproject has its own `.env` file that is:

1. **Auto-generated** by the template with sensible local defaults.
2. **Gitignored** — never checked in.
3. Overridable by editing in place. There is no `.env.example` to drift from.

If you blow away `.env` and need fresh defaults, regenerate with
`copier update` or copy the baseline out of git history.

## CI (GitHub Actions)

The workflow at `.github/workflows/ci.yml` runs on every push and PR to `main`.

**Jobs:** Backend (ruff + pyright + pytest) and Frontend (eslint + prettier + tsc + vitest).

**Required GitHub secret:** `GCP_SA_KEY` — a GCP service account key JSON with `roles/artifactregistry.reader` so CI can pull `vy-common` from the private PyPI index.

To create it:
```bash
# Create a SA (one-time)
gcloud iam service-accounts create github-ci \
  --display-name="GitHub CI" --project=infra-487621

# Grant Artifact Registry read access
gcloud projects add-iam-policy-binding infra-487621 \
  --member="serviceAccount:github-ci@infra-487621.iam.gserviceaccount.com" \
  --role="roles/artifactregistry.reader"

# Export the key
gcloud iam service-accounts keys create /tmp/github-ci-key.json \
  --iam-account=github-ci@infra-487621.iam.gserviceaccount.com
```

Then paste the contents of `/tmp/github-ci-key.json` into **GitHub → Settings → Secrets → Actions → New secret** as `GCP_SA_KEY`.

---

## Deploy

Deploys are **push-button from the GCP console**. There is no `make deploy`
and no local `terraform apply` in the deploy path. That split is deliberate —
Terraform owns the *shape* of the service (CPU, memory, env vars, scaling,
IAM), Cloud Build owns the *image rollout*.

### First-time infra provisioning

```bash
# Fill in infra/envs/dev.tfvars (github_repo, gcp_project_id if it's new)
make tf-init-dev
make tf-plan-dev
make tf-apply-dev
```

This creates:
- The Cloud Run service with a placeholder `hello` image
  (ignored on future `apply`s)
- The GCS bucket + backend-bucket + Cloud CDN URL map
- The Cloud Build trigger(s) for this service, wired to the `gh`
  repo connection in `infra-487621`
- The Cloud Build runner service account with the minimum IAM it needs

### Deploying a new version

1. Push your change to GitHub.
2. Open [GCP Console → Cloud Build → Triggers](https://console.cloud.google.com/cloud-build/triggers?project=infra-487621).
3. Click **Run** on `connect-backend-dev` and pick the ref.
4. Click **Run** on `connect-frontend-dev` and pick the ref.

Or from the CLI:

```bash
make deploy-backend-dev
make deploy-frontend-dev
```

### Environments

| Env  | tfvars                  | tfbackend                  |
| ---- | ----------------------- | -------------------------- |
| dev  | `infra/envs/dev.tfvars` | `infra/envs/dev.tfbackend` |
| prod | `infra/envs/prod.tfvars`| `infra/envs/prod.tfbackend`|

State lives in `gs://tfstate-infra-487621/connect/<env>`.

### Later: automate deploys on push

When the company picks a branch strategy, open
`infra/modules/cloudbuild-backend/main.tf` and swap `repository_event_config`
for a `push { branch = "main" }` block, then `make tf-apply-dev`.

## Layout

```
.
├── backend/                  # FastAPI + uv
├── frontend/                 # Vite + React + TS
├── infra/
│   ├── main.tf               # Wires modules together
│   ├── variables.tf
│   ├── outputs.tf
│   ├── versions.tf           # backend "gcs" {} partial config
│   ├── providers.tf
│   ├── envs/
│   │   ├── dev.tfbackend     # bucket + prefix for dev state
│   │   ├── dev.tfvars        # dev-specific values
│   │   ├── prod.tfbackend
│   │   └── prod.tfvars
│   └── modules/
│       ├── backend-cloud-run/
│       ├── cloudbuild-backend/
│       ├── frontend-cdn/
│       └── cloudbuild-frontend/
├── cloudbuild-backend.yaml   # Pipeline run by the backend trigger
├── cloudbuild-frontend.yaml  # Pipeline run by the frontend trigger
├── docker-compose.yaml       # Local dev stack, hot reload
├── Makefile                  # make help
├── .pre-commit-config.yaml
└── .gitignore
```

## Troubleshooting

**`uv sync` fails with 401 on `verifyyou-pypi`**

Your gcloud ADC token is stale. Run:

```bash
gcloud auth application-default login
```

Then `uv sync` again. Still failing? Confirm `keyrings.google-artifactregistry-auth`
is installed:

```bash
keyring --list-backends | grep -i google
```

If it's missing, re-run the keyring setup:
```bash
pipx inject keyring keyrings.google-artifactregistry-auth
```

**`docker compose` can't mount `application_default_credentials.json`**

Either run `gcloud auth application-default login` first, or build the
image once with `docker build` instead of compose so the `--secret` mount
can be set explicitly.

**Terraform wants to change the Cloud Run image back to `hello`**

It shouldn't — the module has `lifecycle { ignore_changes = [image] }`.
If you see drift on `template[0].containers[0].image`, you're probably on
an older copy of the template; compare `infra/modules/backend-cloud-run/main.tf`
against the current version.

**Cloud Build trigger doesn't show up in the GCP console**

The repo must be connected to the `gh` connection
in `infra-487621` BEFORE you run `terraform apply`. Connect it
in Cloud Build → Triggers → Manage repositories (2nd gen), then re-apply.

## Updating from the template

This project was scaffolded from
[VerifyYou/project-template](https://github.com/VerifyYou/project-template).
To pull in template improvements:

```bash
copier update --trust
```

This performs a three-way merge: diffs the template at the version you
last updated from vs. the latest, then applies the diff while preserving
your local edits. Preview first with `copier update --trust --pretend`.

After the update:

1. Check the template repo's
   [`MIGRATIONS.md`](https://github.com/VerifyYou/project-template/blob/main/MIGRATIONS.md)
   for any manual steps (new env vars, removed deps, moved config).
2. Run `make install` to sync deps.
3. Run `make check` to verify everything passes.
