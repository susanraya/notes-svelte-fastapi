# Architecture

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start narrative -->
## Overview

### ARCH-COMP-web_app · approved · source: architecture:components.web_app

The Notes SPA (Svelte 5) is the sole application-logic layer, running entirely client-side. It renders the list and editor, and implements every in-scope capability.

Runs entirely in the browser: renders the responsive notes list and editor, creates/edits/deletes notes, derives title and preview from the first line, auto-saves on keystroke (debounced), filters the list case-insensitively as the user types, and persists everything to local browser storage. Holds all application logic for every in-scope capability.

### ARCH-COMP-local_store · approved · source: architecture:components.local_store

Browser IndexedDB is the only persistence layer for notes, keeping data on-device with no backup/export path by design.

On-device persistence for notes so they survive closing/reopening the app on the same browser. Stores note id, content and timestamps. Cleared only when the user clears browser data; there is no backup, export, or import by deliberate design.

**Related:** ARCH-ENTITY-note

### ARCH-COMP-static_server · approved · source: architecture:components.static_server

FastAPI 0.115 server's only job is to serve the built SPA and a health check over HTTPS; it stores no note data and exposes no note API.

Serves the built Svelte SPA (HTML/JS/CSS) and a health check over HTTPS. Stores no note data and exposes no note API — its only job is to hand the browser the app files.

**Related:** ARCH-ENDPOINT-root, ARCH-ENDPOINT-healthz

### ARCH-COMP-db · approved · source: architecture:components.db

PostgreSQL 16 is provisioned to satisfy the approved stack but holds no note data in this MVP.

Provisioned to satisfy the approved stack. It holds no notes in this design because all data lives in the browser; it would only be used if accounts or cloud sync were added later, which are out of scope.

### ARCH-PATH-create-autosave · approved · source: architecture:critical_paths.Create note and auto-save

Creating a note and typing into it triggers debounced auto-save to IndexedDB, updating the note's timestamp and re-sorting it to the top of the list.

User creates a new empty note, types plain text, and edits are saved automatically (debounced) to IndexedDB. Saving updates the note's updated_at timestamp and re-sorts the list to the top. Content persists across reload.

**Related:** ARCH-COMP-web_app, ARCH-COMP-local_store, ARCH-ENTITY-note

### ARCH-PATH-search · approved · source: architecture:critical_paths.Type-to-filter search

Typing in the search field filters the notes list case-insensitively in real time, preserving most-recently-edited order.

As the user types in the search field, the list filters to notes whose text contains the term, case-insensitively, preserving most-recently-edited order. Clearing the field restores the full list; no matches shows an empty-result state.

**Related:** ARCH-COMP-web_app

### ARCH-PATH-delete · approved · source: architecture:critical_paths.Delete note with confirmation

Deleting a note requires confirmation because the action is permanent, with no backup available.

User deletes a note; a confirm prompt appears because deletion is permanent (no backup). On confirm, the note is removed from IndexedDB and the list, and does not reappear after reload.

**Related:** ARCH-COMP-web_app, ARCH-COMP-local_store

### ARCH-ENTITY-note · approved · source: architecture:entities.note

The sole data entity is a note, identified by id, with content and creation/update timestamps.

Entity fields: id, content, created_at, updated_at. Stored exclusively in browser IndexedDB via the local_store component; no server-side representation exists.

**Related:** ARCH-COMP-local_store

### ARCH-ENDPOINT-root · approved · source: architecture:endpoints.GET /

The root endpoint serves the built Svelte SPA so the browser can load straight into the notes app with no login.

GET / - Serve the built Svelte SPA (index.html and referenced static assets). Entry point that lets the browser load the app and go straight to the notes with no login.

**Related:** ARCH-COMP-static_server

### ARCH-ENDPOINT-healthz · approved · source: architecture:endpoints.GET /healthz

A liveness check endpoint used by the hosting platform to confirm the static server is up.

GET /healthz - Liveness check for the static server, used by the hosting platform.

**Related:** ARCH-COMP-static_server

### ARCH-DEPLOY-svelte_build · approved · source: architecture:deployment_nodes.svelte_build

The deployable artifact is a static SPA bundle produced by the Svelte 5 + Vite build, served by the static server.

Static SPA bundle (Svelte 5 + Vite build output), served by static_server.

**Related:** ARCH-COMP-web_app, ARCH-DEPLOY-fastapi_static_host

### ARCH-DEPLOY-fastapi_static_host · approved · source: architecture:deployment_nodes.fastapi_static_host

The FastAPI app serving the SPA and /healthz is deployed as a container on AWS App Runner.

FastAPI app serving the SPA and /healthz, deployed on AWS App Runner (container, FastAPI 0.115 on Uvicorn).

**Related:** ARCH-COMP-static_server, ARCH-ENDPOINT-root, ARCH-ENDPOINT-healthz

### ARCH-DEPLOY-postgres · approved · source: architecture:deployment_nodes.postgres

PostgreSQL 16 is provisioned per the approved stack but unused by the MVP; hosted on AWS RDS in production or a local container in dev.

PostgreSQL 16 (provisioned per approved stack, unused by MVP). AWS RDS for PostgreSQL 16 (smallest instance) in production, or local container in dev.

**Related:** ARCH-COMP-db

### ARCH-TECH-frontend · approved · source: architecture:technology_decisions.Frontend

Svelte 5 was chosen over React and Vue to build a small, fast, local-first single-page app.

Svelte 5 builds a small, fast single-page app that holds all logic for creating, editing (debounced auto-save), deleting, listing and filtering notes, with reactive stores driving the responsive list/editor. It compiles to minimal JS, ideal for a lightweight local-first app. Alternatives considered: React, Vue.

**Related:** ARCH-COMP-web_app

### ARCH-TECH-backend · approved · source: architecture:technology_decisions.Backend

FastAPI 0.115 was chosen over static S3 hosting or Nginx purely to serve the built SPA and a health check cheaply.

Used purely to serve the built SPA and a health check over HTTPS via Starlette's static files. Minimal to run and maintain, which keeps a free, no-accounts app cheap to host; no note data or endpoints are needed. Alternatives considered: Static S3 hosting, Nginx.

**Related:** ARCH-COMP-static_server

### ARCH-TECH-database · approved · source: architecture:technology_decisions.Database

PostgreSQL 16 is provisioned to satisfy the approved stack even though no database-backed alternative was considered since storage is browser-only by design.

Provisioned to satisfy the approved stack. Notes are stored only in the browser's IndexedDB by design (NFR-001), so PostgreSQL holds no note data in the MVP and would only be used if accounts or cloud sync were added later (out of scope). Alternatives considered: None (browser-only storage).

**Related:** ARCH-COMP-db

### ARCH-TECH-cloud · approved · source: architecture:technology_decisions.Cloud

AWS was chosen over Azure and GCP to host the static web app reliably and inexpensively for a single user with no scaling or residency needs.

Hosts the static web app reliably and inexpensively for a single user in one region, with no special scaling or residency needs since there is no server-side data or accounts. Alternatives considered: Azure, GCP.

**Related:** ARCH-DEPLOY-fastapi_static_host, ARCH-DEPLOY-postgres
<!-- sdlc:auto:end narrative -->

<!-- sdlc:auto:start building-blocks -->
## Building Block View

| ID | Name | Technology | Responsibility | Depends on |
|---|---|---|---|---|
| web_app | Notes SPA (Svelte 5) | Svelte 5 | Runs entirely in the browser: renders the responsive notes list and editor, creates/edits/deletes notes, derives title and preview from the first line, auto-saves on keystroke (debounced), filters the list case-insensitively as the user types, and persists everything to local browser storage. Holds all application logic for every in-scope capability. | local_store |
| local_store | Browser Local Storage (IndexedDB) | Browser IndexedDB (via Svelte app) | On-device persistence for notes so they survive closing/reopening the app on the same browser. Stores note id, content and timestamps. Cleared only when the user clears browser data; there is no backup, export, or import by deliberate design. | — |
| static_server | Static App Server (FastAPI) | FastAPI 0.115 | Serves the built Svelte SPA (HTML/JS/CSS) and a health check over HTTPS. Stores no note data and exposes no note API — its only job is to hand the browser the app files. | — |
| db | PostgreSQL (provisioned, unused in MVP) | PostgreSQL 16 | Provisioned to satisfy the approved stack. It holds no notes in this design because all data lives in the browser; it would only be used if accounts or cloud sync were added later, which are out of scope. | — |

```mermaid
graph TD
  c_web_app["Notes SPA (Svelte 5)"]
  c_local_store["Browser Local Storage (IndexedDB)"]
  c_static_server["Static App Server (FastAPI)"]
  c_db["PostgreSQL (provisioned, unused in MVP)"]
  c_web_app --> c_local_store
```
<!-- sdlc:auto:end building-blocks -->

<!-- sdlc:auto:start runtime -->
## Runtime View

### Create note and auto-save

User creates a new empty note, types plain text, and edits are saved automatically (debounced) to IndexedDB. Saving updates the note's updated_at timestamp and re-sorts the list to the top. Content persists across reload.

- **Components:** web_app, local_store
- **Modules:** NoteEditor.svelte, notesStore.ts, noteRepository.ts, title.ts
- **Key functions:** createNote(), updateNoteContent(id, text), debouncedSave(id, text), putNote(note), deriveTitleAndPreview(text)

```mermaid
sequenceDiagram
  participant U as User
  participant E as NoteEditor
  participant S as notesStore
  participant R as noteRepository
  participant DB as IndexedDB
  U->>E: Click new note
  E->>S: createNote()
  S->>R: putNote(empty note)
  R->>DB: put(note)
  U->>E: Type plain text
  E->>S: updateNoteContent(id, text)
  S->>S: debounce 400ms
  S->>R: putNote(note with new updated_at)
  R->>DB: put(note)
  S-->>E: list re-sorted most-recent first
```

### Type-to-filter search

As the user types in the search field, the list filters to notes whose text contains the term, case-insensitively, preserving most-recently-edited order. Clearing the field restores the full list; no matches shows an empty-result state.

- **Components:** web_app, local_store
- **Modules:** SearchBar.svelte, NotesList.svelte, notesStore.ts, filter.ts
- **Key functions:** setSearchTerm(term), filterNotes(notes, term), toLowerCaseContains(text, term)

```mermaid
sequenceDiagram
  participant U as User
  participant SB as SearchBar
  participant S as notesStore
  participant L as NotesList
  U->>SB: Type search term
  SB->>S: setSearchTerm(term)
  S->>S: filterNotes(all, term) case-insensitive
  S-->>L: filtered notes or empty-result state
  U->>SB: Clear field
  SB->>S: setSearchTerm(empty)
  S-->>L: full list most-recent first
```

### Delete note with confirmation

User deletes a note; a confirm prompt appears because deletion is permanent (no backup). On confirm, the note is removed from IndexedDB and the list, and does not reappear after reload.

- **Components:** web_app, local_store
- **Modules:** NoteActions.svelte, ConfirmDialog.svelte, notesStore.ts, noteRepository.ts
- **Key functions:** requestDelete(id), confirmDelete(id), deleteNote(id)

```mermaid
sequenceDiagram
  participant U as User
  participant A as NoteActions
  participant C as ConfirmDialog
  participant S as notesStore
  participant R as noteRepository
  participant DB as IndexedDB
  U->>A: Delete note
  A->>C: show confirm
  U->>C: Confirm permanent delete
  C->>S: confirmDelete(id)
  S->>R: deleteNote(id)
  R->>DB: delete(id)
  S-->>A: note removed from list
```
<!-- sdlc:auto:end runtime -->

<!-- sdlc:auto:start deployment-view -->
## Deployment View

| Name | Service | Runtime | Scaling | Environment |
|---|---|---|---|---|
| svelte_build | Static SPA bundle (Svelte 5 + Vite build output) | Served by static_server | n/a (single-user static assets) | dev |
| fastapi_static_host | FastAPI app serving the SPA and /healthz | AWS App Runner (container, FastAPI 0.115 on Uvicorn) | Single small instance, no autoscaling needed for one user | dev |
| postgres | PostgreSQL 16 (provisioned per approved stack, unused by MVP) | AWS RDS for PostgreSQL 16 (smallest instance) or local container in dev | n/a | dev |

| Source | Target | Protocol |
|---|---|---|
| svelte_build | fastapi_static_host | bundled/served |
| fastapi_static_host | postgres | unused (no connection in MVP) |

```mermaid
graph LR
  n_svelte_build["svelte_build<br/>Static SPA bundle (Svelte 5 + Vite build output)"]
  n_fastapi_static_host["fastapi_static_host<br/>FastAPI app serving the SPA and /healthz"]
  n_postgres["postgres<br/>PostgreSQL 16 (provisioned per approved stack, unused by MVP)"]
  n_svelte_build -->|"bundled/served"| n_fastapi_static_host
  n_fastapi_static_host -->|"unused (no connection in MVP)"| n_postgres
```
<!-- sdlc:auto:end deployment-view -->

<!-- sdlc:auto:start decisions -->
## Architecture Decisions

| Layer | Choice | ADR |
|---|---|---|
| Frontend | Svelte 5 | [ADR-0001](adr/frontend.md) |
| Backend | FastAPI 0.115 | [ADR-0002](adr/backend.md) |
| Database | PostgreSQL 16 | [ADR-0003](adr/database.md) |
| Cloud | AWS | [ADR-0004](adr/cloud.md) |
<!-- sdlc:auto:end decisions -->

<!-- sdlc:auto:start links -->
## Related Documents

- [Data Model](data-model.md)
- [API Specification](api/openapi.yaml)
- [Architecture Decision Records](adr/README.md)
<!-- sdlc:auto:end links -->
