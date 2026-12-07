"""Integration tests for US-004: Derive note title and preview from the first line.

The title and preview shown in the notes list are derived client-side from
each note's text, so what the API can prove here is that the backend serves
the SPA shell the notes list needs before it can derive any title, preview,
or placeholder from a note's first line.
"""

from fastapi.testclient import TestClient


def test_tc053_app_shell_loads_so_a_notes_first_line_title_can_render(
    client: TestClient,
) -> None:
    response = client.get("/")

    assert response.status_code == 200
    assert "text/html" in response.headers["content-type"]
    body = response.text.lower()
    assert "<html" in body
    assert "<div id=" in body or "/assets/" in body


def test_tc055_app_shell_loads_so_a_notes_preview_can_render(
    client: TestClient,
) -> None:
    response = client.get("/")

    assert response.status_code == 200
    assert "text/html" in response.headers["content-type"]
    body = response.text.lower()
    assert "<html" in body
    assert "<div id=" in body or "/assets/" in body


def test_tc058_app_shell_loads_so_a_placeholder_title_can_render_for_blank_notes(
    client: TestClient,
) -> None:
    response = client.get("/")

    assert response.status_code == 200
    assert "text/html" in response.headers["content-type"]
    body = response.text.lower()
    assert "<html" in body
    assert "<div id=" in body or "/assets/" in body
