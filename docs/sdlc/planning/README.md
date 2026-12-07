# Planning

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start narrative -->
### EPIC-001 · approved · source: planning:EPIC-001

Covers creating plain-text notes and editing them with automatic saving. No rich text, markdown, images, or attachments are in scope.

Goal: allow the single user to create plain-text notes and edit them with automatic saving, with no rich formatting (open assumption: notes are plain text only). Stories: US-001 (create a plain-text note), US-002 (edit with automatic saving).

**Related:** US-001, US-002

### EPIC-002 · approved · source: planning:EPIC-002

Covers showing all notes in one flat, recency-ordered list with derived titles/previews, and opening a note from that list.

Goal: show all notes in a single flat list ordered by most recently edited first, with each entry's title and preview derived from the note's first line; no folders, tags, or categories (open assumption). Stories: US-003 (view flat list, most recent first), US-004 (derive title/preview from first line), US-005 (open a note from the list).

**Related:** US-003, US-004, US-005

### EPIC-003 · approved · source: planning:EPIC-003

Covers deleting an unwanted note, with permanent removal since there is no backup/export/import.

Goal: allow the user to delete a note they no longer want. Because there is no backup, export, or import, a deleted note cannot be recovered (data-safety decision). Story: US-006 (delete a note).

**Related:** US-006

### EPIC-004 · approved · source: planning:EPIC-004

Covers type-to-filter search across note text.

Goal: let the user filter the notes list by typing. Search is a case-insensitive substring match over note text that filters the list as the user types (open assumption). Story: US-007 (type-to-filter search across note text).

**Related:** US-007

### EPIC-005 · approved · source: planning:EPIC-005

Covers storing all notes locally in the browser on one device, with no backend, cloud, backup, export, or import.

Goal: store all notes locally in the browser on the one device (IndexedDB/localStorage), with no backend database and no cloud. By deliberate choice there is no backup, export, or import, so notes are lost if browser storage is cleared (data-safety decision and storage assumption). Stories: US-008 (persist notes locally in the browser), US-009 (accept that cleared storage loses notes).

**Related:** US-008, US-009

### EPIC-006 · approved · source: planning:EPIC-006

Covers delivering the product as a free, responsive, open-access web app with no login, accounts, or native app.

Goal: deliver the product as a responsive web app for desktop and mobile browsers, free to use, with open access and no login screen -- anyone on the device can open the app; no accounts or sign-in. No native app, cloud sync, sharing, or user accounts (scope exclusions). Stories: US-010 (open the app with no login), US-011 (responsive on desktop and mobile), US-012 (use the app for free).

**Related:** US-010, US-011, US-012

### SPRINT-1 · approved · source: plan:SPRINT-1

First sprint of the approved version-1 plan: builds the app shell with no login, the local persistence layer, and basic note creation with auto-save.

Goal: App shell with no login, local persistence layer, and basic note creation/auto-save. Capacity: 20 points. Goal wording maps to EPIC-001 (note creation/auto-save), EPIC-005 (local persistence layer), and EPIC-006 (no-login app shell); the plan input does not explicitly list which individual stories are assigned to this sprint.

**Related:** EPIC-001, EPIC-005, EPIC-006

### SPRINT-2 · approved · source: plan:SPRINT-2

Second sprint of the approved version-1 plan: completes the notes list experience including ordering, title/preview, opening, deletion, search, and responsive layout.

Goal: Full notes list experience: ordering, title/preview, open, delete, search, and responsive layout. Capacity: 20 points. Goal wording maps to EPIC-002 (list ordering/title/preview/open), EPIC-003 (delete), EPIC-004 (search), and EPIC-006 (responsive layout); the plan input does not explicitly list which individual stories are assigned to this sprint.

**Related:** EPIC-002, EPIC-003, EPIC-004, EPIC-006
<!-- sdlc:auto:end narrative -->
