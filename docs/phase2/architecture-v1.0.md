# Student-Edge v1.0 architecture (recovered from the code)

**Source:** the `v1.0` tag (`251c8ab`), read in a temporary worktree (`git worktree add --detach … v1.0`). Only what exists in that code is drawn: no AI, and none of the later additions (interests, item responses, AI service).

```mermaid
flowchart TB
  subgraph Device["Android app (Expo SDK 58, React Native, TypeScript)"]
    direction TB
    subgraph UI["Screens: src/app (Expo Router)"]
      AUTHS["(auth): sign-in, alumni register, alumni sign-in"]
      TABS["(app)/(tabs): feed, cv, items, counselling, moderation, profile"]
      FORMS["(app): posts/new, items/new, slots/new, cv/edit, cv/preview, report/[userId]"]
    end
    COMP["Reusable components: src/components<br/>Button, Input, Card, StatusChip, TopBar, EmptyState, Toast…"]
    THEME["Design tokens: src/theme<br/>colors, spacing, typography"]
    subgraph FEAT["Features: src/features"]
      FUI["Feature UI: AuthProvider, PostCard, ItemCard, CvView,<br/>FacultySlots, StudentSlots, ReportButton"]
      RULES["Pure rules: auth/rules (otp, rollNumber, role, password),<br/>posts/rules (phone, validatePost), items/rules, slots/rules,<br/>reports/rules/escalation, cv/template + html + validation"]
    end
    subgraph SVC["Services: src/services (all Firebase calls)"]
      S1["auth, microsoft, alumni"]
      S2["posts, items, slots, cv, reports"]
      S3["firebase (SDK init + emulator), config, pdf, photos, errors"]
    end
  end

  subgraph Firebase["Firebase (Emulator Suite in local development)"]
    FAUTH[("Authentication")]
    FS[("Cloud Firestore<br/>users, rollNumbers, pendingAlumni, posts,<br/>items, slots, slotRequests, cvs, reports")]
    ST[("Cloud Storage<br/>items/{uid}/…jpg")]
    subgraph FN["Cloud Functions: functions/src"]
      F1["auth.ts: completeSignIn"]
      F2["alumni.ts: requestAlumniOtp, verifyAlumniOtp,<br/>completeAlumniRegistration"]
      F3["reports.ts: reportUser, dismissReport"]
      F4["email.ts: EmailSender (console in emulator)"]
    end
  end
  ENTRA["Microsoft Entra ID (UCP tenant)"]
  DEVICE_OS["Device: print, file system, share sheet, image picker"]

  UI --> COMP
  UI --> FEAT
  UI --> SVC
  COMP --> THEME
  UI --> THEME
  FUI --> SVC
  SVC --> RULES
  S1 --> ENTRA
  S1 --> FAUTH
  S1 -->|callables| F1
  S1 -->|callables| F2
  S2 --> FS
  S2 --> ST
  S2 -->|callables| F3
  S3 --> DEVICE_OS
  F1 --> FAUTH
  F1 --> FS
  F2 --> FAUTH
  F2 --> FS
  F2 --> F4
  F3 --> FS
  FN -->|shared pure rules, rootDir '..'| RULES
```

Rendered: `architecture-v1.0.png`

## Verification against the code (v1.0)

| Box or arrow | Proof (file or import at `v1.0`) |
|---|---|
| Screens in `src/app` (Expo Router) | `src/app/_layout.tsx`, `(auth)/*`, `(app)/(tabs)/*`, `(app)/cv/*`, `posts/new.tsx`, `items/new.tsx`, `slots/new.tsx`, `report/[userId].tsx` |
| Screens → components | e.g. `src/app/(app)/report/[userId].tsx`: `import { AppText, Button, … } from '../../../components'` |
| Screens and components → theme | `src/components/Button.tsx`: `from '../theme'`; 12 screen files import `theme` |
| Screens → features | `report/[userId].tsx` imports `features/reports/types`; tabs import `PostCard`, `ItemCard` and others |
| Screens → services | Screens import `services/errors` 15 times, plus `cv` 3, `alumni`, `auth`, `config`, `items`, `posts` and `reports` 2 each, and `pdf`, `photos` and `slots` 1 each |
| **No screen or feature imports Firebase** | `grep "from 'firebase"` in `src/app`, `src/features` and `src/components` finds nothing |
| Feature UI → services | `features/auth/AuthProvider.tsx`: `from '../../services/auth'`; `slots/FacultySlots.tsx` and `StudentSlots.tsx` import services |
| Services → pure rules and types | `services/auth.ts`: `isUcpEmail` from `features/auth/rules/role`; `services/slots.ts`: `features/slots/rules/slotRules`; type imports from `auth`, `cv`, `items`, `posts`, `reports` and `slots` |
| Services → Firebase SDK | `firebase/app` (1), `firebase/auth` (4), `firebase/firestore` (6), `firebase/functions` (4), `firebase/storage` (2) |
| `firebase` init and emulator | `services/firebase.ts`: `connectAuthEmulator`, `connectFirestoreEmulator`, `connectFunctionsEmulator`, `connectStorageEmulator` |
| auth and microsoft → Entra ID | `services/microsoft.ts` uses `expo-auth-session` and `expo-web-browser` |
| auth → `completeSignIn` | `services/auth.ts:29`: `httpsCallable(functions, 'completeSignIn')` |
| alumni → OTP callables | `services/alumni.ts:14,23`: `requestAlumniOtp`, `verifyAlumniOtp`; `completeAlumniRegistration` |
| reports → callables | `services/reports.ts`: `reportUser`, `dismissReport` |
| Services → Firestore collections | `items`, `posts`, `reports`, `slotRequests`, `slots`, `cvs` (`collection` and `doc` calls in `src/services`) |
| items → Storage | `services/items.ts:14,44`: `ref`, `uploadBytes`, `getDownloadURL` |
| pdf and photos → device | `services/pdf.ts`: `expo-print`, `expo-file-system`, `expo-sharing`; `photos.ts`: `expo-image-picker` |
| Functions → Firestore | `functions/src`: `users/` (4), `pendingAlumni/` (3), `rollNumbers/` (2), `reports/` (2) |
| Functions → Auth | `firebase-admin/auth` in `auth.ts` and `alumni.ts` |
| alumni → EmailSender | `functions/src/alumni.ts:18`: `getEmailSender` from `./email`; `email.ts` has `ConsoleEmailSender` |
| Functions → shared rules | `functions/src` imports `src/features/auth/rules/rollNumber` (2), `role` (2), `password` (1) and `reports/rules/escalation` (1). `functions/tsconfig.json` has `rootDir ".."`. |
| Exported functions | `functions/src/index.ts`: `completeSignIn`, the three alumni callables, `reportUser`, `dismissReport` |

## Corrections

What changed between my first draft and this checked version:
1. **User profiles:** the draft had a services → `users` arrow. The client never reads `users` directly at v1.0: `services/auth.ts` gets the profile from the `completeSignIn` callable. Only Cloud Functions read and write `users`, `rollNumbers` and `pendingAlumni`.
2. **Features → services:** the draft said features never call services. Three feature UI files do: `AuthProvider`, `FacultySlots` and `StudentSlots`. I split features into feature UI and pure rules, and drew feature UI → services.
3. **Services → rules:** I added this arrow. Services import pure rules and types (`role`, `slotRules`), so the dependency also points from services to features.
4. **Functions → shared rules:** I added this arrow. Cloud Functions import pure rules from `src/features`; the draft had the functions as a separate codebase with no shared code.
5. **Removed later additions:** `postInterests` and `itemResponses` were removed from the Firestore box. They don't exist at v1.0 (they were added after the tag).
6. **Photos:** `photos.ts` only picks images. The Storage upload is in `items.ts`, so the Storage arrow comes from the posts/items/slots service group.
7. **Callables:** `completeSignIn` is called from `services/auth.ts`, not from the alumni service.
8. **No AI:** there's no AI or FastAPI box. v1.0 has none.
