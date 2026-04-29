# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

This is **connect** — A VerifyYou service. Scaffolded from [VerifyYou/project-template](https://github.com/VerifyYou/project-template). Updates flow via `copier update`, which reads `.copier-answers.yml` and replays the template at the new version with a three-way merge.

**Don't fork template-owned files in place.** If a pattern is wrong, fix it upstream in `project-template` and re-run `copier update` here. Local edits are preserved during update; template improvements land alongside them.

## Layout

```
backend/             FastAPI app, managed by uv.
frontend/            Vite + React + TS.
docker-compose.yaml  Local dev stack with hot reload.
infra/               Terraform — modules, envs, state backend wiring.
cloudbuild-backend.yaml    Cloud Build pipeline for the backend image.
cloudbuild-frontend.yaml   Cloud Build pipeline for the frontend bundle.
Makefile             All common commands. `make help` for the full list.
.copier-answers.yml  Read by `copier update` — do NOT hand-edit.
```

## Hard rules (project-wide)

- **`make check` must pass before committing.** It runs lint + typecheck + tests across both stacks. CI runs the same target.
- **Match the upstream style on template-owned files** so `copier update` produces clean three-way merges. If a refactor would diverge significantly, do it in the template first.
- **Never commit secrets.** `.env` files are gitignored — they're scaffold starting points, not production config. Real secrets live in Cloud Run env vars (set via Terraform) or pulled from Secret Manager at runtime.

## Common commands

```bash
make install    # install deps + pre-commit hooks
make run        # local dev with hot reload
make check      # lint + typecheck + tests
make fmt        # auto-format the whole tree
make tf-plan-dev    # also: tf-apply-dev, tf-plan-prod, tf-apply-prod
```

`make help` for the full list.

## Pulling template updates

This project tracks its template version in `.copier-answers.yml`. To pull improvements from [VerifyYou/project-template](https://github.com/VerifyYou/project-template):

```bash
copier update --trust              # three-way merge, preserves local edits
copier update --trust --pretend    # preview without writing
```

After updating, check the template repo's [`MIGRATIONS.md`](https://github.com/VerifyYou/project-template/blob/main/MIGRATIONS.md) for manual steps, then run `make install && make check`.

## Local dev

`make run` brings up the backend (port 8090) and frontend (port 5173) via `docker compose up --build --watch`. Edits under `backend/src/` hot-reload via uvicorn `--reload`. Edits under `frontend/src/` hot-reload via Vite HMR.

The compose stack mounts your host's gcloud ADC into the backend build so `uv sync` can auth to the private `verifyyou-pypi` Artifact Registry index. Run `gcloud auth application-default login` once per machine if you haven't.

## Deploy

**Terraform owns the service shape; Cloud Build owns the image rollout.** This is intentional — `lifecycle ignore_changes` on the Cloud Run image means `terraform apply` won't fight CD.

The Cloud Build trigger is **manual** by default (no `push.branch` filter). To deploy:

```bash
gcloud builds triggers run <trigger-name> --branch=main --project=infra-487621
```

State lives in the shared GCS bucket `tfstate-infra-487621` under prefix `connect/<env>`. `make tf-init-dev` wires it up via `infra/envs/dev.tfbackend`.




---

# Backend (Python / FastAPI)

Guidance for working in the backend code (lives under `backend/`).

## Stack

- **Python 3.12**, FastAPI, uvicorn
- **`uv`** for venv + dependency management (with `keyring-provider = "subprocess"` for the private `verifyyou-pypi` index)
- **Ruff** (format + lint), **Pyright** (`typeCheckingMode = "basic"`)
- **pytest** + **pytest-asyncio** + **httpx** (for FastAPI TestClient)
- **`vy-common`** is available from the private `verifyyou-pypi` Artifact Registry index. Use it for shared structured logging, tracing, analytics helpers

## Hard rules

These are inviolable. Future Claude sessions should treat them as project axioms.

### 1. No empty or docstring-only `__init__.py` files

Python 3.3+ supports PEP 420 namespace packages. A directory without `__init__.py` is a perfectly valid package — `from connect.routes.health import router` works regardless. **Only create an `__init__.py` if it has real re-exports** with an explicit `__all__`. A file with just `"""routes."""` and nothing else is forbidden.

A "good" `__init__.py` looks like this:

```python
"""Auth: Firebase ID token verification + FastAPI deps."""
from __future__ import annotations

from .dependencies import AuthenticatedUser, require_user
from .firebase import init_firebase

__all__ = ["AuthenticatedUser", "require_user", "init_firebase"]
```

Reason: empty `__init__.py` files litter the tree, fool grep, and create the false impression that the directory needs special package init when it doesn't. They also cause subtle pytest collection differences (with `__init__.py` you get "package import mode"; without you get "rootdir mode" — we want rootdir mode).

### 2. No f-strings inside `log_*` calls

Always pass structured kwargs:

```python
# YES — greppable, parseable, aggregatable
log.info("user.created", user_id=user.id, source=source, request_id=req_id)

# NO — f-strings bake values into the message string and break log aggregation
log.info(f"User {user.id} created from {source}")
```

This is the convention from `vy-common.logging` and the model_dispatchV2 reference service. f-strings inside log calls are ungreppable in Cloud Logging and break structured-log dashboards.

### 3. `from __future__ import annotations` at the top of every Python file

Mechanical and lets us use modern syntax (`str | None`, `list[int]`, `dict[str, Any]`) without runtime import overhead. Pyright is configured for it. The only files exempt are those that need actual runtime annotation introspection (very rare — Pydantic v2 doesn't need it).

### 4. No bare `except:` and no `except: pass`

Always catch a specific exception. Always log before re-raising or swallowing:

```python
try:
    payload = parse_request(raw)
except json.JSONDecodeError as exc:
    log.warning("request.parse_failed", error=str(exc), raw=raw[:200])
    raise HTTPException(status_code=400, detail="Invalid JSON") from exc
```

### 5. No module-level side effects on import

Heavy work — model loading, database client init, network handshakes — goes in `app.py`'s `lifespan` async context manager, not at module top level. Importing `connect.app` should be a few microseconds, not a few seconds.

### 6. No `from x import *`

Always import explicit names. Star imports break Pyright, break Ruff's unused-import detection, and create cycle hazards.

### 7. Type-annotate every public function

Pyright is in `basic` mode (lenient), but every function that's part of the public API of a module needs full annotations. Use modern syntax: `str | None`, `list[Widget]`, `dict[str, int]`. **No bare `Any`.** Use `object` for "I don't know", `Protocol` for structural typing, `TypedDict` for dict-shaped wire data. `# type: ignore` is only allowed with a same-line reason (e.g. `# type: ignore[arg-type]  # numpy stubs lie about dtype`).

### 8. Model multi-field data as a dataclass or Pydantic model — never a bare dict

Any structure with more than one field that crosses a module boundary needs a real type. That means:

- Request/response bodies → `pydantic.BaseModel` (FastAPI validates them for free).
- Config / settings → `pydantic_settings.BaseSettings`.
- Internal return values that bundle multiple fields → `@dataclass(frozen=True, slots=True)` or `pydantic.BaseModel` if validation matters.
- Rows from queries → a dataclass, not a `dict[str, Any]`.

```python
# YES
from dataclasses import dataclass

@dataclass(frozen=True, slots=True)
class UserHandle:
    user_id: str
    email: str
    is_verified: bool

def load_user(user_id: str) -> UserHandle:
    ...

# NO — every caller has to guess the shape
def load_user(user_id: str) -> dict[str, object]:
    ...
```

The only legitimate bare-dict uses are (a) truly free-form user input at the HTTP boundary — and even then, validate into a model ASAP, and (b) pass-through payloads (webhooks, opaque blobs) you genuinely don't inspect.

## Backend layout

```
backend/src/connect/
├── app.py              # create_app() factory + lifespan
├── config.py           # Pydantic-settings Settings + get_settings()
└── routes/             # one APIRouter per file (health.py, me.py if auth, ...)

backend/tests/
├── conftest.py         # `client` fixture (TestClient bound to create_app())
├── unit/               # fast, isolated, no I/O
└── integration/        # end-to-end via TestClient
```

**Where to add new code:**

- New HTTP route → `routes/<thing>.py` (one `APIRouter` per file)
- Business logic → `services/<thing>.py` (create the dir; modules of free functions, not classes)
- External clients (BigQuery, GCS, third-party APIs) → `clients/<thing>.py`
- Pydantic models for wire data → inline in the route file (no separate `schemas.py` unless a model is reused across multiple routes)

Use **plural** directory names for collections (`routes/`, `services/`, `clients/`), **singular** for domain concepts (`auth/`, `config/`).

## Adding a new route

1. Create `backend/src/connect/routes/widgets.py`
2. Define a module-level `router = APIRouter(...)`
3. Define request/response with `pydantic.BaseModel` inline
4. Use `Depends(get_settings)` for config
5. Wire it in `app.py` via `app.include_router(widgets.router)`
6. Add `tests/integration/test_widgets.py` using the `client` fixture

A complete route file looks like this:

```python
"""POST /v1/widgets — create a widget."""
from __future__ import annotations

import logging

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field

from connect.config import Settings, get_settings

log = logging.getLogger(__name__)
router = APIRouter(prefix="/v1/widgets", tags=["widgets"])


class CreateWidgetRequest(BaseModel):
    name: str = Field(min_length=1, max_length=100)
    color: str


class WidgetResponse(BaseModel):
    id: str
    name: str
    color: str


@router.post("", response_model=WidgetResponse, status_code=status.HTTP_201_CREATED)
async def create_widget(
    body: CreateWidgetRequest,
    settings: Settings = Depends(get_settings),
) -> WidgetResponse:
    log.info("widget.create.started", name=body.name)
    # ... business logic ...
    return WidgetResponse(id="w_123", name=body.name, color=body.color)
```

## Configuration

`config.py` ships a `Settings(BaseSettings)` class loaded via `@lru_cache get_settings()`. Env vars override field defaults; `.env` is loaded for local dev.

Two gotchas worth knowing:

1. **Complex types from env vars need `Annotated[..., NoDecode]`.** Pydantic-settings tries to JSON-decode `list[str]` / `dict[...]` env vars *before* `mode="before"` validators fire. To accept comma-separated strings (e.g., `CORS_ALLOWED_ORIGINS=http://a,http://b`), use:

   ```python
   from typing import Annotated
   from pydantic_settings import NoDecode

   cors_allowed_origins: Annotated[list[str], NoDecode] = Field(default_factory=list)

   @field_validator("cors_allowed_origins", mode="before")
   @classmethod
   def _split(cls, value: object) -> object:
       if isinstance(value, str):
           return [v.strip() for v in value.split(",") if v.strip()]
       return value
   ```

2. **Validate environment-specific invariants on startup.** `Settings.validate_cors_for_environment()` is the existing pattern — fail loudly on boot rather than serving misconfigured.

## Logging

Use stdlib `logging` with `logging.getLogger(__name__)` per module. Pass structured kwargs (no f-strings — see Hard Rule #2). Cloud Run captures stdout/stderr and indexes them as JSON-ish; for richer structured logs, `vy-common.logging` is available from the private index.

## Errors

Define a custom exception class per domain when an error has structured meaning. Catch at the route boundary, log structured, return a typed `HTTPException`. Never let raw stack traces leak through to clients.

## Async vs sync

- **Routes are `async def`.** Always.
- **Pure-CPU work stays sync.** Image processing, hashing, parsing — these are sync functions called from async routes.
- **I/O work is async** (`await client.fetch(...)`).
- **Calling sync from async:** wrap in `fastapi.concurrency.run_in_threadpool` so you don't block the event loop.

## Tests

```
backend/tests/
├── conftest.py             # `client` fixture
├── unit/test_*.py          # fast, no I/O, no fixtures beyond conftest
└── integration/test_*.py   # end-to-end via TestClient
```

**Test files use no `__init__.py`.** Pytest's rootdir mode handles discovery. As a consequence, **every test file basename must be unique across the tree** (e.g., you can't have both `tests/unit/test_health.py` and `tests/integration/test_health.py` — name them by what they test rather than where they live).

## Backend dependencies

```bash
cd backend && uv add <pkg>          # runtime dep
cd backend && uv add --dev <pkg>    # dev / test only
cd backend && uv sync               # after editing pyproject.toml by hand
```

The private `verifyyou-pypi` index is wired in `pyproject.toml` under `[tool.uv.sources]` and `[[tool.uv.index]]`. Auth is via gcloud ADC + the `keyring-provider = "subprocess"` setting — no env vars needed if you've run `gcloud auth application-default login`.

**`uv.lock` MUST be committed.** The Dockerfile runs `uv sync --frozen`, which refuses to build without one. `copier` tries to `uv lock` during scaffold, but if `uv` isn't installed locally it silently skips, and the first `docker build` fails cryptically. If you don't have `uv`, install it and run `uv lock` before your first `make run`.


---

# Frontend (React / TypeScript)

Guidance for working in the frontend code (lives under `frontend/`).

## Stack

- **Vite 7**, **React 18**, **TypeScript** (strict)
- **TanStack Router** (programmatic routing, async loaders, typed search params)
- **TanStack Query** (server state, queryOptions factory pattern)
- **Vitest** + **React Testing Library** (`.test.tsx` co-located next to source)
- **ESLint** + **Prettier**
- **Tailwind v4** + **shadcn/ui** (Radix primitives) with the VerifyYou design preset

## Hard rules

These are inviolable. Future Claude sessions should treat them as project axioms.

### 1. No `index.ts` / `index.tsx` files under `src/`. Ever.

They break jump-to-definition (you land on the barrel, not the real symbol), unused-export detection (the barrel re-exports everything), refactor tooling (rename-symbol can't trace through them), and import-graph clarity. ESLint errors on any match under `src/**`.

```tsx
// YES
import { Login } from "@/features/Auth/Login";

// NO — no barrel exists, and even if one did, this import is forbidden.
import { Login } from "@/features/Auth";
```

### 2. Separate view from parent

Every non-trivial feature component splits into:

- A **view** (`<X>View.tsx`) — pure DOM + local UI state only. Receives everything else as props. **Must not import** from `@tanstack/react-query`, `@tanstack/react-router`, axios, Zustand stores, or any `@/features/*/api/*` hook.
- A **parent** (`<X>.tsx`) — owns data fetching, mutations, navigation, store reads. Renders `<XView {...props} />` and nothing else.

The parent is always present, even if it's three lines today. Adding a hook later never requires restructuring.

```tsx
// features/Widgets/Widgets.tsx — parent
export function Widgets() {
  const { data, isLoading, error } = useWidgets();
  return <WidgetsView data={data} isLoading={isLoading} error={error as Error | null} />;
}

// features/Widgets/WidgetsView.tsx — pure view
interface Props { data: Widget[] | undefined; isLoading: boolean; error: Error | null; }
export function WidgetsView({ data, isLoading, error }: Props) { /* DOM only */ }
```

Routes lazy-import the parent:

```tsx
const Widgets = lazy(() => import("@/features/Widgets/Widgets").then((m) => ({ default: m.Widgets })));
```

### 3. Routing convention

- `src/features/Routing/router.tsx` is composition only — one named import per route, zero inline `createRoute`. Reads like a table of contents.
- Top-level routing infrastructure lives in `src/features/Routing/{rootRoute, publicRoute, authedRoute}.tsx`.
- Layout chrome lives in `src/layouts/` (`RootLayout`, `AuthedLayout`, `PublicLayout`, `BaseLayout`) — never in `src/features/Routing/`.
- Per-feature routes live at `src/features/<X>/routes/<name>Route.tsx` and lazy-import the parent component from the feature root: `lazy(() => import("@/features/<X>/<X>").then(...))`.

**DX guarantee:** in `router.tsx`, cmd-click any route name → land in the route file → cmd-click the lazy-imported parent → land at the component. Two clicks from composer to rendered UI. Always.

### 4. Feature layout — flat, no `components/` subdirs, no `_shared/`

```
features/<X>/
  <X>.tsx              # parent
  <X>View.tsx          # view
  <OtherComponent>.tsx # additional flat components (no components/ subdir)
  api/use<Action>.ts   # query/mutation hooks
  routes/<n>Route.tsx  # route definitions (lazy-imports parent)
  store/<n>Store.ts    # Zustand stores (optional)
```

Cross-feature shared code goes into the feature that actually owns it (e.g. OAuth helpers belong in `features/Auth/`), into `src/components/` for shared UI primitives, or into `src/utils/` for utility functions. No `_shared/` prefix dirs.

### 5. The "use hook flow" — every feature's network I/O is a hook

Every feature owns its network I/O in `features/<Feature>/api/use<Action>.ts`. Each file exports:

1. A TypeScript type for the server response
2. A `<name>QueryOptions` factory (so route loaders can pre-fetch with `queryClient.ensureQueryData(...)`)
3. A `use<Action>` hook that wraps `useQuery` or `useMutation`

Hook names follow `use<Domain><Action>`: `useWidgets`, `useWidgetCreate`, `useUserUpdate`, `usePhoneVerify`. The verb goes at the end, not the beginning.

The canonical query hook looks like this — copy this shape exactly:

```typescript
import { queryOptions, useQuery } from "@tanstack/react-query";
import { api } from "@/api/client";

export interface Widget {
  id: string;
  name: string;
  color: string;
}

export const widgetsQueryOptions = queryOptions({
  queryKey: ["widgets"],
  queryFn: async ({ signal }) => {
    const { data } = await api.get<Widget[]>("/v1/widgets", { signal });
    return data;
  },
  staleTime: 30_000,
});

export function useWidgets() {
  return useQuery(widgetsQueryOptions);
}
```

The canonical mutation hook:

```typescript
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/api/client";
import type { Widget } from "./useWidgets";

export interface CreateWidgetRequest {
  name: string;
  color: string;
}

export function useWidgetCreate() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (body: CreateWidgetRequest) => {
      const { data } = await api.post<Widget>("/v1/widgets", body);
      return data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["widgets"] }),
  });
}
```

The template ships `src/features/Health/api/useHealth.ts` as a working example. Devs may delete `features/Health/` — the snippets above are the source of truth.

### 6. Named exports only

No `export default`. Tree-shaking and circular-dependency detection both want named exports. The only exception is `App.tsx` (root component).

```typescript
// YES
export function WidgetCard() { /* ... */ }

// NO
export default function WidgetCard() { /* ... */ }
```

### 7. No `useEffect` for data fetching

Use a query hook. `useEffect` is for browser side effects only — focus management, scroll restoration, third-party subscriptions, `window.addEventListener`. If you find yourself writing `useEffect(() => { fetch(...) }, [])`, stop and write a hook instead.

### 8. No `any`

If you need an escape hatch, use `unknown` and narrow. `any` disables every guarantee TypeScript gives you and is permanently load-bearing once it's in the codebase. `// @ts-ignore` / `// @ts-expect-error` is only allowed with a same-line reason.

### 9. No banner-comment headers

Source files open with imports. Types + well-named identifiers are the documentation. Never write scene-setting prose, usage examples, or `// ===========` blocks at the top of a source file — that belongs in CLAUDE.md.

### 10. Errors are thrown, not returned

Loader / hook errors bubble to the route's `errorComponent` (`ErrorScreen.tsx`) via TanStack Router's error boundary. Don't try/catch at the component level just to display an error — let the screen handle it.

### 11. Named errors with structured metadata

When you throw, throw an `AppError` with `area`, `kind`, and `meta`. `AppError` lives at `src/features/Errors/AppError.ts`. Add new `AppErrorKind` values to the type AND the `COPY` map in `ErrorScreen.tsx` together — the screen can't render a kind it doesn't know about.

### 12. No inline styles — Tailwind classes only

This project uses Tailwind v4 + shadcn/ui. All styling goes through Tailwind classes (or `cn()` for conditional classes). Never write `style={...}` props.

```tsx
// YES
<div className={cn("rounded-xl border bg-card p-6", isActive && "ring-2")}>
```

## Frontend layout

```
frontend/src/
├── main.tsx              # entry point — mounts RouterProvider
├── features/
│   ├── Routing/
│   │   ├── rootRoute.tsx       # QueryClient context, defaults
│   │   ├── publicRoute.tsx     # pathless parent for unauthenticated pages
│   │   ├── authedRoute.tsx     # pathless parent (beforeLoad guard)
│   │   └── router.tsx          # route tree composition (imports only, no inline createRoute)
│   ├── Errors/                 # AppError, ErrorScreen, LoadingScreen, NotFoundView
│   ├── Home/                   # { Home.tsx, HomeView.tsx, routes/indexRoute.tsx }
│   ├── Health/                 # reference feature: { Health.tsx, HealthView.tsx, HealthCard.tsx, api/useHealth.ts, routes/healthRoute.tsx }
│   └── <YourFeature>/
├── layouts/              # RootLayout, AuthedLayout, PublicLayout, BaseLayout — shared page chrome
├── api/                  # { client.ts (axios), queryClient.ts }
├── components/           # small reusable primitives (shadcn ui/ lives here)
├── utils/                # tiny helpers (cn.ts for className composition)
└── constants.ts          # env-derived constants (every import.meta.env.VITE_* flows through here)
```

## Adding a new feature

Walkthrough: scaffold a `Widgets` feature with a list page.

### Step 1 — query hook (Hard Rule #5)

Create `features/Widgets/api/useWidgets.ts` with the canonical shape above.

### Step 2 — view (pure DOM)

Create `features/Widgets/WidgetsView.tsx`:

```tsx
import type { Widget } from "./api/useWidgets";

interface Props {
  data: Widget[] | undefined;
  isLoading: boolean;
  error: Error | null;
}

export function WidgetsView({ data, isLoading, error }: Props) {
  if (isLoading) return <p>Loading widgets…</p>;
  if (error) throw error;
  return (
    <ul>
      {data?.map((w) => (
        <li key={w.id}>{w.name} — {w.color}</li>
      ))}
    </ul>
  );
}
```

### Step 3 — parent (data + orchestration)

Create `features/Widgets/Widgets.tsx`:

```tsx
import { useWidgets } from "./api/useWidgets";
import { WidgetsView } from "./WidgetsView";

export function Widgets() {
  const { data, isLoading, error } = useWidgets();
  return <WidgetsView data={data} isLoading={isLoading} error={error as Error | null} />;
}
```

### Step 4 — route (lazy-imports the parent)

Create `features/Widgets/routes/widgetsRoute.tsx`:

```tsx
import { createRoute } from "@tanstack/react-router";
import { lazy } from "react";
import { authedRoute } from "@/features/Routing/authedRoute";
import { widgetsQueryOptions } from "@/features/Widgets/api/useWidgets";

const Widgets = lazy(() =>
  import("@/features/Widgets/Widgets").then((m) => ({ default: m.Widgets })),
);

export const widgetsRoute = createRoute({
  getParentRoute: () => authedRoute,
  path: "/widgets",
  loader: ({ context }) =>
    context.queryClient.ensureQueryData(widgetsQueryOptions),
  component: () => <Widgets />,
});
```

### Step 5 — wire into the router

Edit `src/features/Routing/router.tsx`: add `import { widgetsRoute } from "@/features/Widgets/routes/widgetsRoute";` and a reference inside `authedRoute.addChildren([...])`. That's all `router.tsx` should ever gain — one import, one reference.

## TanStack Query

- **`QueryClient` setup** lives in `src/api/queryClient.ts`.
- **Query keys are tuples**: `["widgets"]`, `["widgets", widgetId]`. First element is the resource; subsequent elements narrow the slice.
- **Use `queryOptions` factories** so hooks and route loaders share the same key + fetcher. This is how cache hits happen on navigation.
- **Mutations invalidate** by query key on success: `qc.invalidateQueries({ queryKey: ["widgets"] })`.

## State

- **Zustand for client state** — auth, ephemeral UI flags, multi-step form drafts. Stores live in `features/<X>/store/<x>Store.ts`.
- **TanStack Query for server state** — anything that comes from an API.
- **TanStack Router search params for URL state** — anything you'd want to share via URL.
- **NO React Context for app state.** Zustand instead.

## Frontend naming

| Thing | Convention | Example |
|---|---|---|
| Components | `PascalCase.tsx` | `WidgetList.tsx` |
| Hooks | `use<Domain><Action>.ts` | `useWidgets.ts`, `useWidgetCreate.ts` |
| Stores | `<name>Store.ts` | `authStore.ts` |
| Routes | `<name>Route.tsx` | `widgetsRoute.tsx`, `loginRoute.tsx` |
| Utils | `camelCase.ts` | `formatDate.ts` |
| Tests | `<source>.test.tsx` | `WidgetList.test.tsx` |
