from app.cv_ai import CvInput, Experience, Project, RateLimiter, sanitize

CV = CvInput(
    summary="i am cs student who like making apps",
    projects=[Project(title="Bus app", description="made app for bus"), Project(title="Empty")],
    experience=[Experience(role="Intern", organisation="Systems", description="fixed bugs")],
)


def test_keeps_shape_even_if_model_returns_wrong_counts():
    out = sanitize({"summary": "CS student building mobile apps.", "projects": [{"index": 0, "text": "- Built a bus app"}], "experience": [], "tips": []}, CV)
    assert out.summary == "CS student building mobile apps."
    assert out.projects == ["Built a bus app", ""]  # empty stays empty, missing item kept original
    assert out.experience == ["fixed bugs"]


def test_never_fills_a_description_the_student_left_empty():
    out = sanitize({"summary": "x", "projects": [{"index": 0, "text": "a"}, {"index": 1, "text": "Invented project text"}], "experience": [{"index": 0, "text": "b"}], "tips": []}, CV)
    assert out.projects[1] == ""


def test_removes_phone_numbers_and_bullet_marks():
    out = sanitize({"summary": "Call 0300 1234567 now", "projects": [{"index": 0, "text": "• Built it\n2) Shipped it +92 300 1234567"}], "experience": [{"index": 0, "text": "Fixed bugs"}], "tips": ["Add +923001234567"]}, CV)
    assert "1234567" not in out.summary
    assert out.projects[0] == "Built it\nShipped it"
    assert "1234567" not in out.tips[0]


def test_tips_limited_to_three_and_garbage_ignored():
    out = sanitize({"summary": 5, "projects": "nope", "experience": None, "tips": ["a", "b", "c", "d", 7]}, CV)
    assert out.summary == CV.summary and out.projects[0] == "made app for bus"
    assert out.tips == ["a", "b", "c"]


def test_rate_limiter_per_student():
    rl = RateLimiter(2, window_seconds=10)
    assert rl.allow("u1", 0) and rl.allow("u1", 1)
    assert not rl.allow("u1", 2)
    assert rl.allow("u2", 2)
    assert rl.allow("u1", 12)


def test_busy_model_is_retried_then_falls_back(monkeypatch):
    import app.cv_ai as m

    calls = []

    class R:
        def __init__(self, code, body=None):
            self.status_code, self._b = code, body

        def json(self):
            return self._b

    def fake_post(url, **_):
        calls.append(url.split("/models/")[1].split(":")[0])
        if len(calls) < 3:
            return R(503)
        return R(200, {"candidates": [{"content": {"parts": [{"text": '{"summary":"ok","projects":[],"experience":[],"tips":[]}'}]}}]})

    monkeypatch.setattr(m.httpx, "post", fake_post)
    monkeypatch.setattr(m.time, "sleep", lambda s: None)
    out = m.GeminiClient("key", None).generate(CV)
    assert out["summary"] == "ok"
    assert calls == [m.DEFAULT_MODEL, m.DEFAULT_MODEL, m.FALLBACK_MODEL]


def test_matches_by_index_never_by_position():
    cv = CvInput(projects=[Project(title="Bus", description="bus app"), Project(title="Library", description="seat finder")])
    raw = {"summary": "", "projects": [{"index": 0, "text": "Built bus app"}, {"index": 0, "text": "Served 200 students"}, {"index": 1, "text": "Built seat finder"}], "experience": [], "tips": []}
    out = sanitize(raw, cv)
    assert out.projects == ["Built bus app", "Built seat finder"]


def test_quota_error_goes_straight_to_the_lighter_model(monkeypatch):
    import app.cv_ai as m

    calls = []

    class R:
        def __init__(self, code, body=None):
            self.status_code, self._b = code, body

        def json(self):
            return self._b

    def fake_post(url, **_):
        model = url.split("/models/")[1].split(":")[0]
        calls.append(model)
        if model == m.DEFAULT_MODEL:
            return R(429)
        return R(200, {"candidates": [{"content": {"parts": [{"text": '{"summary":"ok","projects":[],"experience":[],"tips":[]}'}]}}]})

    monkeypatch.setattr(m.httpx, "post", fake_post)
    assert m.GeminiClient("key", None).generate(CV)["summary"] == "ok"
    assert calls == [m.DEFAULT_MODEL, m.FALLBACK_MODEL]
