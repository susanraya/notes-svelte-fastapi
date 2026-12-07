"""US-010: Open the app with no login.

The app has no accounts, no sign-in mechanism and no credential store: there is
nothing a caller could authenticate with. These tests prove that `GET /` serves
the app's HTML shell directly, with no 401 and no redirect to any login or
registration page, and that this holds the same for any caller since there is
no session or per-caller authentication of any kind.
"""

from fastapi.testclient import TestClient


def test_tc003_root_endpoint_serves_app_directly_without_any_authentication(
    client: TestClient,
) -> None:
    """AC-026: opening the app's entry point never requires login, registration,
    or a password."""
    response = client.get("/")

    assert response.status_code == 200
    assert response.status_code != 401
    assert not (300 <= response.status_code < 400)
    body = response.text.lower()
    assert "<html" in body
    for marker in ("login", "log in", "sign in", "signin", "register", "password"):
        assert marker not in body


def test_tc005_root_endpoint_grants_identical_access_regardless_of_caller_or_session(
    client: TestClient,
) -> None:
    """AC-027: two unrelated clients, neither sending cookies or credentials,
    both reach the app the same way, proving there is no per-user or
    per-session authentication."""
    client_a = TestClient(client.app)
    client_b = TestClient(client.app)

    response_a = client_a.get("/")
    assert response_a.status_code == 200

    response_b = client_b.get("/")
    assert response_b.status_code == 200

    assert response_a.text == response_b.text
