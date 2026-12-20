# How Student-Edge is set up right now

A plain-language guide to what is real and what is mocked, written from the code.

**Free-tier rule:** the project must never need a billing account. The Firebase project stays on the free **Spark** plan with no billing linked, and Gemini is used on its free tier only.

## At a glance

| Part | Where it runs (defaults in `.env`) | Real or mocked |
|---|---|---|
| **Firebase Authentication** | Real Firebase project (`EXPO_PUBLIC_EMULATE_AUTH=false`) | **Real**, free on Spark |
| **Cloud Firestore** (all app data) | Real Firebase project (`EXPO_PUBLIC_EMULATE_FIRESTORE=false`) | **Real**, free on Spark |
| **Cloud Storage** (item photos) | Storage emulator on your computer (`EXPO_PUBLIC_EMULATE_STORAGE=true`) | **Emulator only**: online Storage needs the paid Blaze plan |
| **Cloud Functions** (sign-in profile, alumni OTP, reports) | Functions emulator on your computer (`EXPO_PUBLIC_EMULATE_FUNCTIONS=true`) | **Emulator only**: deployed Functions need the paid Blaze plan |
| **Microsoft sign-in** | Microsoft Entra ID | **Real**, once a UCP app registration is configured. Not tested yet. |
| **Test UCP accounts** (dev mode) | Auth emulator only | **Mocked**: hidden while Auth is real |
| **Alumni OTP email** | Printed in the Functions emulator terminal and the app console | **Mocked**: no email is ever sent |
| **CV PDF** | Generated on the phone | **Real** (no server involved) |
| **AI CV suggestions** (`ai-service/`, FastAPI + Gemini) | Your computer, port 8000 | **Real**: Gemini free tier, real token check |

**Important:** until `EXPO_PUBLIC_FIREBASE_PROJECT_ID` and `EXPO_PUBLIC_FIREBASE_API_KEY` are filled in `.env`, **every** service runs on the emulators under the offline `demo-studentedge` project, whatever the switches say. That is how the app behaved before, so nothing breaks while `.env` is still empty.

## The switches

`.env` has one switch per Firebase service (`true` = emulator, `false` = real project):

```
EXPO_PUBLIC_EMULATE_AUTH=false        # real, free
EXPO_PUBLIC_EMULATE_FIRESTORE=false   # real, free
EXPO_PUBLIC_EMULATE_STORAGE=true      # needs a paid plan online: must stay true
EXPO_PUBLIC_EMULATE_FUNCTIONS=true    # needs a paid plan online: must stay true
```

- **In the app:** `src/services/config.ts` reads the switches, and `src/services/firebase.ts` connects only the emulated services to the emulator. Setting Storage or Functions to `false` does nothing special. The app would then call online services the free plan doesn't have, and those calls would fail. Keep both `true`.
- **On your computer:** `npm run emulators` reads the same `.env` and starts only the emulators that are switched on. With the defaults that's Functions and Storage. It uses your real project ID once the Firebase config is filled in.
- **No deployment:** the repo has no script or config that deploys Cloud Functions, turns on Storage online, or deploys the AI service. The one Firebase command that touches the online project is deploying Firestore security rules and indexes, which is free on Spark (see "What you need to do once" below).

### Functions in the emulator with real Auth and Firestore

When Functions run in the emulator but Auth and Firestore are real (the default), the functions read and write the **real** Firestore and Auth. The emulator signs in to them with your own Google login, so run `npx firebase login` once. You don't need to download a service-account key file.

## How login works

### Students and faculty: Microsoft

1. The user taps **Sign in with Microsoft**. The app opens Microsoft's sign-in page through `expo-auth-session` (authorization code with PKCE) for UCP's Entra ID tenant, with an `@ucp.edu.pk` hint (`src/services/microsoft.ts`).
2. The app checks the email domain. A non-UCP account is refused straight away.
3. The Microsoft ID token is exchanged for a Firebase sign-in (`OAuthProvider('microsoft.com')`).
4. The app calls the `completeSignIn` Cloud Function (`functions/src/auth.ts`). It checks the domain again on the server, deletes the account if it isn't UCP, and creates the profile in `users/{uid}`:
   - **student** if the mailbox name is a roll number (`l1f21bscs0001@ucp.edu.pk`)
   - **admin** if the email is in `ADMIN_EMAILS` (default `admin@ucp.edu.pk`)
   - **faculty** otherwise

**Real or mocked:** real, but it needs an Entra ID app registration (`EXPO_PUBLIC_MS_CLIENT_ID`), and the Microsoft provider must be enabled in the Firebase console. Neither exists yet, so on a real project the button shows "Microsoft sign-in is not available" until they are set up. **Without them, students and faculty cannot sign in while Auth is real.**

### Dev mode test accounts (mocked)

With `EXPO_PUBLIC_DEV_MODE=true` and `EXPO_PUBLIC_EMULATE_AUTH=true`, the sign-in screen shows test buttons (Student, Student 2, Student 3, Faculty, Admin, and a non-UCP account). They send a fake, unsigned Microsoft token that **only the Auth emulator accepts**. The same server checks then run. While Auth is real, the buttons are hidden.

### Alumni: roll number, email code, password

1. **Your details:** the alumnus enters their name, roll number (format checked, for example `L1F21BSCS0123`) and a personal email.
2. **Send the code:** the `requestAlumniOtp` Cloud Function makes a 6-digit code and stores only a SHA-256 hash of it in `pendingAlumni`. The code is valid for 10 minutes, allows 5 attempts, and a new one can be requested after 60 seconds.
3. **Verify the code:** `verifyAlumniOtp` checks it and returns a one-time registration token valid for 15 minutes.
4. **Set a password:** `completeAlumniRegistration` creates a Firebase **email/password** account, the `users` profile and a `rollNumbers` record, so each roll number can register only once.
5. **Later sign-ins:** the alumnus signs in with email and password. "Forgot password" uses Firebase's own reset email.

**Real or mocked:** the accounts, profiles and rules are real (on the real project once Auth and Firestore are real). The **email is mocked**:
- **Code delivery:** while Functions run in the emulator, the code is printed in the emulator terminal as `[DEV EMAIL] ...`. In dev mode it is also returned to the app and printed in its console.
- **No real email:** `functions/src/email.ts` has no email provider. Outside the emulator it fails with "Email sending is not configured".
- **Free plan:** Functions can't be deployed on the free plan anyway, so on this setup the code always comes from the terminal, never from an inbox.
- **Provider:** the Email/Password sign-in provider must be enabled in the Firebase console for real Auth.

## Where data lives

| Data | Location | Who can read it |
|---|---|---|
| User profiles (role, name, email, roll number) | Firestore `users/{uid}`, written only by Cloud Functions | Any signed-in user |
| Alumni posts | Firestore `posts` | Any signed-in user; only alumni create them |
| "I'm interested" | Firestore `postInterests` | The student and the post's author |
| **CV answers** | Firestore `cvs/{uid}`: only the form answers, plus when they were last saved | The student only |
| **CV PDF** | Not stored: built on the phone from the answers (`expo-print`), then saved to a folder the user picks, or shared | Whoever the user shares it with |
| Lost & found items | Firestore `items` (description, location, status, photo link) | Any signed-in user |
| **Item photos** | **Cloud Storage** `items/{uid}/...jpg`, under 5 MB, images only, **on the Storage emulator** | Any signed-in user |
| Lost & found responses | Firestore `itemResponses` | The responder and the reporter |
| Counselling slots and requests | Firestore `slots`, `slotRequests` | Signed-in users; requests only by that student and teacher |
| User reports | Firestore `reports`, written only by Cloud Functions | Admin only |

**Photos on the emulator:** the Storage emulator keeps files in memory, so **photos disappear when the emulators stop**, while the item's Firestore record (on the real project) stays. Photo links point at your computer (`10.0.2.2:9199` or your PC's IP), so they only load while the emulators run and the phone can reach your computer. This limit comes from the free plan.

## What dev mode does

`EXPO_PUBLIC_DEV_MODE=true` (the default):

- shows the test UCP accounts on the sign-in screen, but only while Auth is emulated
- prints the alumni OTP in the app console when the Functions emulator returns it
- shows the hint "Dev mode: the code is printed in the app console and the Firebase emulator log" on the code screen

Dev mode doesn't choose real or emulated services; the four `EXPO_PUBLIC_EMULATE_*` switches do that. Set dev mode to `false` for any build you give to people.

## The AI service (`ai-service/`)

- **What it is:** a small FastAPI app that runs on your computer (port 8000). The app finds it at `EXPO_PUBLIC_AI_SERVICE_URL`: `http://10.0.2.2:8000` on the Android emulator, or your computer's Wi-Fi IP on a real phone.
- **AI CV suggestions:** on the CV tab, **Improve with AI** sends the summary, education, skills, and project and experience text (never the name, email or links) to `POST /cv/suggest`. Gemini rewords only the student's own facts, each entry is matched by its number so facts never move between projects, and phone numbers are stripped. The student sees before/after per field, keeps or skips each one, and only accepted text is saved to `cvs/{uid}`. The fixed template still builds the CV and PDF.
- **Free-tier safety:** model `gemini-flash-latest` (empty `GEMINI_MODEL`), one retry and then `gemini-flash-lite-latest` when Gemini is busy, and at most 10 requests per student per hour. Nothing is stored by the service.
- **Token check:** it uses only `FIREBASE_PROJECT_ID` with the Firebase Admin SDK, with no service-account key file.
  - **Real Auth** (`FIREBASE_AUTH_EMULATOR_HOST` empty): it checks real tokens against Google's public keys.
  - **Emulated Auth** (`FIREBASE_AUTH_EMULATOR_HOST=127.0.0.1:9099`): it accepts the emulator's tokens.
- **Deployment:** none, on purpose.
- **Tested:** with real Auth tokens and real Gemini, and in the app with the dev student (screenshots in `docs/screenshots/ai-cv/`).

## What you need to do once (all free)

1. **Firebase project:** create it on the Spark plan, add a Web app, and copy its config into `.env`.
2. **Sign-in providers:** in Authentication → Sign-in method, enable **Email/Password**. For students and faculty, also enable **Microsoft**, which needs a UCP Entra ID app registration.
3. **Firestore:** create the database (Firestore → Create database, production mode).
4. **Rules and indexes:** sign in with `npx firebase login`, then deploy them with `npm run deploy:firestore`. This uploads `firestore.rules` and `firestore.indexes.json` only, which is free.
5. **Emulators:** start them with `npm run emulators`, which runs only Functions and Storage with the defaults.

**Demo data:** `npm run seed` and the screenshot seed scripts only write to the emulators. They set the emulator host themselves, so they never touch the real project.
