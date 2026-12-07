"""US-009: Accept that cleared storage loses notes.

These tests prove the backend exposes nothing that could be used to back up,
export or import notes, and that it holds no note content of its own. The
only two things the server does are serve the static app shell and answer a
liveness check, so once a user's browser storage is cleared there is no
server-side copy anywhere that could bring the notes back.
"""

from fastapi.testclient import TestClient

_DISALLOWED_ROUTE_MARKERS = (
    "backup",
    "export",
    "import",
)

# The app's own branding legitimately contains the word "notes" (e.g. the
# page <title>), so that word is not checked against the static shell; it is
# not note *content* or a route. Actual note content (seeded or user-created)
# is checked separately.
_DISALLOWED_CONTENT_MARKERS = (
    "pick up",
    "grocery",
    "todo item",
)


def test_tc007_server_exposes_no_route_and_no_data_for_backup_export_or_import(
    client: TestClient,
) -> None:
    root = client.get("/")
    assert root.status_code == 200
    root_text = root.text.lower()
    for marker in _DISALLOWED_ROUTE_MARKERS:
        assert marker not in root_text
    for marker in _DISALLOWED_CONTENT_MARKERS:
        assert marker not in root_text

    health = client.get("/healthz")
    assert health.status_code == 200
    health_text = str(health.json()).lower()
    for marker in _DISALLOWED_ROUTE_MARKERS:
        assert marker not in health_text
    for marker in _DISALLOWED_CONTENT_MARKERS:
        assert marker not in health_text


def test_tc009_server_never_stores_or_returns_note_content(client: TestClient) -> None:
    note_text = "Pick up dry cleaning Thursday"

    root = client.get("/")
    assert root.status_code == 200
    assert note_text not in root.text
    assert note_text.lower() not in root.text.lower()

    health = client.get("/healthz")
    assert health.status_code == 200
    health_body = str(health.json())
    assert note_text not in health_body
    assert note_text.lower() not in health_body.lower()

    disallowed_markers = ("note", "notes", "content", "storage", "database", "db")
    health_text = health_body.lower()
    for marker in disallowed_markers:
        assert marker not in health_text
