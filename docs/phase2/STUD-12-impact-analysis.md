# STUD-12 impact analysis: moving report rules into one moderation service

This analysis is based only on the code on `main` at commit `22cb9b3`, before any STUD-12 change. It covers four things: reporting a user, counting distinct reporters, escalating to the admin, and dismissing a case.

## Files involved

| File | Role today | Report rules it holds |
|---|---|---|
| `src/features/reports/rules/escalation.ts` | Pure rules for STUD-8, shared with Cloud Functions | `ESCALATION_THRESHOLD = 3`, `ReportCase`, `emptyCase`, `activeReporterCount`, `statusFor`, `addReport` (rejects self, duplicate and invalid reports; decides escalation), `dismissCase`, `reportFailureMessage` |
| `src/features/reports/types.ts` | Shared types | `REPORT_REASONS` (5 reasons), `ReportCaseView` |
| `src/features/reports/ReportButton.tsx` | "Report" button on posts and items | None: it only navigates to `/report/[userId]` |
| `src/app/(app)/report/[userId].tsx` | Report screen | **Rules in the screen:** a reason is required, `Other` needs details, and you can't report yourself (`userId === profile.uid`) |
| `src/app/(app)/(tabs)/moderation.tsx` | Admin Moderation tab: list of escalated cases and the Dismiss confirmation (`ConfirmDialog`) | None directly. It displays `reporterCount` from the service and sums it for the hero card. |
| `src/app/(app)/(tabs)/index.tsx` (feed) and `items.tsx` (lost & found) | Show `ReportButton` | **Rule in the screen:** the button is hidden for admins (`profile.role !== "admin"`) and for your own posts and items |
| `src/services/reports.ts` | Firebase calls: `reportUser` and `dismissReport` callables, and `subscribeToEscalatedReports` | **Rule duplicated:** `toView` recomputes the active reporter count (`new Set(reporterIds).size - dismissedAtCount`), a copy of `activeReporterCount` |
| `functions/src/reports.ts` | `reportUser` and `dismissReport` callable Cloud Functions | **Rules duplicated or kept here:** its own `REASONS` list (a copy of `REPORT_REASONS`), details trimmed and cut to 500 characters, admins can't be reported, admins can't report, only the admin can dismiss, and only escalated cases can be dismissed (this repeats a guard inside `dismissCase`) |
| `functions/src/index.ts` | Exports `reportUser` and `dismissReport` | None |
| `firestore.rules` | `match /reports/{targetId}`: only admins can read, and no client can write | Access control only. It stays where it is: Firestore rules can't import TypeScript. |
| `firestore.indexes.json` | Composite index on `reports` (`status` ascending, `escalatedAt` descending) for the admin query | None |
| `src/features/reports/__tests__/escalation.test.ts` | 9 Jest tests for the escalation rules | None (tests) |

## Classes, types and functions

There are no classes. The logic is all plain functions and types:
- `ReportCase`, `ReportStatus`, `ReportResult`, `ReportCaseView` and `ReportReason`
- the rule functions listed above
- the callables `reportUser` and `dismissReport`, and the client wrappers with the same names

## Firestore collections

- **`reports/{targetId}`:** one document per reported user, with these fields:
  - `targetId`, `targetName`, `targetRole`
  - `reporterIds[]`, `status` (`pending`, `escalated` or `dismissed`), `dismissedAtCount`
  - `reasons[]` (each with `reason`, `details` and `at`)
  - `updatedAt`, `escalatedAt`, `dismissedAt`, `dismissedBy`
- **`users/{uid}`:** read by the functions, for the target's name and role and the caller's role

## Screens

- **Report screen:** `/report/[userId]`
- **Admin Moderation tab:** list, counts and Dismiss confirmation
- **Feed and Lost & Found tabs:** entry points through `ReportButton`

## How it works today

1. **Report:** the screen checks the form, then calls `reportUser`. The callable checks the reason against its own list, checks admin roles, then runs `addReport` inside a transaction. If the report is accepted, it writes `reporterIds`, `status` and `dismissedAtCount`, and sets `escalatedAt` the first time a case escalates.
2. **Count:** distinct reporters since the last dismissal, computed by `activeReporterCount` on the server and again by `toView` in the client service.
3. **Escalate:** `status = 'escalated'` once there are at least 3 active distinct reporters. After a dismissal, it takes 3 new reporters to escalate again.
4. **Dismiss:** the admin confirms, then `dismissReport` runs a role check and a check that the case is escalated, then `dismissCase` stores `dismissedAtCount` as the current distinct total.

## Risks of moving this into one service

| Risk | Why | Mitigation |
|---|---|---|
| **Behaviour drift** | Messages and thresholds are user-visible, and the functions rely on exact error texts | Move the code without rewriting it, and keep every message string. The existing 9 tests must pass unchanged in content. |
| **Cloud Functions build** | Functions compile with `rootDir ".."` and import shared code by relative path. A new location must stay inside that root and stay pure, with no React Native or Firebase client imports. | Put the service in `src/features/moderation/` with no platform imports, then run `npm --prefix functions run build`. |
| **Stored data compatibility** | Existing `reports` documents must still parse | Keep the `ReportCase` field names and status values exactly as they are |
| **Rule now enforced on the server too** | Today only the screen requires details when the reason is `Other`. Sharing one validation function adds that check to the callable as well. | This can't happen through the app UI, because the screen already blocks it. Recorded in ASSUMPTIONS.md. |
| **Admin visibility rule in screens** | `profile.role !== "admin"` in the feed and items screens decides whether to show the button | Replace it with a service function, `canReport(viewerRole, viewerId, targetId)` |
| **Concurrency** | Escalation is decided inside a Firestore transaction | Keep the transaction in the callable; only the pure decision moves |
| **Duplicated count in the client** | `toView` must keep showing the same number | Call the service's count function |
| **No moderation service before STUD-12** | `AGENTS.md` said not to create one before STUD-12 | This story is STUD-12, so the refactor is now allowed |

## Out of scope

- Firestore security rules and indexes: unchanged
- UI layout and wording: unchanged
- Notifications: none exist today
- AI features: none added (STUD-12 adds no AI)
