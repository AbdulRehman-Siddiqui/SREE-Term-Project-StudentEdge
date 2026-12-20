"""Settings for the AI service, read from ai-service/.env (never committed)."""

import os
from dataclasses import dataclass
from pathlib import Path

from dotenv import load_dotenv

# Load ai-service/.env. Real environment variables win over the file.
load_dotenv(Path(__file__).resolve().parent.parent / ".env", override=False)


def _blank_to_none(name: str) -> str | None:
    value = os.getenv(name, "").strip()
    return value or None


@dataclass(frozen=True)
class Settings:
    gemini_api_key: str | None
    gemini_model: str | None
    firebase_project_id: str
    auth_emulator_host: str | None
    firestore_emulator_host: str | None

    @property
    def uses_auth_emulator(self) -> bool:
        return self.auth_emulator_host is not None


def load_settings() -> Settings:
    auth_host = _blank_to_none("FIREBASE_AUTH_EMULATOR_HOST")
    firestore_host = _blank_to_none("FIRESTORE_EMULATOR_HOST")
    # firebase-admin reads these variables itself, so blank lines in .env must not leave an
    # empty value behind (an empty FIREBASE_AUTH_EMULATOR_HOST would still switch to the emulator).
    for name, value in (("FIREBASE_AUTH_EMULATOR_HOST", auth_host), ("FIRESTORE_EMULATOR_HOST", firestore_host)):
        if value is None:
            os.environ.pop(name, None)
    project = _blank_to_none("FIREBASE_PROJECT_ID") or "demo-studentedge"
    return Settings(
        gemini_api_key=_blank_to_none("GEMINI_API_KEY"),
        gemini_model=_blank_to_none("GEMINI_MODEL"),
        firebase_project_id=project,
        auth_emulator_host=auth_host,
        firestore_emulator_host=firestore_host,
    )


settings = load_settings()
