# Deployment Guide

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start how-it-deploys -->
Pushes to `main` run `.github/workflows/deploy.yml`, which builds the API image (if there is a backend) and deploys the SPA to AWS Amplify. Commits touching only `docs/sdlc/**` don't deploy. Deployments can also be started from the platform's Deployment tab.
<!-- sdlc:auto:end how-it-deploys -->

<!-- sdlc:auto:start environments -->
| Name | Service | Runtime | Scaling | Environment |
|---|---|---|---|---|
| svelte_build | Static SPA bundle (Svelte 5 + Vite build output) | Served by static_server | n/a (single-user static assets) | dev |
| fastapi_static_host | FastAPI app serving the SPA and /healthz | AWS App Runner (container, FastAPI 0.115 on Uvicorn) | Single small instance, no autoscaling needed for one user | dev |
| postgres | PostgreSQL 16 (provisioned per approved stack, unused by MVP) | AWS RDS for PostgreSQL 16 (smallest instance) or local container in dev | n/a | dev |
<!-- sdlc:auto:end environments -->

<!-- sdlc:auto:start live -->
_Not deployed yet._
<!-- sdlc:auto:end live -->

<!-- sdlc:auto:start topology -->
```mermaid
graph LR
  n_svelte_build["svelte_build<br/>Static SPA bundle (Svelte 5 + Vite build output)"]
  n_fastapi_static_host["fastapi_static_host<br/>FastAPI app serving the SPA and /healthz"]
  n_postgres["postgres<br/>PostgreSQL 16 (provisioned per approved stack, unused by MVP)"]
  n_svelte_build -->|"bundled/served"| n_fastapi_static_host
  n_fastapi_static_host -->|"unused (no connection in MVP)"| n_postgres
```
<!-- sdlc:auto:end topology -->
