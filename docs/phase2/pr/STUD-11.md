# STUD-11: AI suggestions for the CV, with fallback

## Summary
- **Improve with AI** on the CV tab and CV preview sends the student's own CV text (no name, email or links) to a local FastAPI service, which asks Gemini (free tier, `gemini-flash-latest`, fallback `gemini-flash-lite-latest`) to reword the summary and project/experience bullets without adding facts.
- The student sees before/after per field, keeps or skips each one, and only accepted text is saved to `cvs/{uid}`. The fixed template (`src/features/cv/template.ts`) still builds the CV and PDF.
- Per-service emulator switches (`EXPO_PUBLIC_EMULATE_*`): Auth and Firestore real on Spark, Storage and Functions on the emulator. Env files with empty placeholders, git-ignored. Token check uses only `FIREBASE_PROJECT_ID` (no key file).
- Gradient AI button and a Gemini "thinking" animation.

## Fallback behaviour
If the AI fails (unreachable, 60 s timeout, 502/503/504, quota, bad answer) or the student skips it, they keep the template CV unchanged. The screen says "AI suggestions are unavailable right now. Your CV is unchanged." (technical detail only in the console), with **Continue with my CV** (opens the normal preview where editing and PDF export work) and **Try again**.

## Test results
- Jest: 19 suites, 123 tests passed
- TypeScript: 0 errors; ESLint: 0 problems
- AI service pytest: 10 passed
