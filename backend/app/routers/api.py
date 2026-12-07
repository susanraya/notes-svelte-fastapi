"""Routes for API.

Serves the built Svelte SPA at GET / and a liveness check at GET /healthz, with
no authentication layer, guard, or redirect of any kind (AC-026, AC-027,
NFR-002: the app has deliberately no login on this device).
"""

from pathlib import Path

from fastapi import APIRouter
from fastapi.responses import FileResponse

router = APIRouter(tags=["API"])

# backend/app/routers/api.py -> backend/app -> backend -> repository root
_REPO_ROOT = Path(__file__).resolve().parent.parent.parent.parent
_DIST_INDEX = _REPO_ROOT / "frontend" / "dist" / "index.html"
# Before the SPA is built (local dev, or this service's own tests), fall back to the
# frontend's source index.html so the entry point is always served, never a 404.
_SOURCE_INDEX = _REPO_ROOT / "frontend" / "index.html"


@router.get("/")
async def get_root() -> FileResponse:
    """Serve the built Svelte SPA (index.html and referenced static assets). Entry point that
    lets the browser load the app and go straight to the notes with no login, registration,
    or password prompt, and with no authentication of any kind (AC-026, AC-027)."""
    index = _DIST_INDEX if _DIST_INDEX.is_file() else _SOURCE_INDEX
    return FileResponse(index, media_type="text/html")


@router.get("/healthz")
async def get_healthz() -> dict[str, str]:
    """Liveness check for the static server, used by the hosting platform. Open to anyone,
    like every route here: this app has no authentication of any kind."""
    return {"status": "ok"}
