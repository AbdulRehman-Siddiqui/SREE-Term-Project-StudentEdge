"""Student-Edge AI service (FastAPI). Runs locally only; there is no deployment setup on purpose.

Start it from ai-service/:  uvicorn app.main:app --host 0.0.0.0 --port 8000
"""

from fastapi import Depends, FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware

from .auth import verify_bearer_token
from .cv_ai import MAX_CALLS_PER_HOUR, AiUnavailable, CvInput, CvSuggestions, GeminiClient, RateLimiter, sanitize
from .settings import settings

app = FastAPI(title="Student-Edge AI service", version="0.2.0")
# The Expo web build runs in a browser on localhost, which needs CORS. Phones do not.
app.add_middleware(CORSMiddleware, allow_origin_regex=r"http://(localhost|127\.0\.0\.1)(:\d+)?", allow_methods=["*"], allow_headers=["*"])
gemini = GeminiClient(settings.gemini_api_key, settings.gemini_model)
limiter = RateLimiter(MAX_CALLS_PER_HOUR)


@app.get("/health")
def health() -> dict:
    """No sign-in needed. Shows which mode the service is in (never shows secrets)."""
    return {
        "status": "ok",
        "firebase_project_id": settings.firebase_project_id,
        "auth": "emulator" if settings.uses_auth_emulator else "real",
        "firestore": "emulator" if settings.firestore_emulator_host else "real",
        "gemini_configured": settings.gemini_api_key is not None,
        "gemini_model": gemini.model,
    }


@app.get("/me")
def me(user: dict = Depends(verify_bearer_token)) -> dict:
    """Signed-in check: send the Firebase ID token as 'Authorization: Bearer <token>'."""
    return {"uid": user["uid"], "email": user.get("email")}


@app.post("/cv/suggest", response_model=CvSuggestions)
def suggest_cv(cv: CvInput, user: dict = Depends(verify_bearer_token)) -> CvSuggestions:
    """Reworded summary and descriptions for the signed-in student's CV. Nothing is stored."""
    if not (cv.summary.strip() or any(p.description.strip() for p in cv.projects) or any(e.description.strip() for e in cv.experience)):
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Write a summary or a project or experience description first.")
    if not limiter.allow(user["uid"]):
        raise HTTPException(status.HTTP_429_TOO_MANY_REQUESTS, f"You can ask for AI suggestions {MAX_CALLS_PER_HOUR} times an hour. Try again later.")
    try:
        return sanitize(gemini.generate(cv), cv)
    except AiUnavailable as exc:
        raise HTTPException(status.HTTP_503_SERVICE_UNAVAILABLE, str(exc)) from exc
