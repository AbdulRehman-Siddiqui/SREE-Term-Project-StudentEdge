# SREE Phase 2: evidence summary

## 1. Repo and tag facts

| Item | Value |
|---|---|
| Repository | https://github.com/AbdulRehman-Siddiqui/SREE-Term-Project-StudentEdge |
| `v1.0` tag | annotated tag object `823f9516…` → commit **`251c8ab388646879590d984ba45f85de1c5a6f95`** (not moved) |
| v1.0 release URL | **Not created.** `gh` is installed but not signed in (see Problems). Tag page: https://github.com/AbdulRehman-Siddiqui/SREE-Term-Project-StudentEdge/releases/tag/v1.0 |
| `main` at the end of Phase 2 | see section 5 |

## 2. STUD-11: AI suggestions for the CV, with fallback

| Item | Value |
|---|---|
| Branch | `feature/STUD-11-ai-cv` (pushed) |
| PR | **Not opened** (no `gh` login). Description: [`pr/STUD-11.md`](pr/STUD-11.md). Branch: https://github.com/AbdulRehman-Siddiqui/SREE-Term-Project-StudentEdge/tree/feature/STUD-11-ai-cv |
| Merge into `main` | squash commit **`2a374028cb92de18f826747fb4801d0b52416c92`** |
| Follow-up on `main` | `22cb9b3`: clean screenshots, 429 → lite model, CV link layout |
| Tests at merge | Jest 19 suites / 123 passed · tsc 0 errors · ESLint 0 problems · pytest 10 passed ([test-results/stud11-*](test-results/)) |

**Commits on the branch:**

| Commit | Message |
|---|---|
| `63acae0` | per-service emulator switches |
| `36c745e` | FastAPI AI service skeleton with Firebase token check |
| `f9b255d` | current-setup doc and free tier checklist |
| `739114c` | `deploy:firestore` uses the project from `.env` |
| `982afd6` | AI CV suggestions endpoint (Gemini) and no-key token check |
| `fc025f2` | Improve with AI screen |
| `a870e15` | screenshots and docs |
| `b87e70f` | AI button on the preview |
| `3616728` | gradient button and Gemini thinking animation |
| `5a6d3c4` | safe fallback when AI is unavailable |
| `1e819b7` | fallback screenshots |
| `82b7533` | test results |
| `32cf5de` | PR description |

**Screenshots:**
- `phase2/10-ai-suggestions.png`, `11-ai-suggestions-tips.png`
- `12-ai-unavailable-error.png`
- `13-preview-after-continue.png`, `14-preview-after-continue-bottom.png`
- `15-exported-cv.pdf`, `15-exported-pdf.png`
- earlier: `docs/screenshots/ai-cv/*`, `docs/screenshots/real-project/*`

**Impact of the change:**
- **Area touched:** the CV feature only. New files are `features/cv/ai.ts`, `features/cv/aiFallback.ts`, `services/ai.ts` and `app/(app)/cv/ai.tsx`. Small edits are a button on the CV tab and the preview, AI colours in the theme, and the `ai-service/` folder.
- **Template unchanged:** `template.ts` and `html.ts` didn't change, so the template CV is identical with or without AI. A Jest test proves this.
- **Real Firebase project:** the switches put Auth and Firestore on the real project (Spark). Storage and Functions stay on the emulator.

**First plan versus final build:**
- **Started as:** a token-check skeleton (`/health`, `/me`) and a single emulator switch (`EXPO_PUBLIC_USE_EMULATORS`).
- **Switches:** replaced by four per-service switches to meet the free-tier rule.
- **Token check:** it needed anonymous Admin SDK credentials, because the default credentials lookup failed with no key file.
- **Answer format:** Gemini answers became index-tagged objects, after the model moved facts between projects.
- **Reliability:** a retry, a lite-model fallback for 503 and 429, and a 60 s client timeout were added.
- **Fallback screen:** it gained one calm message and **Continue with my CV**.
- **UI:** an animated gradient button and a thinking animation were added.

## 3. STUD-12: moderation service refactor

| Item | Value |
|---|---|
| Branch | `feature/STUD-12-moderation-service` (from the updated `main`, pushed) |
| PR | **Not opened** (no `gh` login). Description: [`pr/STUD-12.md`](pr/STUD-12.md) |
| Merge into `main` | squash commit **`d08fb19514f3`** (`d08fb19`) |
| Tests before | Jest **19 suites / 123 tests** passed ([test-results/stud12-before-jest.txt](test-results/stud12-before-jest.txt)) |
| Tests after | Jest **20 suites / 134 tests** passed: the 9 original escalation tests, unchanged, plus 11 new service tests ([test-results/stud12-after-jest.txt](test-results/stud12-after-jest.txt)) |

**Commits:**

| Commit | Message |
|---|---|
| `3071ec9` | impact analysis and baseline tests |
| `f37b859` | design note |
| `45705b7` | move report rules into one moderation service |
| `469875a` | screenshots |
| `ff9c48a` | PR description |

**Screenshots:**
- `phase2/20-report-user-screen.png`
- `21-report-duplicate-refused.png`
- `22-admin-reports-3-reporters.png`
- `23-dismiss-confirmation.png`
- `24-report-dismissed.png`

**Impact analysis summary** ([STUD-12-impact-analysis.md](STUD-12-impact-analysis.md)):
- **Where the rules were:** in `features/reports/rules/escalation.ts`, plus copies in the report screen (form checks, self check), the feed screen (admin check), `services/reports.ts` (a second copy of the reporter count) and `functions/src/reports.ts` (its own reasons list, the 500-character limit, admin checks, the dismiss checks).
- **Collections:** `reports`, and `users` for roles.
- **Risks:** behaviour drift, the functions build path, compatibility with stored data, one form rule newly checked on the server, and transactions.

**First plan versus final build:**
- **As planned:** the API matches the design note.
- **Added during the build:** `canModerate`, so the role-only check no longer needs a made-up case.
- **Check order:** `canReport` was reordered to match the original function's order (admin target, admin reporter, self).
- **Lost & Found:** the Report button there also uses `canReport`.
- **Found while taking screenshots:** a missing import in a seed script, which is now fixed.

**Behaviour checked in the running app (emulators):**
- the duplicate report was refused with the original message
- Hina Raza was escalated at 3 distinct reporters
- the dismissal set `status` to `dismissed` and `dismissedAtCount` to 3

## 4. Architecture recovery

| File | Content |
|---|---|
| [`architecture-v1.0.md`](architecture-v1.0.md) and `.png` | Mermaid diagram of the v1.0 tag, read in a temporary worktree, with a proof for every box and arrow |
| [`architecture-v2.0-planned.md`](architecture-v2.0-planned.md) and `.png` | Current `main`: the AI service (FastAPI, Gemini), the template fallback path and the moderation service |
| Branch and merge | `docs/phase2-architecture` → `main`, merge commit **`20941d7`**. No PR, same reason as above. |

**Corrections:** what changed between the first draft of the v1.0 diagram and the version checked against the code.
1. The client never reads `users` directly. The profile comes from the `completeSignIn` callable.
2. Feature UI files (`AuthProvider`, `FacultySlots`, `StudentSlots`) do call services.
3. Services depend on pure rules and types (`role`, `slotRules`).
4. Cloud Functions import shared pure rules from `src/features` (`rootDir ".."`).
5. `postInterests` and `itemResponses` were removed. They were added after v1.0.
6. The Storage upload is in `items.ts`; `photos.ts` only picks images.
7. `completeSignIn` is called from `services/auth.ts`.
8. There's no AI box. v1.0 has no AI.

## 5. Final results on `main`

| Check | Result |
|---|---|
| Jest | **20 suites, 134 tests passed** |
| TypeScript (`tsc --noEmit`) | **0 errors** |
| ESLint (`expo lint`) | **0 problems** (exit 0) |
| AI service (pytest) | **11 passed** |
| Cloud Functions build | OK |
| `.env` files tracked | 0 |

Raw outputs are in `test-results/final-main-*.txt`.

## 6. Problems and assumptions

**Problems:**
1. **No pull requests or release:** `gh auth status` says "You are not logged into any GitHub hosts". Signing in needs the account owner in a browser, so no PR could be opened and no release created.
   - **Workaround:** each branch was pushed, squash-merged locally (or `--no-ff` for the docs branch), and `main` was pushed. PR texts are in `pr/`.
   - **To fix later:** run `gh auth login`, then `gh release create v1.0`. PRs can't be opened retroactively, because the branches are already merged.
2. **Gemini free-tier limits:** the free tier hit its per-minute or per-model quota during the screenshot runs (HTTP 429).
   - **Effect:** the fallback screen appeared, as designed.
   - **Fix:** a 429 now switches to `gemini-flash-lite-latest`, and the capture succeeded.
3. **PDF from the app's own export:** this couldn't be scripted, because on web it's the browser print dialog. The PDF is generated from the app's template functions instead (`buildCv` plus `renderCvHtml`) and its content matches.
4. **Students can't sign in on the real Firebase project:** this needs a UCP Microsoft Entra app registration. Student screenshots therefore use the Auth emulator.

**Assumptions:** see the Phase 2 section of [`/ASSUMPTIONS.md`](../../ASSUMPTIONS.md).

## 7. Screenshot index

| File | Proves |
|---|---|
| `docs/screenshots/phase2/10-ai-suggestions.png` | Gemini rewrites shown as before/after; the student chooses what to keep |
| `phase2/11-ai-suggestions-tips.png` | Tips card; the Apply count follows the selection; Ask again |
| `phase2/12-ai-unavailable-error.png` | AI unreachable: the exact message, Continue with my CV (primary) and Try again |
| `phase2/13-preview-after-continue.png` | Continue with my CV opens the normal preview with the unchanged template CV |
| `phase2/14-preview-after-continue-bottom.png` | Editing and Save as PDF still available after the fallback |
| `phase2/15-exported-cv.pdf`, `15-exported-pdf.png` | Exported PDF of the same CV (template functions) |
| `phase2/20-report-user-screen.png` | Report screen working after the refactor |
| `phase2/21-report-duplicate-refused.png` | One report per reporter per user (service rule) |
| `phase2/22-admin-reports-3-reporters.png` | Escalation at exactly 3 distinct reporters |
| `phase2/23-dismiss-confirmation.png` | The admin dismiss confirmation |
| `phase2/24-report-dismissed.png` | The dismissal worked through the refactored Cloud Function |
| `docs/screenshots/ai-cv/*.png` | AI button styling, Gemini thinking animation, early AI flow |
| `docs/screenshots/real-project/*.png` | Alumni registration against the real Firebase project (Spark) |
| `docs/screenshots/STUD-1-*` to `STUD-10-*`, `all-screens.png` | The v1.0 stories, one or more each (list in `docs/screenshots/README.md`) |
| `docs/phase2/architecture-v1.0.png` | Recovered v1.0 architecture |
| `docs/phase2/architecture-v2.0-planned.png` | Current architecture with the AI service and the fallback path |
