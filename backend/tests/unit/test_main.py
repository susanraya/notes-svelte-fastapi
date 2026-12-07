"""Unit tests for US-010: open the app with no login.

GET / and GET /healthz carry no authentication guard, dependency, or redirect, and
GET / serves real HTML (the SPA entry point), not a stub placeholder. These tests
mount only `app.routers.api`'s router on a bare FastAPI app with no lifespan, so
they need no database: the full app (with its database-backed startup) is covered
by the integration tests.
"""

from fastapi import FastAPI
from fastapi.testclient import TestClient

from app.routers.api import router


def _client() -> TestClient:
    bare = FastAPI()
    bare.include_router(router)
    return TestClient(bare, raise_server_exceptions=False)


def test_ac026_root_serves_html_with_no_login_prompt() -> None:
    response = _client().get("/")

    assert response.status_code == 200
    assert "text/html" in response.headers["content-type"]
    assert "<html" in response.text.lower()


def test_ac026_root_requires_no_credentials_of_any_kind() -> None:
    response = _client().get("/")

    # No login/registration redirect and no credential challenge.
    assert response.status_code == 200
    assert response.status_code not in (401, 403)
    assert "location" not in response.headers


def test_ac027_root_is_identical_for_any_caller() -> None:
    response_a = _client().get("/")
    response_b = _client().get("/")

    assert response_a.status_code == response_b.status_code == 200
    assert response_a.text == response_b.text


def test_ac027_root_route_declares_no_dependency() -> None:
    """No per-caller authentication exists: the route has no FastAPI dependency at all,
    so nothing can reject a caller based on who they are."""
    root_route = next(route for route in router.routes if getattr(route, "path", None) == "/")

    assert root_route.dependencies == []


def test_healthz_is_open_and_reports_ok() -> None:
    response = _client().get("/healthz")

    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


def test_healthz_route_declares_no_dependency() -> None:
    healthz_route = next(
        route for route in router.routes if getattr(route, "path", None) == "/healthz"
    )

    assert healthz_route.dependencies == []
