<!-- sdlc:auto:start adr -->
# ADR-0002: Use FastAPI 0.115 for Backend

Status: Accepted  
Date: 2026-12-07

## Context and Problem Statement

Which Backend technology does the project use? Decided in architecture v1.

## Considered Options

- FastAPI 0.115
- Static S3 hosting
- Nginx

## Decision Outcome

Chosen option: FastAPI 0.115, because Used purely to serve the built SPA and a health check over HTTPS via Starlette's static files. Minimal to run and maintain, which keeps a free, no-accounts app cheap to host; no note data or endpoints are needed.

## Consequences

A dedicated static host could be even cheaper, but FastAPI is the approved platform default and keeps the stack uniform with negligible overhead.
<!-- sdlc:auto:end adr -->