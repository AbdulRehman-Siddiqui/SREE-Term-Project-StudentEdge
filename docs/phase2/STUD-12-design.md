# STUD-12 design note: one moderation service

## Goal

All rules for reporting users and moderating reports live in **one pure module**, `src/features/moderation/moderationService.ts`:
- The screens, the client Firebase service (`src/services/reports.ts`) and the Cloud Functions (`functions/src/reports.ts`) call it.
- None of them holds a report rule of its own.
- Behaviour stays exactly the same.

**Why it's pure:** it imports no React Native and no Firebase client or admin code, so the app, the Cloud Functions build (which compiles with `rootDir ".."`) and Jest can all use it.

## Public API

| Function | Purpose | Replaces |
|---|---|---|
| `REPORT_REASONS`, `ESCALATION_THRESHOLD`, `DETAILS_MAX_LENGTH` (500) | Constants | `types.ts` reasons, the `REASONS` copy in the functions, the hard-coded `500` |
| `validateReport({ reporterId, targetId, reason, details })` | Checks the form and the request. Returns `{ ok: true, details }`, with the details trimmed and cut to 500 characters, or `{ ok: false, field, message }` | Checks in the screen and in the callable |
| `canReport({ viewerId, viewerRole, targetId, targetRole? })` | Whether the **Report** action is allowed: never yourself, never as an admin, never against an admin | `profile.role !== "admin"` in the screens and the admin checks in the callable |
| `countDistinctReporters(case)` | Distinct reporters since the last dismissal | `activeReporterCount` and the copy in `toView` |
| `decideReport(existing, targetId, reporterId)` | Adds a report if it's allowed, and returns the new case plus `escalatedNow`. Rejects duplicates and self-reports. | `addReport` |
| `statusFor(case)` | `pending`, `escalated` or `dismissed` | Same |
| `canDismiss({ actorRole, case })` | Only the admin, and only an escalated case. Returns `{ ok, message }` | The checks in the `dismissReport` callable |
| `dismiss(case)` | Applies the dismissal (stores `dismissedAtCount`) | `dismissCase` |
| `reportFailureMessage(reason)` | User-facing texts, unchanged | Same |

## Behaviour this must keep

- One report per reporter per reported user. A second attempt gets "You have already reported this user. The admin is reviewing reports."
- A case stays `pending` with 1 or 2 distinct reporters and becomes `escalated` at 3. A 4th reporter keeps it escalated, with `escalatedNow` false.
- The admin can dismiss only escalated cases. After a dismissal, it takes 3 **new** reporters to escalate again, and earlier reporters still can't report again.
- You can't report yourself. Admins can't report, and admins can't be reported.

## Call sites after the change

- **`functions/src/reports.ts`:** `validateReport`, `canReport`, `decideReport`, `canDismiss` and `dismiss`. The Firestore transaction stays in the callable.
- **`src/services/reports.ts`:** `countDistinctReporters` in `toView`.
- **`src/app/(app)/report/[userId].tsx`:** `validateReport` and `canReport`.
- **Feed and Lost & Found screens:** `canReport` decides whether the Report button is shown.
- **`src/features/reports/rules/escalation.ts`:** removed. Its tests move with their content unchanged and import from the new module.

## Tests

- The existing 9 escalation tests must still pass.
- New service tests:
  - the same reporter twice
  - exactly 2 reporters (not escalated)
  - exactly 3 reporters (escalated now)
  - a dismissed report, including who may dismiss
  - `validateReport` cases
  - `canReport` cases
  - the count after a dismissal

## Not changing

Firestore rules, indexes, stored field names, UI layout and wording. No AI.
