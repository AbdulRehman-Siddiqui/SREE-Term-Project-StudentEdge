# Student-Edge AI service (FastAPI)

A small local service for the AI CV suggestions (Gemini, free tier). It runs on your computer only: this repo has no deployment setup for it, on purpose (free-tier rule).

## Run

Needs Python 3.10 or newer.

```bash
cd ai-service
python -m venv .venv
.venv\Scripts\activate        # Windows (macOS/Linux: source .venv/bin/activate)
pip install -r requirements.txt
cp .env.example .env          # then fill it in
uvicorn app.main:app --host 0.0.0.0 --port 8000
```

`--host 0.0.0.0` lets the Android emulator (http://10.0.2.2:8000) and a phone on the same Wi-Fi reach it.

## Endpoints

- `GET /health` needs no sign-in. It shows the project, whether Auth and Firestore are real or emulated, and whether a Gemini key is set. It never shows the key.
- `GET /me` needs `Authorization: Bearer <Firebase ID token>`. It returns the signed-in user's uid and email.
- `POST /cv/suggest` needs the token. It takes the CV text (no contact details) and returns reworded `summary`, `projects` and `experience` plus up to 3 `tips`. Limit: 10 requests per student per hour.

Tests: `.venv\Scripts\python -m pytest -q` (Gemini is faked, so they use no quota).

## Real or emulator

Match the app's switches in the root `.env`:

| App `.env` | `ai-service/.env` |
|---|---|
| `EXPO_PUBLIC_EMULATE_AUTH=false` (real Auth) | leave `FIREBASE_AUTH_EMULATOR_HOST` empty |
| `EXPO_PUBLIC_EMULATE_AUTH=true` | `FIREBASE_AUTH_EMULATOR_HOST=127.0.0.1:9099` |
| `EXPO_PUBLIC_EMULATE_FIRESTORE=false` (real Firestore) | leave `FIRESTORE_EMULATOR_HOST` empty |
| `EXPO_PUBLIC_EMULATE_FIRESTORE=true` | `FIRESTORE_EMULATOR_HOST=127.0.0.1:8080` |

Tokens are checked with `FIREBASE_PROJECT_ID` alone (no service-account key file). If the project ID is empty, the service uses `demo-studentedge`, which only works with the Auth emulator.
