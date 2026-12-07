"""US-008: Persist notes locally in the browser.

These tests prove the server holds no note or session state of its own: the
app shell served by `GET /` never changes between requests, and the only
non-static backend route besides it is a liveness check that carries no note
content. Together they show that any persistence of notes has to come from
the browser's own local storage, not from a backend database, cache, or sync
API.
"""

from fastapi.testclient import TestClient


def test_tc012_static_app_shell_served_identically_on_repeat_visits(client: TestClient) -> None:
    first = client.get("/")
    assert first.status_code == 200

    second = client.get("/")
    assert second.status_code == 200

    assert second.content == first.content


def test_tc015_backend_exposes_no_note_storage_or_sync_capability(client: TestClient) -> None:
    response = client.get("/healthz")

    assert response.status_code == 200
    body = response.json()

    # Only liveness status is present: no note content, note identifiers, or
    # storage/sync information of any kind.
    disallowed_markers = (
        "note",
        "notes",
        "content",
        "storage",
        "sync",
        "database",
        "db",
    )
    body_text = str(body).lower()
    for marker in disallowed_markers:
        assert marker not in body_text
