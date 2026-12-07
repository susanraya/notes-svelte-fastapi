"""Integration tests for US-001: Create a plain-text note.

These cases exercise the app's entry point (GET /), which serves the Svelte SPA
that lets a user open a new note, see the notes list, and type plain text only.
The notes themselves are created and stored client-side, so what the API can
prove here is that the entry page is served, and that it carries no rich-text,
markdown, image, or attachment capability.
"""

from fastapi.testclient import TestClient


def test_tc019_app_entry_point_serves_the_spa_needed_to_create_a_note(
    client: TestClient,
) -> None:
    response = client.get("/")

    assert response.status_code == 200
    assert "text/html" in response.headers["content-type"]
    body = response.text.lower()
    assert "<html" in body
    assert "svelte" in body or "/assets/" in body or "<div id=" in body


def test_tc021_app_entry_point_is_served_so_the_notes_list_can_display_saved_notes(
    client: TestClient,
) -> None:
    response = client.get("/")

    assert response.status_code == 200
    assert "text/html" in response.headers["content-type"]
    body = response.text.lower()
    assert "<html" in body
    assert "<div id=" in body or "/assets/" in body


def test_tc024_served_app_contains_no_rich_text_or_markdown_rendering_capability(
    client: TestClient,
) -> None:
    response = client.get("/")

    assert response.status_code == 200
    body = response.text.lower()

    forbidden_terms = [
        "markdown",
        "marked.js",
        "remark",
        "showdown",
        "tiptap",
        "quill",
        "draft-js",
        "contenteditable",
        "wysiwyg",
        "image-upload",
        "attachment",
    ]
    for term in forbidden_terms:
        assert term not in body, f"found {term!r} in served app page, implying rich content support"
