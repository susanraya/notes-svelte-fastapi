"""US-003: View all notes in a single flat list.

The backend for this story serves only the static app shell and a liveness
check: the flat list, its most-recently-edited ordering, the reorder on
auto-save, and the empty state are all client-side behaviours over notes
held in local browser storage. There is no note-specific endpoint to call,
so the one shared server-reachability check below (TC-043) stands in as the
precondition for every criterion in this story.
"""

from fastapi.testclient import TestClient


def test_tc043_app_shell_and_health_check_respond_so_the_notes_list_can_load(
    client: TestClient,
) -> None:
    health_response = client.get("/healthz")
    assert health_response.status_code == 200

    root_response = client.get("/")
    assert root_response.status_code == 200
    assert "text/html" in root_response.headers.get("content-type", "")
