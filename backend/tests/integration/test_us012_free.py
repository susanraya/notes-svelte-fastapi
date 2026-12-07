"""Integration tests for US-012: Use the app for free."""

import re

from fastapi.testclient import TestClient

_FORBIDDEN_WORDS = ["payment", "billing", "subscription", "paywall"]


def test_tc001_loading_the_app_serves_content_with_no_payment_or_billing_material(
    client: TestClient,
) -> None:
    """GET / returns 200 and the page has no payment, billing, subscription or paywall
    text, script, or reference anywhere in it."""
    response = client.get("/")

    assert response.status_code == 200
    body = response.text
    lowered = body.lower()
    for word in _FORBIDDEN_WORDS:
        assert not re.search(word, lowered), f"found forbidden word {word!r} in served page"
