This is an Expo/React Native mobile application. Prioritize mobile-first patterns, performance, and cross-platform compatibility.

## Expo has changed — do not trust your training data

Expo ships breaking changes every SDK release. APIs you remember are likely renamed, moved, or removed. Before writing any code that touches an Expo, EAS, or React Native API:

1. Read the major version of the `expo` package in `package.json`.
2. Fetch the matching versioned docs: `https://docs.expo.dev/versions/v<major>.0.0/`
3. For anything else, fetch https://docs.expo.dev/llms.txt — an index of all Expo docs with corrections to common LLM misconceptions. Follow its links to the specific page you need; never answer from memory.

## Commands

Use `bunx` instead of `npx` if the project uses bun (`bun.lock` present).

```bash
npx expo install <package>  # ALWAYS use instead of npm/yarn/pnpm/bun add — resolves SDK-compatible versions
npx expo start              # start the dev server
npx expo lint               # lint
npx tsc --noEmit            # typecheck
npx expo-doctor             # diagnose dependency and config issues
npx expo install --fix      # fix incompatible package versions
```

Run lint and typecheck before declaring any task done.

## Navigation & Routing

- Use **Expo Router** for all navigation. Routes live in `src/app/` — every file there is a screen, `_layout.tsx` files define navigators. Keep non-route code (components, hooks, utils) outside `src/app/`.
- Import `Link`, `router`, and `useLocalSearchParams` from `expo-router`.
- Docs: https://docs.expo.dev/router/introduction.md

## Building with EAS

Use EAS to build, sign, and submit the app in the cloud (`eas build`, `eas submit`) and to ship over-the-air updates (`eas update`) — no local Xcode or Android Studio required. Run EAS CLI as `bunx eas-cli <command>` in Bun projects, or `npx eas-cli@latest <command>` otherwise; substitute that for bare `eas` in docs examples.
Docs: https://docs.expo.dev/eas/index.md

## Rules

- If `ios/` and `android/` directories do not exist, they are generated (Continuous Native Generation). Never create or edit them by hand — configure native behavior in `app.json` and config plugins.
- Expo Go only includes its bundled native modules. After adding a library with native code, the app needs a development build: `npx expo run:ios|android` locally, or `eas build --profile development`.
- Prefer recommended Expo modules over third-party libraries, and check your available skills before adding dependencies. Docs: https://docs.expo.dev/versions/latest/index.md

## Student-Edge v1.0 project rules

UCP-only Android app (React Native Expo + TypeScript, Firebase). **No AI features in v1.0.**

### Git
- One branch per Jira story: `feature/STUD-3-alumni-feed`.
- Commit messages start with the Jira key: `STUD-3: add real-time feed`.
- Never commit `.env`.

### Architecture
- All Firebase calls live in `src/services/` (auth, posts, cv, items, slots, reports). Screens never import Firebase directly.
- Report, 3-distinct-reporter escalation and dismissal rules live only in the moderation service `src/features/moderation/moderationService.ts` (STUD-12). Screens and Cloud Functions call it and hold no report rules.
- The CV is built by a pure function in `src/features/cv/template.ts` that turns form answers into CV sections. Keep it separate from the UI.
- Never show phone numbers.
- Roles: `student`, `alumnus`, `faculty`, `admin`.
- Use the Firebase Emulator Suite (Functions, Firestore, Auth) for local development.

### Design system
- Colours, spacing and fonts come only from `src/theme/`.
- Primary deep purple `#5B2C9F`, faculty accent amber `#F5A623`, background `#F8F7FB`, font Inter.
- Buttons 48px high, 12px radius.
- Reusable components in `src/components/`: Button, Input, Card, StatusChip, TopBar, EmptyState, Toast.

### Tests (Jest)
Unit tests are required for:
- roll number validation
- OTP rules (6 digits, valid 10 minutes, max 5 attempts)
- 3-distinct-reporter escalation
- the CV template function

### Definition of done for each story
Run the app, run the tests, summarise what changed, then stop.
