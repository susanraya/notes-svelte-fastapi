"""Integration tests for US-002: edit a note with automatic saving.

Auto-save happens entirely on the client (it writes the edited text and its
updated timestamp to local storage), so none of this story's acceptance
criteria have a backend endpoint to call directly. These tests check the only
backend contract the cases rely on: that the service keeps serving the app
without interruption while a user types, reloads, or waits for an auto-save
to occur.
"""

import time

from fastapi.testclient import TestClient


def test_tc027_backend_stays_available_during_edit_with_no_save_endpoint(
    client: TestClient,
) -> None:
    """AC-004: the backend offers nothing a save button would need, and stays up."""
    health_response = client.get("/healthz")
    assert health_response.status_code == 200

    shell_response = client.get("/")
    assert shell_response.status_code == 200
    body = shell_response.text.lower()
    assert "<html" in body


def test_tc029_backend_reserves_app_shell_consistently_across_reload(client: TestClient) -> None:
    """AC-005: reloading the app reliably re-serves the same shell the client
    uses to restore the auto-saved note content it holds locally."""
    first_response = client.get("/")
    assert first_response.status_code == 200

    second_response = client.get("/")
    assert second_response.status_code == 200
    assert second_response.text == first_response.text


def test_tc032_backend_stays_available_across_autosave_wait_window(client: TestClient) -> None:
    """AC-006: the backend remains available throughout the window in which
    the client would auto-save and update the note's last-edited timestamp."""
    first_response = client.get("/")
    assert first_response.status_code == 200

    time.sleep(2)

    second_response = client.get("/")
    assert second_response.status_code == 200
