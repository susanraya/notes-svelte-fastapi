<!-- sdlc:auto:start adr -->
# ADR-0003: Use PostgreSQL 16 for Database

Status: Accepted  
Date: 2026-12-07

## Context and Problem Statement

Which Database technology does the project use? Decided in architecture v1.

## Considered Options

- PostgreSQL 16
- None (browser-only storage)

## Decision Outcome

Chosen option: PostgreSQL 16, because Provisioned to satisfy the approved stack. Notes are stored only in the browser's IndexedDB by design (NFR-001), so PostgreSQL holds no note data in the MVP and would only be used if accounts or cloud sync were added later (out of scope).

## Consequences

It sits effectively unused and adds a small hosting cost; it is retained because it is the approved database and gives a ready path if server-side features are ever introduced.
<!-- sdlc:auto:end adr -->