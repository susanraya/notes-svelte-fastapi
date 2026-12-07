# Product Requirements

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start narrative -->
## Summary

### REQ-TECH-STACK · approved · source: requirements:technology-stack

Approved technology stack for the project: FastAPI backend, Svelte frontend, AWS cloud, PostgreSQL database (listed but unused).

- Backend: FastAPI 0.115 -- chosen because the product keeps all notes client-side with no server-side database, sync, or accounts, so the server's only job is serving the app's static files; FastAPI is the platform default and is simple and cheap to run for that purpose.
- Frontend: Svelte 5.
- Cloud: AWS -- the app just needs to be reachable in a browser on desktop and mobile; AWS can host the static web app reliably and inexpensively for a single user with no special scaling or regional needs.
- Database: PostgreSQL 16 -- notes are stored in the browser (IndexedDB/localStorage) by design; there is no server-side database holding notes, so PostgreSQL is the listed option but plays no actual part in storing notes unless accounts/cloud sync are added later.
Design must be against exactly this stack; no substitutions.

### REQ-SERVICES · approved · source: requirements:technology-stack

Describes what each backend/cloud service actually does given the local-only design.

- The FastAPI backend has essentially no backend work to do: it only hands the browser the app's static files.
- There is no server-side database, sync, or accounts service; PostgreSQL sits unused in this product as designed.
- AWS hosts the static web app so it is reachable from desktop and mobile browsers; no scaling or multi-region needs since there is no server-side data or accounts.

**Related:** REQ-TECH-STACK

### REQ-SCOPE · approved · source: requirements:scope

Defines what is in scope (lightweight delivery) and explicitly out of scope for this release.

In scope: create a plain-text note; edit a note with automatic saving; delete a note; single flat list of notes, most-recently-edited first; note title and preview derived from the first line; type-to-filter search across note text (case-insensitive); responsive layout for desktop and mobile browsers; open-access app with no login screen; notes stored in the browser locally with no backup/export/import; no accounts or sign-in; free to use with no payments or subscriptions.
Out of scope -- do not design or build: native mobile app, cloud sync / multi-device access, sharing/collaboration, user accounts.
Delivery scope: lightweight. Requirements version 1, status approved.

### REQ-FEAT-OPENING · approved · source: requirements:feature:Opening the app

Covers opening the app directly with no login and with no payment anywhere.

- Open the app with no login: opening the app goes straight to the notes list with no login, registration, or password prompt; anyone who can open the browser on the device can see and use the notes.
- Free with no payments: every feature can be used without any payment, billing, subscription, or paywall at any point.

### REQ-FEAT-LIST · approved · source: requirements:feature:Notes list

Covers the single flat notes list, its ordering, title/preview derivation, the empty state, and opening a note from the list.

- Single flat list of notes: no folders, tags, or categories; ordered most-recently-edited first; editing a note moves it to the top.
- Title and preview from first line: title taken from the note's first line, preview from its text; an empty note or one starting with a blank line shows a sensible placeholder (untitled) title.
- Empty notes state: a clear empty state is shown when there are no notes yet.
- Open a note from the list: selecting a note opens its full content in an editable view.

### REQ-FEAT-WRITING · approved · source: requirements:feature:Writing notes

Covers creating plain-text notes and automatic saving as the user types.

- Create a plain-text note: creating a new note opens an empty, editable note; once text is added and saved it appears in the list; only plain text is accepted.
- Plain text only: no rich-text formatting, markdown rendering, images, or attachments are applied or supported.
- Automatic saving as you type: changes save automatically with no save button; saved content persists after closing/reopening the note or reloading the app; the most-recently-edited time updates on each save.

### REQ-FEAT-DELETE · approved · source: requirements:feature:Deleting notes

Covers permanent deletion of a note with a confirmation step.

- Delete a note with confirmation: the user can delete an unwanted note; since deletion is permanent, the user is asked to confirm first; after confirming, the note is removed from the list and from local storage and does not reappear on reload.

### REQ-FEAT-SEARCH · approved · source: requirements:feature:Searching notes

Covers type-to-filter, case-insensitive search and its empty/clear states.

- Type-to-filter search: typing a search term filters the list as the user types, showing only notes whose text contains the term; matching is case-insensitive.
- Search empty state and clearing: an empty result state is shown when no notes match; clearing the search field shows the full list again, most recently edited first.

### REQ-FEAT-STORAGE · approved · source: requirements:feature:Local storage

Covers local-only persistence and the explicit absence of backup/export/import.

- Notes saved in this browser: notes are stored in the browser's local storage on this device, persisting across reopening the app on the same device/browser; no server-side database, cloud sync, or cross-device access.
- No backup, export, or import: no feature exists to back up, export, or import notes; notes exist only in local browser storage and are lost if that storage is cleared.

### REQ-FEAT-RESPONSIVE · approved · source: requirements:feature:Using on any screen

Covers responsive layout across desktop and mobile browsers, with no native app.

- Responsive layout for all screens: layout adapts to large desktop and small mobile screens so the list, note editing, and search stay usable everywhere; runs in the browser only, with no native iOS or Android app.

### NFR-001 · approved · source: requirements:NFR-001

Privacy: notes stay on the device only.

Every note is kept only in the browser's local storage on the one device; nothing written is sent to a server, saved to the cloud, or made available on any other device or browser.

### NFR-002 · approved · source: requirements:NFR-002

Security (accepted risk): app is open to anyone who can open it on the device.

By deliberate choice the app has no login, password, or authentication of any kind, so anyone who can open this browser on this device can read and change all the notes. This is an accepted risk, not an oversight.

### NFR-003 · approved · source: requirements:NFR-003

Availability (accepted risk): no backup or recovery of notes.

By deliberate choice there is no backup, export, or import; if the browser's storage is cleared or its data is deleted, the notes are gone permanently and cannot be recovered. This is an accepted risk, not an oversight.

### NFR-004 · approved · source: requirements:NFR-004

Compatibility: works in desktop and mobile browsers.

The app runs as a responsive web page that lays out and stays usable in modern desktop and mobile browsers, including creating, editing, deleting, and searching notes on both large and small screens; there is no native iOS or Android app.
<!-- sdlc:auto:end narrative -->

<!-- sdlc:auto:start summary -->
**Requirements version:** v1  
**Delivery scope:** lightweight  
**Approved:** 2026-12-07

**Capabilities in scope:** Create a plain-text note, Edit a note with automatic saving, Delete a note, Single flat list of notes, most-recently-edited first, Note title and preview derived from the first line, Type-to-filter search across note text (case-insensitive), Responsive layout for desktop and mobile browsers, Open-access app with no login screen, Notes stored in the browser locally, with no backup, export or import, No accounts or sign-in — anyone on the device can open the app, Free to use, with no payments or subscriptions

**Approved technology stack:**

| Layer | Choice | Rationale |
|---|---|---|
| backend | FastAPI | You deliberately chose to keep all notes in the browser with no server-side database, sync or accounts, so this product has essentially no backend work to do — the server's only job is to hand the browser the app files. FastAPI, the platform default, does that job simply and with very little to run or maintain, which keeps a free, no-accounts app cheap to host. |
| cloud | AWS | The app just needs to be reachable in a browser on desktop and mobile; AWS is the available option and can host the static web app reliably and inexpensively for a single user, with no special scaling or regional needs since there's no server-side data and no accounts. |
| database | PostgreSQL | Your notes are stored in the browser itself (IndexedDB/localStorage) by design — there is no server-side database holding anyone's notes, and that's the whole point of a private, local, single-device app. PostgreSQL is listed as the only database option; in practice it plays no part in storing notes here and would sit unused unless you later add accounts or cloud sync. |
| frontend | Svelte | — |
<!-- sdlc:auto:end summary -->

<!-- sdlc:auto:start epics -->
## EPIC-001: Note creation and editing

Allow the single user to create plain-text notes and edit them with automatic saving, with no rich formatting. Notes are plain text only — no rich text, markdown rendering, images, or attachments (open assumption).

### US-001: Create a plain-text note

**Priority:** critical

> As a user keeping personal notes, I want to create a new plain-text note, so that I can quickly capture a thought without any setup.

| ID | Given | When | Then |
|---|---|---|---|
| AC-001 | I have the app open | I choose to create a new note | an empty editable note opens ready for me to type plain text into |
| AC-002 | I have created a new note and typed some text | the note is saved | it appears in the notes list |
| AC-003 | I am creating a note | I type content | only plain text is accepted — no rich-text formatting, markdown rendering, images, or attachments are applied or supported |

### US-002: Edit a note with automatic saving

**Priority:** critical

> As a user keeping personal notes, I want my edits to save automatically as I type, so that I never have to remember to press save and never lose my changes.

| ID | Given | When | Then |
|---|---|---|---|
| AC-004 | I have an existing note open | I change its text | the changes are saved automatically without me pressing a save button |
| AC-005 | I have edited a note so it is auto-saved | I close and reopen the note or reload the app | the edited content is still present |
| AC-006 | I edit a note's text | the auto-save occurs | the note's most-recently-edited timestamp is updated |

## EPIC-002: Note list and organisation

Show all notes in a single flat list ordered by most recently edited first, with each entry's title and preview derived from the note's first line. There are no folders, tags, or categories (open assumption).

### US-003: View all notes in a single flat list

**Priority:** high

> As a user keeping personal notes, I want to see all my notes in one flat list, most recently edited first, so that I can find what I was last working on without navigating folders.

| ID | Given | When | Then |
|---|---|---|---|
| AC-007 | I have several notes | I open the app | all my notes appear in a single flat list with no folders, tags, or categories |
| AC-008 | I have several notes | the list is displayed | notes are ordered with the most recently edited note first |
| AC-009 | I edit an existing note | the edit is auto-saved | that note moves to the top of the list as the most recently edited |
| AC-010 | I have no notes | I open the app | I see an empty state indicating there are no notes yet |

### US-004: Derive note title and preview from the first line

**Priority:** high

> As a user keeping personal notes, I want each note in the list to show a title and preview taken from its first line, so that I can recognise notes at a glance without opening them.

| ID | Given | When | Then |
|---|---|---|---|
| AC-011 | a note whose first line is text | it is shown in the list | the note's title is derived from its first line |
| AC-012 | a note with content beyond the first line | it is shown in the list | a preview derived from the note text is shown alongside the title |
| AC-013 | a note that is empty or has a blank first line | it is shown in the list | a sensible placeholder title (such as an untitled indicator) is shown instead of a crash or blank entry |

### US-005: Open a note from the list

**Priority:** high

> As a user keeping personal notes, I want to open a note from the list to read and edit it, so that I can work with the note I selected.

| ID | Given | When | Then |
|---|---|---|---|
| AC-014 | I am viewing the notes list | I select a note | the full note content opens in an editable view |

## EPIC-003: Delete a note

Allow the user to delete a note they no longer want. Because there is no backup, export, or import, a deleted note cannot be recovered (data-safety decision).

### US-006: Delete a note

**Priority:** high

> As a user keeping personal notes, I want to delete a note I no longer want, so that my list stays relevant and uncluttered.

| ID | Given | When | Then |
|---|---|---|---|
| AC-015 | I have a note I no longer want | I delete it | the note is removed from the list and is no longer stored locally |
| AC-016 | I delete a note | I reload the app | the deleted note does not reappear |
| AC-017 | deletion is permanent because there is no backup, export, or import | I trigger deletion of a note | I am asked to confirm before the note is permanently removed |

## EPIC-004: Search and filter notes

Let the user filter the notes list by typing. Search is a case-insensitive substring match over note text that filters the list as the user types (open assumption).

### US-007: Type-to-filter search across note text

**Priority:** high

> As a user keeping personal notes, I want to filter my notes by typing a search term, so that I can quickly find a note among many.

| ID | Given | When | Then |
|---|---|---|---|
| AC-018 | I have several notes | I type text into the search field | the list filters as I type to show only notes whose text contains the typed term |
| AC-019 | I type a search term in a different letter case from the note text | the list filters | matching is case-insensitive so notes still match regardless of case |
| AC-020 | the search term matches no notes | the list filters | an empty result state is shown indicating no notes match |
| AC-021 | I have typed a search term | I clear the search field | the full list of notes is shown again, most recently edited first |

## EPIC-005: Local browser storage and data safety

Store all notes locally in the browser on the one device (IndexedDB/localStorage), with no backend database and no cloud. By the user's deliberate choice there is no backup, export, or import, so notes are lost if the browser's storage is cleared (data-safety decision and storage assumption).

### US-008: Persist notes locally in the browser

**Priority:** critical

> As a user keeping personal notes, I want my notes to be saved in this browser on this device, so that they are still there when I come back without any account or server.

| ID | Given | When | Then |
|---|---|---|---|
| AC-022 | I have created and edited notes | I close the browser and reopen the app on the same device and browser | my notes are still present |
| AC-023 | the app is running | I use it | notes are stored only in local browser storage on this device with no backend database, cloud sync, or cross-device access |

### US-009: Accept that cleared storage loses notes

**Priority:** medium

> As a user keeping personal notes, I want to understand that there is no backup, export, or import, so that I am not surprised that clearing browser storage removes my notes.

| ID | Given | When | Then |
|---|---|---|---|
| AC-024 | the app provides no backup, export, or import feature by deliberate choice | I look for a way to back up, export, or import notes | no such feature is present |
| AC-025 | my notes are stored only in local browser storage | that browser storage is cleared or the browser data is deleted | the notes are gone and cannot be recovered, consistent with there being no backup |

## EPIC-006: Open access and platform delivery

Deliver the product as a responsive web app for desktop and mobile browsers, free to use, with open access and no login screen — anyone on the device can open the app. There are no accounts or sign-in. No native app, cloud sync, sharing, or user accounts (scope exclusions).

### US-010: Open the app with no login

**Priority:** critical

> As a single user of this device, I want to open the app and use it immediately with no login or account, so that there is nothing to set up or remember.

| ID | Given | When | Then |
|---|---|---|---|
| AC-026 | the app has no accounts or sign-in | I open the app on this device | I go straight to my notes with no login, registration, or password prompt |
| AC-027 | the app is open-access on this device | anyone with access to the device and browser opens the app | they can see and use the notes, as there is no authentication of any kind |

### US-011: Use the app responsively on desktop and mobile browsers

**Priority:** high

> As a user keeping personal notes, I want the app layout to adapt to desktop and mobile browser screens, so that I can use it comfortably wherever I am on the same device.

| ID | Given | When | Then |
|---|---|---|---|
| AC-028 | I open the app in a modern desktop browser | the page loads | the list, note editing, and search are laid out and usable on a large screen |
| AC-029 | I open the app in a modern mobile browser | the page loads | the layout adapts to the small screen and remains usable for creating, editing, deleting, and searching notes |
| AC-030 | the product is a responsive web app | I look for a native iOS or Android app | there is none — it runs in the browser only |

### US-012: Use the app for free

**Priority:** medium

> As a user keeping personal notes, I want to use the app without any payment, so that I can keep notes at no cost.

| ID | Given | When | Then |
|---|---|---|---|
| AC-031 | the app is free | I use any feature | no payment, billing, subscription, or paywall is presented at any point |
<!-- sdlc:auto:end epics -->
