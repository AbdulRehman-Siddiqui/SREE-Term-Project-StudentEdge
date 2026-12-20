"""Firebase ID-token check for the AI service.

Uses only the project ID: no service-account key file is needed, because checking an ID token
only needs Google's public signing keys. When FIREBASE_AUTH_EMULATOR_HOST is set, firebase-admin
accepts the Auth emulator's unsigned tokens instead, so the same code works in both modes.
"""

import firebase_admin
from fastapi import Header, HTTPException, status
from firebase_admin import auth as fb_auth
from firebase_admin import credentials
from google.auth.credentials import AnonymousCredentials

from .settings import settings



class _NoKey(credentials.Base):
    """Checking ID tokens only needs Google's public keys, so no service-account key is used."""

    def get_credential(self):
        return AnonymousCredentials()


_app = firebase_admin.initialize_app(_NoKey(), options={"projectId": settings.firebase_project_id})


def verify_bearer_token(authorization: str | None = Header(default=None)) -> dict:
    """FastAPI dependency: returns the decoded Firebase token or answers 401."""
    if not authorization or not authorization.lower().startswith("bearer "):
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Sign in to Student-Edge first.")
    token = authorization.split(" ", 1)[1].strip()
    try:
        return fb_auth.verify_id_token(token, app=_app)
    except Exception as exc:  # expired, revoked, wrong project, malformed...
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Your session is not valid. Sign in again.") from exc
