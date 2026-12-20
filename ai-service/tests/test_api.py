import os

os.environ["FIREBASE_AUTH_EMULATOR_HOST"] = ""  # tests never contact Firebase

from fastapi.testclient import TestClient

from app import main
from app.auth import verify_bearer_token


class FakeGemini:
    model = "fake"

    def generate(self, cv):
        return {"summary": "Computer science student who builds mobile apps.", "projects": [{"index": 0, "text": "Built a bus tracking app"}], "experience": [], "tips": ["Add a GitHub link"]}


main.app.dependency_overrides[verify_bearer_token] = lambda: {"uid": "student1"}
main.gemini = FakeGemini()
client = TestClient(main.app)


def test_suggest_returns_reworded_text():
    r = client.post("/cv/suggest", json={"summary": "i like apps", "projects": [{"title": "Bus", "description": "bus app"}]})
    assert r.status_code == 200
    assert r.json()["projects"] == ["Built a bus tracking app"]
    assert r.json()["tips"] == ["Add a GitHub link"]


def test_nothing_to_improve_is_400():
    assert client.post("/cv/suggest", json={"summary": "  "}).status_code == 400


def test_requires_sign_in():
    main.app.dependency_overrides.clear()
    try:
        assert client.post("/cv/suggest", json={"summary": "x"}).status_code == 401
    finally:
        main.app.dependency_overrides[verify_bearer_token] = lambda: {"uid": "student1"}
