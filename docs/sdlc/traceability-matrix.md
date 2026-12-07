# Traceability Matrix

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start legend -->
Built from recorded links, not written by a model: requirement key → plan item (`source_stable_key`) → development ticket (`stable_key`) → the ticket's test steps → the last live deployment that started after the work finished. **AC tests** counts the story's acceptance criteria that have a test case, and those whose test cases all passed in the latest finished E2E run. **Tests** counts the tests written for the story, and **Result** how many last passed, how many failed and when, as of this page's generation; the Documentation tab shows them live.
<!-- sdlc:auto:end legend -->

<!-- sdlc:auto:start matrix -->
| Requirement | Epic | Title | Plan items | Sprint | Design | Code | Commits | Ticket | Test step | Tests | Result | AC tests | Deployed |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| US-001 | EPIC-001 | Create a plain-text note | US-001 | 1 | local_store, note, web_app | — | — | not started | not run | 0 | No tests | 0/3 tested · 0/3 passing | — |
| US-002 | EPIC-001 | Edit a note with automatic saving | US-002 | 1 | local_store, note, web_app | — | — | not started | not run | 0 | No tests | 0/3 tested · 0/3 passing | — |
| US-003 | EPIC-002 | View all notes in a single flat list | US-003 | 2 | local_store, note, web_app | — | — | not started | not run | 0 | No tests | 0/4 tested · 0/4 passing | — |
| US-004 | EPIC-002 | Derive note title and preview from the first line | US-004 | 2 | note, web_app | — | — | not started | not run | 0 | No tests | 0/3 tested · 0/3 passing | — |
| US-005 | EPIC-002 | Open a note from the list | US-005 | 2 | note, web_app | — | — | not started | not run | 0 | No tests | 0/1 tested · 0/1 passing | — |
| US-006 | EPIC-003 | Delete a note | US-006 | 2 | local_store, note, web_app | — | — | not started | not run | 0 | No tests | 0/3 tested · 0/3 passing | — |
| US-007 | EPIC-004 | Type-to-filter search across note text | US-007 | 2 | note, web_app | — | — | not started | not run | 0 | No tests | 0/4 tested · 0/4 passing | — |
| US-008 | EPIC-005 | Persist notes locally in the browser | US-008 | 1 | local_store, note, web_app | — | — | not started | not run | 0 | No tests | 0/2 tested · 0/2 passing | — |
| US-009 | EPIC-005 | Accept that cleared storage loses notes | US-009 | 1 | local_store, note, web_app | — | — | not started | not run | 0 | No tests | 0/2 tested · 0/2 passing | — |
| US-010 | EPIC-006 | Open the app with no login | US-010 | 1 | GET /, GET /healthz, static_server, web_app | — | — | not started | not run | 0 | No tests | 0/2 tested · 0/2 passing | — |
| US-011 | EPIC-006 | Use the app responsively on desktop and mobile browsers | US-011 | 2 | web_app | — | — | not started | not run | 0 | No tests | 0/3 tested · 0/3 passing | — |
| US-012 | EPIC-006 | Use the app for free | US-012 | 1 | web_app | — | — | not started | not run | 0 | No tests | 0/1 tested · 0/1 passing | — |
<!-- sdlc:auto:end matrix -->
