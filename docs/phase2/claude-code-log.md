# Claude Code log: SREE Phase 2

Each prompt-like task performed, and what it produced or changed. Times are approximate (2026-12-20).

| # | Task | Produced or changed |
|---|---|---|
| 1 | Explain the current setup; per-service emulator switches; env files; no-key token check; free-tier rules | `docs/current-setup.md`, `EXPO_PUBLIC_EMULATE_*` in `src/services/config.ts` and `firebase.ts`, `scripts/emulators.mjs`, `.env.example`, `ai-service/` skeleton, README free tier checklist |
| 2 | Check the pasted Firebase and Gemini values | Read-only validation; `.env` files confirmed git-ignored |
| 3 | Deploy Firestore rules safely | `scripts/deploy-firestore.mjs` (rules and indexes only, project from `.env`) |
| 4 | Test everything on the real project | Real alumni registration; `docs/screenshots/real-project/` |
| 5 | Build AI CV generation | `ai-service/app/cv_ai.py`, `POST /cv/suggest`, `src/features/cv/ai.ts`, `src/services/ai.ts`, `src/app/(app)/cv/ai.tsx`, Jest and pytest tests |
| 6 | Fix bugs found in testing | Real-token check (anonymous credentials), facts moving between projects (index matching), Gemini busy (retry and lite fallback), punctuation-only changes ignored, dates sent |
| 7 | Styled AI button and Gemini animation | `src/components/AiButton.tsx`, `AiThinking.tsx`, `expo-linear-gradient`, AI theme colours |
| 8 | Fallback polish | `src/features/cv/aiFallback.ts`, the new error screen, `src/services/__tests__/ai.test.ts` |
| 9 | Part A: STUD-11 checks, push, merge, clean screenshots | Test results in `docs/phase2/test-results/`, PR text `docs/phase2/pr/STUD-11.md`, squash merge `2a37402`, follow-up `22cb9b3` (clean seed, capture script, 429 → lite model, CV link layout) |
| 10 | Part B: STUD-12 impact analysis, design and refactor | `docs/phase2/STUD-12-impact-analysis.md`, `STUD-12-design.md`, `src/features/moderation/moderationService.ts`, the Cloud Functions, screens and service rewired, 11 new tests, screenshots 20–24, squash merge `d08fb19` |
| 11 | Part C: architecture recovery | `docs/phase2/architecture-v1.0.md` and `.png` (from the `v1.0` tag in a temporary worktree, with verification table and Corrections), `architecture-v2.0-planned.md` and `.png`, merge `20941d7` |
| 12 | Part D: v1.0 screenshot check | All 10 stories covered, nothing retaken; `docs/screenshots/README.md` updated |
| 13 | Part E: evidence | `docs/phase2/EVIDENCE.md`, `ASSUMPTIONS.md` Phase 2 section, final test results |
| 14 | Phase 3 Step A: baseline metrics (2026-12-27) | `docs/phase3/metrics/` (cloc for v1.0 and `main`, complexity per function, README), `scripts/metrics/complexity.mjs`, `ASSUMPTIONS.md` Phase 3 section |
| 15 | Phase 3 Step A result | PR https://github.com/AbdulRehman-Siddiqui/SREE-Term-Project-StudentEdge/pull/1, merged by the team as `9d9ca63` |
| 16 | Phase 3 Step B: Lost & Found refactoring (2026-12-28) | `docs/phase3/STUD-14-code-smells.md`, `STUD-14-refactoring.md`, `slices/lostfound-code.md`, `test-results/lostfound-*.txt`, `metrics/complexity-after.md`; characterization test (45 tests); 17 refactoring commits in `src/features/items`, `src/services/items.ts`, `src/services/photos.ts` and the Lost & Found screens |
