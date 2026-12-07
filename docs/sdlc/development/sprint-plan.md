# Sprint Plan

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start sprints -->
## Sprint 1: Sprint 1

App shell with no login, local persistence layer, and basic note creation/auto-save

Capacity: 20 points · Committed: 18

| Key | Type | Title | Points | Role | Depends on |
|---|---|---|---|---|---|
| US-001 | Story | Create a plain-text note | 3 | frontend-agent | US-008 |
| US-002 | Story | Edit a note with automatic saving | 5 | frontend-agent | US-001 |
| US-008 | Story | Persist notes locally in the browser | 5 | frontend-agent | — |
| US-009 | Story | Accept that cleared storage loses notes | 1 | frontend-agent | US-008 |
| US-010 | Story | Open the app with no login | 3 | backend-agent | — |
| US-012 | Story | Use the app for free | 1 | frontend-agent | — |

## Sprint 2: Sprint 2

Full notes list experience: ordering, title/preview, open, delete, search, and responsive layout

Capacity: 20 points · Committed: 20

| Key | Type | Title | Points | Role | Depends on |
|---|---|---|---|---|---|
| US-003 | Story | View all notes in a single flat list | 3 | frontend-agent | US-001, US-002 |
| US-004 | Story | Derive note title and preview from the first line | 2 | frontend-agent | US-003 |
| US-005 | Story | Open a note from the list | 2 | frontend-agent | US-003 |
| US-006 | Story | Delete a note | 3 | frontend-agent | US-003 |
| US-007 | Story | Type-to-filter search across note text | 5 | frontend-agent | US-003 |
| US-011 | Story | Use the app responsively on desktop and mobile browsers | 5 | frontend-agent | US-003, US-005, US-006, US-007 |

## Unscheduled

_Nothing unscheduled._
<!-- sdlc:auto:end sprints -->
