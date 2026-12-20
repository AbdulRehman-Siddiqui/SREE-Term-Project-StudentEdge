# Student-Edge v2.0 architecture (current `main`)

**Source:** `main` after the STUD-11 and STUD-12 merges (`d08fb19`). This adds two things to v1.0:
- **AI CV suggestions (STUD-11):** a local FastAPI service that calls Gemini (free tier), with a template fallback.
- **Moderation service (STUD-12):** one pure module for all report rules.

```mermaid
flowchart TB
  subgraph Device["Android app (Expo, React Native, TypeScript)"]
    direction TB
    subgraph UI["Screens: src/app"]
      CVTAB["cv tab + cv/preview<br/>(Improve with AI button)"]
      CVAI["cv/ai: suggestions, keep or skip,<br/>fallback screen"]
      PREVIEW["cv/preview: unchanged answers,<br/>buildCv() + renderCvHtml(), Save as PDF"]
      OTHER["feed, items, counselling, profile,<br/>report/[userId], moderation, interests, item-responses"]
    end
    subgraph FEAT["Features: src/features"]
      TPL["cv/template.ts + html.ts<br/>(fixed ATS template, pure)"]
      CVAIF["cv/ai.ts (listChanges, applyChanges)<br/>cv/aiFallback.ts (message, route, timeout)"]
      MOD["moderation/moderationService.ts<br/>validateReport, canReport, countDistinctReporters,<br/>decideReport, canDismiss, dismiss"]
      ORULES["other pure rules: auth, posts, items, slots"]
    end
    subgraph SVC["Services: src/services"]
      SAI["ai.ts: suggestCvImprovements<br/>(timeout, all failures become AiUnavailableError)"]
      SCV["cv.ts: loadCv, saveCv"]
      SREP["reports.ts"]
      SOTH["auth, alumni, posts, items, slots, pdf, firebase, config"]
    end
  end

  subgraph Local["Developer computer (free tier, nothing deployed)"]
    subgraph AISVC["ai-service/ (FastAPI, port 8000)"]
      AUTHCHK["auth.py: verify Firebase ID token<br/>(project ID only, no key file)"]
      SUGG["cv_ai.py: POST /cv/suggest<br/>sanitize, match by index, strip phones,<br/>10 calls per hour per student"]
    end
    EMU["Firebase Emulator Suite:<br/>Functions + Storage (and Auth/Firestore when switched on)"]
  end

  subgraph Cloud["Google free tier"]
    FAUTH[("Firebase Auth (Spark)")]
    FS[("Cloud Firestore (Spark)<br/>cvs, reports, users, posts…")]
    GEM["Gemini API: gemini-flash-latest<br/>fallback gemini-flash-lite-latest"]
  end

  subgraph FN["Cloud Functions (run in the emulator)"]
    FREP["reports.ts: reportUser, dismissReport"]
    FOTH["auth.ts, alumni.ts"]
  end

  CVTAB --> CVAI
  CVAI --> CVAIF
  CVAI --> SAI
  CVAI --> SCV
  CVTAB --> TPL
  SAI -->|"HTTP + Bearer ID token"| AUTHCHK
  AUTHCHK --> SUGG
  SUGG -->|"REST, API key from ai-service/.env"| GEM
  AUTHCHK -.->|"public keys / Auth emulator"| FAUTH
  SCV --> FS
  OTHER --> MOD
  SREP --> MOD
  SREP -->|callables| FREP
  FREP --> MOD
  FREP --> FS
  SOTH --> FAUTH
  SOTH --> FS
  FN -.-> EMU

  CVAI ==>|"FALLBACK: AI unreachable, timeout, 502/503/504, quota<br/>'Continue with my CV' (or the student skips AI)"| PREVIEW
  PREVIEW --> TPL
```

Rendered: `architecture-v2.0-planned.png`

## Template fallback path

1. **Request:** `cv/ai` calls `services/ai.ts`, which sends the CV text (no contact details) to `POST /cv/suggest`, with a timeout of `AI_TIMEOUT_MS` (60 s).
2. **Any failure:** the service unreachable, a timeout, a 502/503/504, a 429 after the lite-model retry, or an answer it can't read all become `AiUnavailableError`. The detail goes to `console.warn` only.
3. **Fallback screen:** it shows "AI suggestions are unavailable right now. Your CV is unchanged." with **Continue with my CV** (`AI_FALLBACK_ROUTE = /cv/preview`) and **Try again**.
4. **Preview:** it rebuilds the CV from the stored, unchanged answers with the pure `buildCv` template. Editing and PDF export work. This is covered by `src/services/__tests__/ai.test.ts`.

## What is real and what runs locally

- **Real, free tier:** Firebase Auth and Firestore on the Spark plan, and the Gemini API.
- **Local only, by design:** Cloud Functions, Storage and the FastAPI service. They need billing or hosting, which is ruled out.

## Verification (current `main`)

| Claim | Proof |
|---|---|
| UI never imports Firebase | `grep "from 'firebase"` in `src/app`, `src/features` and `src/components` finds nothing |
| ai.ts → FastAPI | `src/services/ai.ts` fetches `${AI_SERVICE_URL}/cv/suggest` with `Authorization: Bearer` |
| Token check without a key | `ai-service/app/auth.py`: `_NoKey` (anonymous credentials) with `projectId` |
| Gemini models | `ai-service/app/cv_ai.py`: `DEFAULT_MODEL`, `FALLBACK_MODEL`, `generativelanguage.googleapis.com` |
| Fallback | `src/features/cv/aiFallback.ts`, `src/app/(app)/cv/ai.tsx` (Continue with my CV → `AI_FALLBACK_ROUTE`) |
| Moderation service users | imported by `functions/src/reports.ts`, `src/services/reports.ts`, `report/[userId].tsx`, `(tabs)/index.tsx`, `(tabs)/items.tsx` |
