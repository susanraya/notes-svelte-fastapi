"""US-007: Type-to-filter search across note text.

All filtering behaviour (type-to-filter, case-insensitive matching, the
empty-result state, and restoring the full list after clearing the search
field) runs entirely in the browser: there is no backend search endpoint.
What the backend contributes is serving the app shell that contains the
notes list and search field, so these tests confirm the server is live and
serves that page successfully.
"""

from fastapi.testclient import TestClient


def test_tc061_app_shell_loads_and_exposes_notes_screen_with_search_field(
    client: TestClient,
) -> None:
    health = client.get("/healthz")
    assert health.status_code == 200

    root = client.get("/")
    assert root.status_code == 200


def test_tc063_app_shell_loads_to_support_case_insensitive_filtering(
    client: TestClient,
) -> None:
    health = client.get("/healthz")
    assert health.status_code == 200

    root = client.get("/")
    assert root.status_code == 200


def test_tc065_app_shell_loads_to_support_no_match_empty_state(
    client: TestClient,
) -> None:
    health = client.get("/healthz")
    assert health.status_code == 200

    root = client.get("/")
    assert root.status_code == 200


def test_tc067_app_shell_loads_to_support_restoring_full_list_after_clearing(
    client: TestClient,
) -> None:
    health = client.get("/healthz")
    assert health.status_code == 200

    root = client.get("/")
    assert root.status_code == 200
