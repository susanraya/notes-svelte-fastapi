# Developer Guide

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start status -->
_Up to date._
<!-- sdlc:auto:end status -->

<!-- sdlc:auto:start source -->
Generated from commit `9e9590d` · model `claude-sonnet-5`
<!-- sdlc:auto:end source -->

<!-- sdlc:auto:start overview -->
This repository holds two related but independently generated apps for a simple, no-login personal notes tool. The frontend is a Svelte 5 + Vite single-page app built from an approved design and currently runs entirely on seeded sample data; it talks to the backend through a generated openapi-fetch client (frontend/src/api/client.ts). The backend is a FastAPI 0.115 service with SQLAlchemy models, Alembic migrations, and a Pydantic-based schema layer; no feature architecture has been approved yet, so beyond a health check and a scaffolded auth router, its routes are typed stubs. SQLite is the backend's zero-setup default, with PostgreSQL 16 used for Docker/testing and intended for deployment.
<!-- sdlc:auto:end overview -->

<!-- sdlc:auto:start prerequisites -->
- Node.js (for npm/Vite/Svelte tooling)
- Python 3.12
- Docker (for docker-compose Postgres, optional for local SQLite dev)
- PostgreSQL 16 (required to run backend pytest suite, per TESTING.md)
<!-- sdlc:auto:end prerequisites -->

<!-- sdlc:auto:start setup -->
1. Clone the repository and copy .env.example to .env, filling in any required values.
2. cd frontend && npm install
3. cd backend && pip install -r requirements.txt
4. (Optional, for Postgres instead of the SQLite default) docker compose up -d db
5. Start the backend: uvicorn app.main:app --reload (from backend/)
6. Start the frontend: npm run dev (from frontend/)
<!-- sdlc:auto:end setup -->

<!-- sdlc:auto:start run -->
| Name | Command | Description |
|---|---|---|
| frontend dev | `npm run dev` | Starts the Vite dev server for the Svelte frontend. |
| frontend build | `npm run build` | Bundles the frontend app (no typechecking). |
| frontend preview | `npm run preview` | Serves the production build locally. |
| backend dev | `uvicorn app.main:app --reload` | Runs the FastAPI service; applies Alembic migrations and seeds users on startup. |
| db up | `docker compose up -d db` | Starts a PostgreSQL 16 container defined in docker-compose.yml. |
| gen:api | `npm run gen:api` | Exports the backend OpenAPI spec and regenerates the frontend's typed API schema (src/api/schema.ts). |
<!-- sdlc:auto:end run -->

<!-- sdlc:auto:start structure -->
| Path | Purpose |
|---|---|
| `frontend/` | Svelte 5 + Vite SPA; approved screens, UI components, router, and generated API client. |
| `frontend/src` | Application source: components, lib/ui kit, api client/schema, router. |
| `frontend/e2e` | Playwright end-to-end specs and support helpers. |
| `backend/` | FastAPI service: models, schemas, routers, auth, migrations. |
| `backend/app` | Application code: main entrypoint, database setup, models, schemas, auth, routers, seed logic. |
| `backend/alembic` | Alembic migration environment and versioned migration scripts. |
| `backend/tests` | Unit and integration pytest suites (health, auth). |
| `backend/scripts` | Utility scripts: export_openapi.py, smoke.py. |
| `.devcontainer/` | VS Code devcontainer configuration. |
| `.quorq/` | Platform handoff metadata (quorq.ai AI SDLC platform). |
| `docker-compose.yml` | Defines the local PostgreSQL 16 database service. |
| `README.md` | Top-level project overview and run instructions. |
| `TESTING.md` | Testing/test-case documentation referenced by backend pytest config. |
| `sonar-project.properties` | SonarQube static analysis configuration. |
<!-- sdlc:auto:end structure -->

<!-- sdlc:auto:start conventions -->
- Backend Pydantic models inherit from ApiModel (app/api_model.py) so JSON fields are camelCase.
- One FastAPI router per approved architecture component that owns endpoints; unimplemented routes return a typed StubResponse rather than failing.
- Database schema is managed exclusively via Alembic migrations (alembic/versions/), never via SQLAlchemy create_all.
- Backend defaults to SQLite (DATABASE_URL env var) for zero-setup local dev; PostgreSQL is used for Docker/tests/deployment via the same env var.
- Frontend never calls fetch directly; all API calls go through the generated openapi-fetch client in src/api/client.ts, kept in sync via npm run gen:api.
- Session/auth token is stored in localStorage and sent as a bearer token ahead of a shared project-id bearer (frontend/src/lib/api.ts).
- Linting/formatting enforced via ESLint + Prettier (frontend) and ruff (backend); ruff.toml and eslint.config.js define the rules.
- Backend container runs as a non-root user (appuser) and exposes a /health liveness endpoint used by its Docker HEALTHCHECK.
<!-- sdlc:auto:end conventions -->

<!-- sdlc:auto:start testing -->
| Name | Command | Description |
|---|---|---|
| frontend unit tests | `npm test` | Runs Vitest component tests (Testing Library for Svelte) located beside components in src/. |
| frontend lint | `npm run lint` | Runs ESLint over the frontend codebase; gates development. |
| frontend e2e | `npm run test:e2e` | Runs Playwright acceptance tests from e2e/; boots backend and frontend locally unless E2E_BASE_URL is set. |
| backend tests | `pytest` | Runs backend unit/integration tests; requires PostgreSQL per TESTING.md. Writes JUnit XML to reports/junit/pytest.xml. |
| backend lint | `ruff check .` | Lints the backend Python code. |
| backend format check | `ruff format .` | Formats/reformats backend Python code per ruff.toml. |
<!-- sdlc:auto:end testing -->

<!-- sdlc:auto:start troubleshooting -->
| Problem | Solution |
|---|---|
| Backend pytest fails or behaves inconsistently with the SQLite default. | Point DATABASE_URL at a running PostgreSQL instance (e.g. via docker compose up -d db) before running pytest, per TESTING.md. |
| Frontend requests to the backend are blocked by CORS. | Ensure the frontend origin is included in ALLOWED_ORIGINS when the backend is deployed; locally the backend already allows http://localhost:5173 and http://127.0.0.1:5173 by default. |
| Backend fails to start with an error about alembic.ini being missing. | Run the backend from within backend/ so alembic.ini and alembic/ are found beside app/, as the Dockerfile and app/main.py expect. |
| Frontend screens show only seeded sample data and don't reflect backend changes. | This is expected: per frontend/README.md, screens run on seeded sample data and haven't been wired to real endpoints yet. |
<!-- sdlc:auto:end troubleshooting -->
