# Student-Edge v1.0 — assumptions and decisions

Every decision made while building v1.0 without further input, grouped by area.

## Process and git

- The request asked for all 10 stories without stopping, which overrides the "stop after each story" rule in AGENTS.md. Each story was still checked (tests, typecheck, lint, Android bundle, run against the emulators) before moving on.
- The default branch was renamed from `master` to `main`.
- The root commit (Expo starter + rules) and the scaffold commits carry the `STUD-1` key, because every commit needs a Jira key and STUD-1 is the first story that needs the scaffold. The scaffold lives on `feature/STUD-1-ucp-microsoft-login`.
- The final docs commit (README, ASSUMPTIONS) is made on `main` with the `STUD-10` key, because it closes out the last story.
- Story branches are merged with `--no-ff` so each story stays visible in the history. Nothing was pushed; `v1.0` is a local tag.
- The git author name and email were set for this repository only.

## Tooling

- **Firebase CLI pinned to 13.35.1.** The latest CLI (v16) needs Java 25, and this machine has Java 17. CLI 13 works with Java 17.
- **firebase-functions pinned to v6** (with firebase-admin 13): the v13 emulator calls `functions.config()`, which v7 removed.
- **Windows temp path:** Java cannot open its internal socket in a temp folder whose path has spaces (`C:\Users\Abdur Rehman\...`), which crashes the Firestore emulator. `npm run emulators` (scripts/emulators.mjs) points TEMP/TMP at `C:\Users\Public\studentedge-jdk-tmp`.
- No Android SDK or emulator was installed, so each story was checked with `expo export --platform android` (the full Android bundle) and by running the app on web against the emulators. Camera, gallery and saving the PDF to a folder were not run on a device.
- The web target (react-native-web) was added for development only; the product is Android.
- Functions run on Node 24 locally; `engines.node` is 22 for deployment.

## Architecture

- Pure logic lives in `src/features/<feature>/rules/*.ts` and is compiled into Cloud Functions too (functions/tsconfig has `rootDir: ".."`), so app and server share one implementation.
- Firebase calls are only in `src/services/`. Device services (PDF, photos) are in `src/services/` too, so screens never touch native APIs directly.
- Shared pure helpers that are not Firebase-specific (for example phone-number masking in `features/posts/rules/phone.ts`) are reused by other features.
- Firestore project ID is `demo-studentedge`. The `demo-` prefix makes the emulators run without a real Firebase project or login.
- **Dev mode** is on by default (`EXPO_PUBLIC_DEV_MODE` is anything but `false`), so a fresh checkout works against the emulators.
- **Emulator host:** `10.0.2.2` on Android (Android emulator), `127.0.0.1` elsewhere. Override with `EXPO_PUBLIC_EMULATOR_HOST` for a physical phone.
- `ios` was removed from `app.json` platforms (UCP-only Android app). Package id: `pk.edu.ucp.studentedge`.
- No native date/time pickers were added; dates and times are chosen with chips (fewer native dependencies, same on Android and web).
- A `ConfirmDialog` (Modal) is used instead of `Alert.alert`, which has no buttons on web.
- Screens opened directly (deep link or web refresh) use `goBack(fallback)` so Back never does nothing.

## Design

- All colours, spacing and fonts come from `src/theme`. Extra semantic colours were added there (success, warning, danger, info and their light tints, border, overlay).
- Faculty screens use an amber accent line on the TopBar, amber tab tint and amber primary actions; everyone else uses purple.
- Extra shared components beyond the required list: AppText, Icon (Ionicons), Screen, SegmentedControl, ChoiceChips, ConfirmDialog, LoadingState and ErrorState (both built on EmptyState).
- Every list screen has loading, empty and error-with-retry states.

## STUD-1: UCP Microsoft login

- **Role detection:** UCP student mailboxes are named after the roll number (`l1f21bscs0123@ucp.edu.pk`), so a roll-number local part means `student` and any other `@ucp.edu.pk` mailbox means `faculty`. Admins come from `ADMIN_EMAILS` (default `admin@ucp.edu.pk`).
- The role is decided on the server (`completeSignIn` Cloud Function) and stored in `users/{uid}`; clients cannot write profiles.
- A non-UCP Microsoft account is rejected twice: by the app before Firebase sign-in, and by the server, which also deletes the created auth user.
- **Production Microsoft sign-in** uses expo-auth-session (authorization code + PKCE) against Entra ID, then Firebase `OAuthProvider('microsoft.com')`. It needs a real UCP app registration and could not be tested here. If Microsoft is unreachable (discovery or token timeout, `temporarily_unavailable`), a clear message is shown and the app does not crash.
- **Dev sign-in** sends an unsigned JSON id token to the Auth emulator as a `microsoft.com` credential, so the same server path runs.
- The profile call has a 20-second timeout.

## STUD-2: alumni registration

- Roll number format: `L[1-9][F|S]YY[PROGRAMME 2–6 letters][4-digit serial]`, e.g. `L1F21BSCS0123`. Input is upper-cased and spaces and dashes are removed.
- There is no list of real graduates in v1.0, so any well-formed roll number is accepted. Each roll number can register once (`rollNumbers/{roll}` index).
- Alumni register with a personal email (their UCP mailbox is usually closed after graduation) and sign in with email + password. A "Forgot password" link uses Firebase's built-in reset email.
- OTP: 6 digits from `crypto.randomInt`, stored as a SHA-256 hash, valid 10 minutes, locked after 5 wrong attempts. A malformed code (not 6 digits) does not use up an attempt. A new code can be requested after 60 seconds, and requesting one resets the attempts.
- After verification the server returns a one-time registration token valid for 15 minutes, which is needed to set the password.
- Password: at least 8 characters with a letter and a number.
- **Email:** in the emulator the email is printed to the Functions log and the code is also returned so the app prints it to its console. In production, `functions/src/email.ts` throws "not configured" until a provider (SMTP, SendGrid, etc.) is plugged in.

## STUD-3 / STUD-4: feed and posts

- Everyone signed in can read the feed; only alumni can post.
- The feed shows the newest 100 posts.
- **Phone numbers:** a run of 10 or more digits (with optional spaces, dots, dashes, brackets, `+92`/`0092`) counts as a phone number. New posts containing one are rejected, and the feed masks any that slip through (`[phone hidden]`).
- Post limits: title 5–100 characters, details 20–2000. Posts cannot be edited in v1.0, only deleted (by the author, or by an admin through the Firestore rules).
- Deleting asks for confirmation.

## STUD-9 / STUD-10: counselling

- Office hours are fixed for everyone: Monday–Friday, 09:00–17:00. There are no per-teacher office hours in v1.0.
- Slots are 15–120 minutes long, cannot be in the past and cannot overlap the teacher's other slots. The add screen offers the next 10 office days, start times every 30 minutes and lengths of 15–90 minutes.
- Only students can request slots. Alumni and admins do not see the Counselling tab.
- Request id is `{slotId}_{studentId}`, so a student has one request per slot. A withdrawn request can be sent again; a rejected one cannot.
- Approving a request books the slot and automatically rejects the other pending requests for it (one transaction). Deleting an unbooked slot rejects its pending requests.
- A student cannot withdraw an approved request in v1.0 (the story allows withdrawing only pending requests).
- The optional "topic" note is limited to 300 characters with no phone numbers.

## STUD-5 / STUD-6: CV

- Required before generating: full name, email, city, at least one education entry (institution, degree, start year, end year or "Present") and at least 3 skills. Projects and experience are optional, but an added entry needs its title/role fields.
- The form has no phone field, and phone numbers are rejected or masked anywhere in the CV.
- Template (pure `buildCv`): single column; sections in the order Summary, Education, Experience, Projects, Skills; empty sections are left out; education and experience are newest first; an experience with no end date counts as current. Skills are de-duplicated and joined with " · ". Free-text lines or sentences become bullets.
- Only the form answers are stored (`cvs/{uid}`); the CV is always rebuilt from them, so the preview and the PDF always match the template.
- The preview (`CvView`) and the PDF (`renderCvHtml`) render the same structure. Each section has an Edit link that opens that step of the form.
- **Saving the PDF:** on Android, expo-print creates the PDF and the user picks a folder (Storage Access Framework, e.g. Downloads). If folder access is refused, the share sheet opens instead. On web, the browser print dialog is used ("Save as PDF"). The file is named `First_Last_CV.pdf`.
- Only students have the CV tab.

## STUD-7: lost and found

- Students and faculty can report items. Kind, description (10–500 characters, no phone numbers), location and photo are all required.
- The photo (camera or gallery, quality 0.6, 4:3 crop) is uploaded to Storage `items/{uid}/`; images only, under 5 MB.
- Only the reporter can mark an item resolved. Lists are Open and Resolved, newest first, up to 100 items.
- Other users' items show a Report button (STUD-8).

## STUD-8: reporting users

- Reports go through the `reportUser` Cloud Function, which applies the pure rules in `src/features/reports/rules/escalation.ts`. Following the project rule, this logic stays inside the report feature and no moderation service was created (that is STUD-12).
- Report documents are written only by Cloud Functions and readable only by admins, so reporter identities stay private. The admin screen shows the number of reporters, not who they are.
- Each reporter can report a user once. Self-reports and reports against admins are refused, and admins do not report users.
- A case is escalated at 3 distinct reporters. When the admin dismisses it, earlier reporters still cannot report again, and it escalates again only after 3 new distinct reporters.
- Report buttons appear on other people's posts and lost & found items. Reasons: Spam, Harassment, Fake referral or offer, Inappropriate content, Other (Other needs details).
- Moderation does not remove content or block accounts in v1.0; the admin can dismiss a case and delete posts.

## Testing

- Jest unit tests cover the required areas (roll numbers, OTP, 3-reporter escalation, CV template) plus role detection, passwords, post, item, slot and request rules, phone masking, CV HTML and error messages.
- Firestore and Storage rules were checked with throwaway end-to-end scripts against the emulators during development (item resolve and upload rules, report escalation, counselling transitions). Those scripts are not part of the repo; adding `@firebase/rules-unit-testing` tests is a follow-up.

## After v1.0: UI refresh, interest and lost & found responses

These were added after the `v1.0` tag at the product owner's request, on `feature/STUD-11-ui-refresh-and-responses`. **STUD-11 is an assumed Jira key**: no key was given for this work.

- **Design language:** shadcn/ui-style neutral cards (1px zinc borders, soft shadows, tight Inter type) combined with the reference designs. That means large page titles with no header bar, a purple hero card per tab with a big headline number, soft coloured stat tiles, pill filters and a floating pill tab bar. Faculty get amber in place of purple. Buttons stay 48px high with a 12px radius.
- **"I'm interested" on posts:** stored in `postInterests/{postId}_{studentId}`. Only students can send one, never on their own post, and they can withdraw it.
  - Only that student and the post's author can read it.
  - The alumnus contacts the student by their UCP email (the `mailto:` button). There is still no in-app chat, and phone numbers are never stored.
- **Lost & found responses:** "I found this" and "This is mine" are two separate responses, because either can apply to any item, lost or found. They are stored in `itemResponses/{itemId}_{uid}_{type}`, so one person can send one of each.
  - Only open items reported by someone else can get responses, and the reporter is contacted by email.
  - The reporter still marks the item resolved themselves. Responses do not change the item's status.
- **Report buttons:** the lost & found hero has "Report lost" and "Report found" buttons, which pre-select the kind, plus a "+" button in the header that stays visible while scrolling.
- **Profile:** a banner with the programme and intake read from the roll number (for example `L1F21BSCS0001` becomes "BSCS · Fall 2021"), role-based shortcuts, account details and a confirmed sign-out.
- **Screenshots:** there was no Android device or emulator, so they were taken from the Expo web build with Playwright at 360×800. Item photos are generated placeholders. See `docs/screenshots/README.md`.
- **Git author:** commits from this point use the author name `abdulrehman`, as requested. Earlier commits keep "Abdur Rehman"; the email is the same, so GitHub links all of them to the same account.

## Phase 2 (STUD-11, STUD-12), recorded 2026-12-20

- **No pull requests:** the GitHub CLI was installed, but `gh auth status` reports no login, and signing in needs the account owner in a browser. Each branch was pushed and **squash-merged into `main` locally**, then `main` was pushed. Each PR description is saved in `docs/phase2/pr/` and also used as the squash commit message. A PR can't be opened afterwards, because the branches are already in `main`. The architecture branch was merged with `--no-ff`.
- **GitHub release:** not created, for the same reason (no `gh` login). The `v1.0` tag is unchanged (`251c8ab`).
- **PDF evidence:** the web build's Save as PDF opens the browser print dialog, which a script can't drive. The PDFs are printed by Chromium from the app's own `buildCv` and `renderCvHtml` functions, using the same saved CV.
- **Screenshot environment:** all Phase 2 screenshots come from the Expo web build at a 360×800 phone viewport.
  - **Emulators:** Auth and Firestore are on the emulators under the real project ID, because the test student needs the dev Microsoft sign-in, which only the Auth emulator accepts.
  - **AI suggestions:** these come from the real Gemini free tier.
- **"AI service unreachable":** simulated by blocking requests to port 8000 inside the test browser only, so the running service wasn't touched.
- **Clean sample data:** the typos ("Campus bus trackr,", "WEb development") were in a CV typed by hand into the emulator, not in any seed script. `scripts/screenshots/seed-phase2-cv.mjs` now seeds a clean CV. Its sentences are correct but plain, so the AI has something to polish.
- **Seed scripts:** they take the emulator project from `SEED_PROJECT` (default `demo-studentedge`). They still write only to the emulators. `seed-responses.mjs` was missing an `initializeApp` import, which is now fixed.
- **STUD-12, report rules now checked on the server too:** `validateReport` now also runs in the `reportUser` Cloud Function. The server therefore also rejects "Other" without details and details containing phone numbers. Before, only the report screen checked these. This can't be triggered through the app, because the screen blocks it first.
- **STUD-12, check order:** `canReport` checks an admin target, then an admin reporter, then a self-report, the same order as the original Cloud Function.
- **STUD-12, Report button:** `canReport` now decides whether the button is shown on Lost & Found too. Admins never see that tab, so nothing visible changes.
- **AI service, quota errors:** a 429 from the main Gemini model now goes straight to `gemini-flash-lite-latest`, which has its own free quota.
- **"Architecture v2.0 planned":** drawn from the code on `main` as it is now. Nothing in it is unbuilt.

## Phase 3 (Sprint 4)

### Step A: baseline metrics (STUD-13), recorded 2026-12-27

- **Shared Jira keys:** the Phase 3 request uses STUD-13 for both the baseline metrics and the ATS score, and STUD-14 for both the Lost & Found refactor and the AI matching. The keys are used exactly as given; the branch names tell the work apart.
- **"Current main"** is `4cae7e4`, the last commit of Phase 2.
- **cloc** is run with `npx` at a pinned version (2.12.0) and is not a project dependency. Both versions are measured in temporary worktrees, so only committed files are counted.
- **Lines of code include unit tests**, because the request names whole folders. v1.0 has no `ai-service/`, so it has no figure for it.
- **"The Lost & Found screens"** are the Lost & Found tab, the report item form and the item responses screen.
- **Complexity of test files** is listed in its own table and left out of the summary, so adding tests does not change the result for the app code.
- **Task log:** Phase 3 tasks are added to the existing `docs/phase2/claude-code-log.md`, so there is one log.

### Step B: Lost & Found refactoring (STUD-14), recorded 2026-12-28

- **Test tool:** `react-test-renderer` (same version as React) and its types were added as dev dependencies, so that the test can check the screens as well as the service. They are not part of the app.
- **The characterization test was corrected before the final baseline.** The first version recorded raw JSX that `FlatList` keeps in its props, so splitting a component failed it even though the screen was the same. It also missed a swap of the Lost and Found counts. Both were fixed on the original, unrefactored code, the "before" result was recorded again there, and every refactoring commit was replayed on top and re-tested. The branch had not been pushed. The test has not changed since.
- **"Photo upload"** includes choosing the photo (`services/photos.ts`), so its values were named too.
- **S14 is left as it is:** the list screens behave slightly differently on Retry, so sharing the code would change behaviour.
- **Program slice:** the code is printed from the refactored version, because Step C builds on it. The functions that `reportItem` calls are included in full.
- **Complexity** was measured again after the refactoring and saved as `complexity-after.md`, although only the "before" file was requested.
