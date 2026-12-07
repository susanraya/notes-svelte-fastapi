<!-- sdlc:auto:start adr -->
# ADR-0001: Use Svelte 5 for Frontend

Status: Accepted  
Date: 2026-12-07

## Context and Problem Statement

Which Frontend technology does the project use? Decided in architecture v1.

## Considered Options

- Svelte 5
- React
- Vue

## Decision Outcome

Chosen option: Svelte 5, because Svelte 5 builds a small, fast single-page app that holds all logic for creating, editing (debounced auto-save), deleting, listing and filtering notes, with reactive stores driving the responsive list/editor. It compiles to minimal JS, ideal for a lightweight local-first app.

## Consequences

Smaller ecosystem than React, but this app needs little beyond the framework; browser IndexedDB handles persistence.
<!-- sdlc:auto:end adr -->