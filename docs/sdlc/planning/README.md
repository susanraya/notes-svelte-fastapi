# Planning

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start narrative -->
### EPIC-001 · approved · source: planning:EPIC-001

Note creation and editing: let the single user create plain-text notes and edit them with automatic saving, with no rich formatting.

Notes are plain text only -- no rich text, markdown rendering, images, or attachments (open assumption).

**Related:** US-001, US-002

### EPIC-002 · approved · source: planning:EPIC-002

Note list and organisation: show all notes in a single flat list ordered by most recently edited first, with title and preview derived from the first line.

There are no folders, tags, or categories (open assumption).

**Related:** US-003, US-004, US-005

### EPIC-003 · approved · source: planning:EPIC-003

Delete a note: allow the user to delete a note they no longer want.

Because there is no backup, export, or import, a deleted note cannot be recovered (data-safety decision).

**Related:** US-006

### EPIC-004 · approved · source: planning:EPIC-004

Search and filter notes: let the user filter the notes list by typing.

Search is a case-insensitive substring match over note text that filters the list as the user types (open assumption).

**Related:** US-007

### EPIC-005 · approved · source: planning:EPIC-005

Local browser storage and data safety: store all notes locally in the browser on the one device, with no backend database and no cloud.

By the user's deliberate choice there is no backup, export, or import, so notes are lost if the browser's storage is cleared (data-safety decision and storage assumption).

**Related:** US-008, US-009

### EPIC-006 · approved · source: planning:EPIC-006

Open access and platform delivery: deliver the product as a responsive web app for desktop and mobile browsers, free to use, with open access and no login screen.

No native app, cloud sync, sharing, or user accounts (scope exclusions); anyone on the device can open the app, and there are no accounts or sign-in.

**Related:** US-010, US-011, US-012
<!-- sdlc:auto:end narrative -->
