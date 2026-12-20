"""AI CV suggestions with Gemini (free tier).

The model only REWORDS text the student already wrote: the summary and each project and
experience description. It never adds employers, dates, grades or skills the student did not
mention, and it never returns phone numbers. Everything else in the CV stays exactly as the
student entered it; the app shows before/after and the student picks what to accept.
"""

import json
import re
import time
from collections import defaultdict, deque

import httpx
from pydantic import BaseModel, Field

DEFAULT_MODEL = "gemini-flash-latest"  # alias for the current free-tier Flash model
FALLBACK_MODEL = "gemini-flash-lite-latest"  # lighter free-tier model, used when the main one is busy
MAX_CALLS_PER_HOUR = 10  # per student, keeps well inside the Gemini free-tier quota

PHONE = re.compile(r"(?:\+?\d[\d\s().-]{8,}\d)")


class Project(BaseModel):
    title: str = ""
    tech: str = ""
    description: str = ""


class Education(BaseModel):
    degree: str = ""
    institution: str = ""
    years: str = ""


class Experience(BaseModel):
    role: str = ""
    organisation: str = ""
    dates: str = ""
    description: str = ""


class CvInput(BaseModel):
    summary: str = Field("", max_length=1500)
    degree: str = ""
    education: list[Education] = Field(default_factory=list, max_length=10)
    skills: str = Field("", max_length=1000)
    projects: list[Project] = Field(default_factory=list, max_length=10)
    experience: list[Experience] = Field(default_factory=list, max_length=10)


class CvSuggestions(BaseModel):
    summary: str
    projects: list[str]  # new description per project, same order and count as the input
    experience: list[str]  # new description per experience entry, same order and count
    tips: list[str]  # up to 3 short tips on what is missing (no rewriting needed)


PROMPT = """You are a careful CV editor for university students in Pakistan applying for internships and junior jobs.
Rewrite the student's own text so it reads clearly and professionally for an ATS-friendly CV.

Strict rules:
- Use ONLY facts in the input. Never invent employers, numbers, dates, grades, tools, results or links.
- Keep the same meaning. If a description is empty, return an empty string for it.
- Summary: 2 to 3 sentences, first person implied (no "I"), at most 60 words.
- Each project or experience description: 2 to 4 short bullet lines separated by newlines, each starting with a strong past-tense verb, no leading dashes, at most 25 words per line.
- Plain text only: no markdown, no emojis, no phone numbers.
- Each input project and experience entry has an "index". Return one object per entry with that same "index" and its rewritten "text" (all its bullet lines in ONE string, separated by newlines). Never move facts between entries.
- "tips": up to 3 short, specific suggestions about what the student could add (for example a missing GitHub link or measurable result). Do not repeat the rules.

Student input (JSON):
"""

_ITEM = {"type": "OBJECT", "properties": {"index": {"type": "INTEGER"}, "text": {"type": "STRING"}}, "required": ["index", "text"]}

SCHEMA = {
    "type": "OBJECT",
    "properties": {
        "summary": {"type": "STRING"},
        "projects": {"type": "ARRAY", "items": _ITEM},
        "experience": {"type": "ARRAY", "items": _ITEM},
        "tips": {"type": "ARRAY", "items": {"type": "STRING"}},
    },
    "required": ["summary", "projects", "experience", "tips"],
}


def _indexed(cv: CvInput) -> dict:
    d = cv.model_dump()
    for key in ("projects", "experience"):
        d[key] = [{"index": i, **item} for i, item in enumerate(d[key])]
    return d


class AiUnavailable(Exception):
    """Gemini is not configured, over quota or returned something unusable."""


def _strip_phones(text: str) -> str:
    return PHONE.sub("", text).strip()


def _clean_lines(text: str) -> str:
    lines = [re.sub(r"^[\s\-•*\d.)]+", "", line).strip() for line in text.splitlines()]
    return "\n".join(_strip_phones(line) for line in lines if line.strip())


def sanitize(raw: dict, cv: CvInput) -> CvSuggestions:
    """Forces the model's answer into the shape the app expects, whatever it returned."""
    def by_index(items: object) -> dict[int, str]:
        out: dict[int, str] = {}
        if isinstance(items, list):
            for it in items:
                if isinstance(it, dict) and isinstance(it.get("index"), int) and isinstance(it.get("text"), str):
                    out.setdefault(it["index"], it["text"])  # first answer per entry wins
        return out

    def pick(items: dict[int, str], i: int, original: str) -> str:
        if not original.strip():
            return ""  # never write a description the student left empty
        text = items.get(i, "")
        return _clean_lines(text) if text.strip() else original

    projects, experience = by_index(raw.get("projects")), by_index(raw.get("experience"))
    summary = raw.get("summary") if isinstance(raw.get("summary"), str) else ""
    tips = [t.strip() for t in raw.get("tips", []) if isinstance(t, str) and t.strip()][:3]
    return CvSuggestions(
        summary=_strip_phones(" ".join(summary.split())) if cv.summary.strip() and summary.strip() else cv.summary,
        projects=[pick(projects, i, p.description) for i, p in enumerate(cv.projects)],
        experience=[pick(experience, i, e.description) for i, e in enumerate(cv.experience)],
        tips=[_strip_phones(t) for t in tips],
    )


class RateLimiter:
    def __init__(self, limit: int, window_seconds: float = 3600) -> None:
        self.limit, self.window = limit, window_seconds
        self.calls: dict[str, deque] = defaultdict(deque)

    def allow(self, key: str, now: float | None = None) -> bool:
        now = time.monotonic() if now is None else now
        q = self.calls[key]
        while q and now - q[0] > self.window:
            q.popleft()
        if len(q) >= self.limit:
            return False
        q.append(now)
        return True


class GeminiClient:
    def __init__(self, api_key: str | None, model: str | None) -> None:
        self.api_key, self.model = api_key, model or DEFAULT_MODEL

    def generate(self, cv: CvInput) -> dict:
        if not self.api_key:
            raise AiUnavailable("AI is not set up yet: GEMINI_API_KEY is empty in ai-service/.env.")
        payload = {
            "contents": [{"role": "user", "parts": [{"text": PROMPT + json.dumps(_indexed(cv))}]}],
            "generationConfig": {"temperature": 0.4, "responseMimeType": "application/json", "responseSchema": SCHEMA},
        }
        # Free-tier models are sometimes busy (503) or slow. Try the main model twice, then the lighter one.
        attempts = [self.model, self.model, FALLBACK_MODEL] if self.model != FALLBACK_MODEL else [self.model, self.model]
        r = None
        i = -1
        while i + 1 < len(attempts):
            i += 1
            model = attempts[i]
            url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"
            try:
                r = httpx.post(url, json=payload, headers={"x-goog-api-key": self.api_key}, timeout=90)
            except httpx.TimeoutException:
                r = None
                continue
            except httpx.HTTPError as exc:
                raise AiUnavailable("Could not reach Gemini. Check the computer's internet connection.") from exc
            if r.status_code == 429 and model != FALLBACK_MODEL:
                # Free-tier quota is per model: skip straight to the lighter model.
                attempts[i + 1 :] = [FALLBACK_MODEL]
                continue
            if r.status_code in (500, 503, 504) and i < len(attempts) - 1:
                time.sleep(2)
                continue
            break
        if r is None:
            raise AiUnavailable("Gemini took too long to answer. Try again in a minute.")
        if r.status_code == 429:
            raise AiUnavailable("The free Gemini quota is used up for now. Try again in a few minutes.")
        if r.status_code in (500, 503, 504):
            raise AiUnavailable("Gemini is busy right now (free tier). Try again in a minute.")
        if r.status_code != 200:
            raise AiUnavailable(f"Gemini refused the request (HTTP {r.status_code}).")
        try:
            text = r.json()["candidates"][0]["content"]["parts"][0]["text"]
            data = json.loads(text)
        except (KeyError, IndexError, ValueError) as exc:
            raise AiUnavailable("Gemini returned an answer we could not read. Try again.") from exc
        if not isinstance(data, dict):
            raise AiUnavailable("Gemini returned an answer we could not read. Try again.")
        return data
