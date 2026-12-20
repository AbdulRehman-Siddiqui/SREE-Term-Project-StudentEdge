<div align="center">

# 🎓 Student-Edge

**The campus companion app for the University of Central Punjab (UCP)**

Alumni referrals and mentorship · guided CV builder with PDF export · lost & found · faculty counselling bookings · community moderation

![Expo SDK 58](https://img.shields.io/badge/Expo-SDK%2058-000020?logo=expo&logoColor=white)
![React Native](https://img.shields.io/badge/React%20Native-0.88-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-6.0-3178C6?logo=typescript&logoColor=white)
![Firebase](https://img.shields.io/badge/Firebase-Auth%20·%20Firestore%20·%20Functions%20·%20Storage-FFCA28?logo=firebase&logoColor=black)
![Tests](https://img.shields.io/badge/Jest-113%20passing-C21325?logo=jest&logoColor=white)
![Platform](https://img.shields.io/badge/platform-Android-3DDC84?logo=android&logoColor=white)
![Version](https://img.shields.io/badge/version-1.0-5B2C9F)

<img src="docs/screenshots/STUD-1-student-home.png" width="200" alt="Student home"/>
<img src="docs/screenshots/STUD-10-open-slots.png" width="200" alt="Counselling"/>
<img src="docs/screenshots/STUD-5-cv-home.png" width="200" alt="CV builder"/>
<img src="docs/screenshots/STUD-7-lost-and-found-list.png" width="200" alt="Lost and found"/>

</div>

---

## About

Student-Edge is a UCP-only Android app built with **React Native (Expo SDK 58, Expo Router, TypeScript)** and **Firebase (Auth, Firestore, Cloud Functions, Storage)**.
It connects four roles: **students**, **alumni**, **faculty** and the **admin**. Version 1.0 deliberately has **no AI features**, and the app **never shows phone numbers**.

| Story | Feature |
|---|---|
| STUD-1 | Sign in with a UCP Microsoft account (@ucp.edu.pk only); role detected on the server at first login |
| STUD-2 | Alumni register with their roll number and an email OTP (6 digits, 10 minutes, 5 attempts), then set a password |
| STUD-3 | Real-time alumni feed, newest first, with phone numbers masked |
| STUD-4 | Alumni post referral or mentorship offers; students tap **I'm interested** and alumni see who responded |
| STUD-9 | Faculty open office-hour counselling slots (Mon–Fri, 09:00–17:00) |
| STUD-5 | Guided CV form turned into a CV by one fixed, ATS-friendly template |
| STUD-6 | CV preview, edit any section from the preview, save as PDF |
| STUD-7 | Lost & found with photos; others can answer **I found this** or **This is mine** |
| STUD-8 | Report a user; escalated to the admin after 3 distinct reporters |
| STUD-10 | Students request counselling slots; faculty approve or reject; students track or withdraw |

## Screenshots

All screens below come from the running app (Expo web build at a 360×800 phone size, against the Firebase emulators with demo data). The full set, with what each screen proves, is in [docs/screenshots](docs/screenshots/README.md). There is also a one-page [overview of every screen](docs/screenshots/all-screens.png).

### Sign in and roles · STUD-1

| Sign in | Student home | Faculty home |
|:-:|:-:|:-:|
| <img src="docs/screenshots/STUD-1-login.png" width="230"/> | <img src="docs/screenshots/STUD-1-student-home.png" width="230"/> | <img src="docs/screenshots/STUD-1-faculty-home.png" width="230"/> |

### Alumni registration with email OTP · STUD-2

| Your details | Verify the 6-digit code | Set a password |
|:-:|:-:|:-:|
| <img src="docs/screenshots/STUD-2-alumni-registration.png" width="230"/> | <img src="docs/screenshots/STUD-2-otp.png" width="230"/> | <img src="docs/screenshots/STUD-2-set-password.png" width="230"/> |

### Alumni feed, posts and interest · STUD-3, STUD-4

| Real-time feed | New post | Alumnus sees interest | Interested students |
|:-:|:-:|:-:|:-:|
| <img src="docs/screenshots/STUD-3-feed.png" width="190"/> | <img src="docs/screenshots/STUD-4-create-post.png" width="190"/> | <img src="docs/screenshots/STUD-4-alumnus-feed-interest.png" width="190"/> | <img src="docs/screenshots/STUD-4-interested-students.png" width="190"/> |

### CV builder and PDF · STUD-5, STUD-6

| CV home | Guided form | Preview | Exported PDF |
|:-:|:-:|:-:|:-:|
| <img src="docs/screenshots/STUD-5-cv-home.png" width="190"/> | <img src="docs/screenshots/STUD-5-cv-form-education.png" width="190"/> | <img src="docs/screenshots/STUD-6-cv-preview.png" width="190"/> | <img src="docs/screenshots/STUD-6-exported-pdf.png" width="190"/> |

The exported file is in [docs/screenshots/STUD-6-exported-cv.pdf](docs/screenshots/STUD-6-exported-cv.pdf).

### Lost & found · STUD-7

| Open items | Report an item | I found this / This is mine | Reporter's responses |
|:-:|:-:|:-:|:-:|
| <img src="docs/screenshots/STUD-7-lost-and-found-list.png" width="190"/> | <img src="docs/screenshots/STUD-7-report-item-form.png" width="190"/> | <img src="docs/screenshots/STUD-7-i-found-this.png" width="190"/> | <img src="docs/screenshots/STUD-7-item-responses.png" width="190"/> |

### Reporting and moderation · STUD-8

| Report a user | Admin: escalated after 3 reporters |
|:-:|:-:|
| <img src="docs/screenshots/STUD-8-report-user.png" width="230"/> | <img src="docs/screenshots/STUD-8-admin-reports.png" width="230"/> |

### Counselling · STUD-9, STUD-10

| Faculty slots | Add a slot | Faculty requests | Open slots | My requests |
|:-:|:-:|:-:|:-:|:-:|
| <img src="docs/screenshots/STUD-9-faculty-slots.png" width="160"/> | <img src="docs/screenshots/STUD-9-faculty-add-slot.png" width="160"/> | <img src="docs/screenshots/STUD-10-faculty-requests.png" width="160"/> | <img src="docs/screenshots/STUD-10-open-slots.png" width="160"/> | <img src="docs/screenshots/STUD-10-my-requests.png" width="160"/> |

## Design

- **Brand:** deep purple `#5B2C9F`, an amber `#F5A623` accent for faculty, a `#F8F7FB` background and the Inter font.
- **Style:** clean, neutral cards in a shadcn/ui style, combined with bold hero cards, soft coloured stat tiles, pill filters and a floating tab bar.
- **Tokens:** every colour, spacing value and font comes from `src/theme/`. Shared components live in `src/components/`.
- **States:** every list has loading, empty and error-with-retry states.

## Architecture

```mermaid
flowchart LR
  UI[Screens<br/>src/app] --> F[Feature logic<br/>src/features]
  F --> R[Pure rules<br/>features/*/rules]
  UI --> S[Services<br/>src/services]
  S --> FB[(Firebase<br/>Auth · Firestore · Storage)]
  S --> CF[Cloud Functions<br/>functions/src]
  CF --> R
  CF --> FB
```

- Screens never import Firebase: every Firebase call is in `src/services/`.
- Business rules (roll numbers, OTP, 3-reporter escalation, slots, CV template) are pure TypeScript in `src/features/*/rules/`. They are unit-tested and compiled into the Cloud Functions too, so the app and the server share them.
- Firestore and Storage security rules enforce roles and ownership on the server.

## Free tier checklist

This project must never need a billing account.

- [ ] The Firebase project is on the **Spark (free) plan** only.
- [ ] **No billing account** is linked to the Firebase / Google Cloud project.
- [ ] **Gemini API free tier only**: the AI Studio key is from a project with no billing.
- [ ] `EXPO_PUBLIC_EMULATE_STORAGE=true` and `EXPO_PUBLIC_EMULATE_FUNCTIONS=true` stay on: online Storage and Functions need the paid plan.
- [ ] Nothing is deployed except Firestore rules and indexes (`npm run deploy:firestore`). There is no deploy setup for Functions, Storage or the AI service.

What runs for real and what runs on the emulator is explained in [docs/current-setup.md](docs/current-setup.md).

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

113 unit tests cover roll number validation, OTP rules (6 digits, 10 minutes, 5 attempts), 3-distinct-reporter escalation and the CV template function, plus post, interest, item, response, slot, request and phone-number rules.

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
  screenshots/    demo data, Playwright capture and the overview image
docs/screenshots/ app screenshots and the exported CV PDF
```

Pure rule files in `src/features/*/rules/` are compiled into the Cloud Functions as well, so the app and the server use the same validation.

## Production notes

- Set `EXPO_PUBLIC_DEV_MODE=false` and fill the real Firebase config in `.env`. Auth and Firestore then use the real project; Storage and Functions stay on the emulator (free-tier rule, see docs/current-setup.md).
- Register an Entra ID (Azure AD) app for UCP, add the redirect URI `studentedge://auth`, enable the Microsoft provider in Firebase Auth and set `EXPO_PUBLIC_MS_CLIENT_ID` / `EXPO_PUBLIC_MS_TENANT_ID`.
- Plug an email provider into `functions/src/email.ts` (production sending is deliberately not configured; it fails with a clear error).
- Set `ADMIN_EMAILS` for Cloud Functions (comma separated).
- Build with EAS: `npx eas-cli@latest build -p android`.

See [ASSUMPTIONS.md](ASSUMPTIONS.md) for every decision made while building v1.0.

## Retaking the screenshots

Start the emulators and the web app, then run:

```bash
npm run seed
node scripts/screenshots/make-photos.mjs
node scripts/screenshots/seed-demo.mjs        # prints the two uids used below
node scripts/screenshots/seed-interests.mjs
node scripts/screenshots/seed-responses.mjs
node scripts/screenshots/capture.mjs '{"hina":"<uid>","usman":"<uid>"}'
node scripts/screenshots/contact-sheet.mjs
```

---

<div align="center">Built for the SREE term project · University of Central Punjab</div>
