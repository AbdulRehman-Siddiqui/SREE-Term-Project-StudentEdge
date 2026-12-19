# Student-Edge v1.0

Android app for the University of Central Punjab (UCP): alumni referrals and mentorship, a guided CV builder, lost & found, user reports and faculty counselling slots.
Built with React Native (Expo SDK 58, Expo Router, TypeScript) and Firebase (Auth, Firestore, Cloud Functions, Storage). v1.0 has no AI features.

## What's in v1.0

| Story | Feature |
|---|---|
| STUD-1 | Sign in with a UCP Microsoft account (@ucp.edu.pk only); role detected and stored on first login |
| STUD-2 | Alumni register with roll number + email OTP (6 digits, 10 minutes, 5 attempts) and set a password |
| STUD-3 | Real-time alumni feed, newest first, phone numbers hidden |
| STUD-4 | Alumni post referral or mentorship offers and delete their own |
| STUD-9 | Faculty open office-hour slots (Mon–Fri 09:00–17:00) and delete unbooked ones |
| STUD-5 | Guided CV form turned into a CV by one fixed ATS-friendly template |
| STUD-6 | CV preview, edit from preview, save as PDF |
| STUD-7 | Report a lost or found item with a photo; reporter marks it resolved |
| STUD-8 | Report a user; escalates to the admin after 3 distinct reporters; admin can dismiss |
| STUD-10 | Students request counselling slots and see Pending / Approved / Rejected; withdraw pending |

## Requirements

- Node.js 22 or newer (developed on Node 24) and npm
- Java 17 or newer (for the Firebase emulators)
- Expo Go on an Android phone, or an Android emulator, or a browser (web works for development)

The Firebase CLI is a project dev dependency (`firebase-tools` 13.35.1), so no global install or `firebase login` is needed for local development.

## Setup

```bash
npm install
npm --prefix functions install
cp .env.example .env   # optional: every value has a dev default
```

Never commit `.env`; it is git-ignored.

## Run locally (emulators)

Use three terminals.

1. **Firebase emulators** (Auth 9099, Firestore 8080, Functions 5001, Storage 9199, UI http://localhost:4000):

   ```bash
   npm run emulators
   ```

   This builds `functions/` and starts the emulator suite for the `demo-studentedge` project.
   Emulator data is reset each time they start.

2. **Demo data** (once the emulators say "All emulators ready"):

   ```bash
   npm run seed
   ```

   Creates a demo alumnus and three feed posts.

3. **The app:**

   ```bash
   npm start          # then press "a" for Android, or scan the QR code with Expo Go
   npm run web        # or run in the browser
   ```

   - Android emulator: works as is (the app reaches the PC on `10.0.2.2`).
   - Physical phone with Expo Go: set `EXPO_PUBLIC_EMULATOR_HOST` in `.env` to your PC's LAN IP (e.g. `192.168.1.10`), keep the phone on the same Wi-Fi, and restart `npm start`.
   - The photo picker, camera and saving the PDF to a folder need a phone; on web the PDF opens the browser's print dialog ("Save as PDF").

## Dev mode

Dev mode is on unless `EXPO_PUBLIC_DEV_MODE=false`. It replaces the two real services that do not exist in the emulator:

- **Microsoft login:** the sign-in screen shows test UCP accounts. They sign in through the Auth emulator as `microsoft.com` users, so the same server checks run (domain check, role detection).
- **Email OTP:** the code is printed in the Functions emulator terminal (`[DEV EMAIL] ...`) and in the app console (`[DEV] Student-Edge OTP for ...`).

Test accounts (emulator only):

| Button / account | Role |
|---|---|
| Student (`l1f21bscs0001@ucp.edu.pk`), Student 2, Student 3 | student |
| Faculty (`sara.ahmed@ucp.edu.pk`) | faculty |
| Admin (`admin@ucp.edu.pk`) | admin |
| Non-UCP (`someone@gmail.com`) | rejected with an error |
| Alumni sign in: `alumnus.demo@example.com` / `Alumni2024` (created by `npm run seed`) | alumnus |

To try the 3-reporter rule: sign in as Student, Student 2 and Student 3 in turn and report the demo alumnus from the feed; then sign in as Admin and open the Moderation tab.

## Tests and checks

```bash
npm test             # Jest unit tests
npm run typecheck    # tsc --noEmit
npm run lint         # expo lint
npm run functions:build
```

Unit tests cover roll number validation, OTP rules (6 digits, 10 minutes, 5 attempts), 3-distinct-reporter escalation and the CV template function, plus post, item, slot, request and phone-number rules.

## Project layout

```
src/
  app/            Expo Router screens: (auth) sign-in and alumni screens, (app) signed-in screens and tabs
  components/     Button, Input, Card, StatusChip, TopBar, EmptyState (+ Loading/Error), Toast, ...
  theme/          colours, spacing, Inter type scale (the only source of styles)
  services/       every Firebase call: auth, alumni, posts, cv, items, slots, reports, plus pdf and photos
  features/       per-feature logic and UI; features/*/rules/*.ts are pure and unit-tested
    cv/template.ts  pure function: form answers -> CV sections
functions/src/    Cloud Functions (sign-in profile, alumni OTP, user reports)
firestore.rules, storage.rules, firestore.indexes.json
scripts/          emulators.mjs (start emulators), seed.mjs (demo data)
```

Pure rule files in `src/features/*/rules/` are compiled into the Cloud Functions as well, so the app and the server use the same validation.

## Production notes

- Set `EXPO_PUBLIC_DEV_MODE=false`, `EXPO_PUBLIC_USE_EMULATORS=false` and the real Firebase config in `.env`.
- Register an Entra ID (Azure AD) app for UCP, add the redirect URI `studentedge://auth`, enable the Microsoft provider in Firebase Auth and set `EXPO_PUBLIC_MS_CLIENT_ID` / `EXPO_PUBLIC_MS_TENANT_ID`.
- Plug an email provider into `functions/src/email.ts` (production sending is deliberately not configured; it fails with a clear error).
- Set `ADMIN_EMAILS` for Cloud Functions (comma separated).
- Build with EAS: `npx eas-cli@latest build -p android`.

See [ASSUMPTIONS.md](ASSUMPTIONS.md) for every decision made while building v1.0.
