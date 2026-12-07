"""US-006: Delete a note.

Deletion, the reload-persistence check, and the confirmation prompt are all
client-side behaviors backed entirely by the device's local storage; the
backend holds no note data and exposes no deletion endpoint. The only
backend-observable behavior this story touches is that the app shell itself
still loads, so the device can run its local delete feature at all.
"""

from fastapi.testclient import TestClient


def test_tc049_app_shell_loads_successfully_to_support_note_deletion(
    client: TestClient,
) -> None:
    response = client.get("/")

    assert response.status_code == 200
    body = response.text.lower()
    assert "notes" in body
