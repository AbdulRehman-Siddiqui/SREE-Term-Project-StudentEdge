"""Student-Edge AI service (FastAPI). Runs locally only; there is no deployment setup on purpose.

Start it from ai-service/:  uvicorn app.main:app --host 0.0.0.0 --port 8000
"""

from fastapi import Depends, FastAPI

from .auth import verify_bearer_token
from .settings import settings

app = FastAPI(title="Student-Edge AI service", version="0.1.0")


@app.get("/health")
def health() -> dict:
    """No sign-in needed. Shows which mode the service is in (never shows secrets)."""
    return {
        "status": "ok",
        "firebase_project_id": settings.firebase_project_id,
        "auth": "emulator" if settings.uses_auth_emulator else "real",
        "firestore": "emulator" if settings.firestore_emulator_host else "real",
        "gemini_configured": settings.gemini_api_key is not None,
        "gemini_model": settings.gemini_model,
    }


@app.get("/me")
def me(user: dict = Depends(verify_bearer_token)) -> dict:
    """Signed-in check: send the Firebase ID token as 'Authorization: Bearer <token>'."""
    return {"uid": user["uid"], "email": user.get("email")}
