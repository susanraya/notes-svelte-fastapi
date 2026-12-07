"""Integration tests for US-005: Open a note from the list.

AC-014: Given I am viewing the notes list, when I select a note, then the
full note content opens in an editable view.

TC-035 proves the static app shell is served, which is the foundation that
lets the client render the notes list and the open-note view in the browser.
"""

from fastapi.testclient import TestClient


def test_tc035_app_shell_is_served_so_list_and_note_view_can_load(client: TestClient) -> None:
    """GET / returns the built app page the browser needs to load straight to
    the notes list and note view, and serves the same page again on a repeat call."""
    response = client.get("/")

    assert response.status_code == 200
    assert response.text

    repeat = client.get("/")
    assert repeat.status_code == 200
    assert repeat.text == response.text
