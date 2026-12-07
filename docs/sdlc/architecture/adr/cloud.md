<!-- sdlc:auto:start adr -->
# ADR-0004: Use AWS for Cloud

Status: Accepted  
Date: 2026-12-07

## Context and Problem Statement

Which Cloud technology does the project use? Decided in architecture v1.

## Considered Options

- AWS
- Azure
- GCP

## Decision Outcome

Chosen option: AWS, because Hosts the static web app reliably and inexpensively for a single user in one region, with no special scaling or residency needs since there is no server-side data or accounts.

## Consequences

Any static host would suffice; AWS is the approved and available option and integrates cleanly with a FastAPI container.
<!-- sdlc:auto:end adr -->