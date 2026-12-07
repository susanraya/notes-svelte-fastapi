"""US-011: Use the app responsively on desktop and mobile browsers.

These tests prove the backend serves one single app page, with no device
detection and no native-app redirect, leaving the responsive layout entirely
to the client-side app: the server has nothing resembling an iOS or Android
backend.
"""

from fastapi.testclient import TestClient

_NATIVE_APP_MARKERS = (
    "app store",
    "play store",
    "itunes.apple.com",
    "play.google.com",
    "itms-apps://",
    "market://",
)


def test_tc037_app_shell_loads_for_desktop_entry(client: TestClient) -> None:
    response = client.get("/")

    assert response.status_code == 200
    assert "text/html" in response.headers["content-type"]
    assert "<html" in response.text.lower()
    assert "location" not in response.headers
    for marker in _NATIVE_APP_MARKERS:
        assert marker not in response.text.lower()


def test_tc039_app_shell_is_identical_regardless_of_device_type(client: TestClient) -> None:
    desktop_response = client.get("/")

    mobile_response = client.get(
        "/",
        headers={
            "User-Agent": (
                "Mozilla/5.0 (iPhone; CPU iPhone OS 14_0 like Mac OS X) AppleWebKit/605.1.15"
            )
        },
    )

    assert desktop_response.status_code == 200
    assert mobile_response.status_code == 200
    assert "location" not in mobile_response.headers
    assert mobile_response.text == desktop_response.text


def test_tc041_no_native_app_redirect_and_liveness_check_exposes_no_native_backend(
    client: TestClient,
) -> None:
    root = client.get("/")
    assert root.status_code == 200
    root_text = root.text.lower()
    for marker in _NATIVE_APP_MARKERS:
        assert marker not in root_text

    health = client.get("/healthz")
    assert health.status_code == 200
    health_body = str(health.json()).lower()
    for marker in _NATIVE_APP_MARKERS:
        assert marker not in health_body
    assert "ios" not in health_body
    assert "android" not in health_body
