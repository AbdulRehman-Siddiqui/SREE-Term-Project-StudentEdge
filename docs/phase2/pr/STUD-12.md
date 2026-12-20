# STUD-12: moderation service refactor

## Summary
- All report rules now live in `src/features/moderation/moderationService.ts`: `validateReport`, `canReport`, `countDistinctReporters`, `decideReport`, `statusFor`, `canModerate`, `canDismiss`, `dismiss` and `reportFailureMessage`.
- The `reportUser` and `dismissReport` Cloud Functions, the report screen, the feed, the Lost & Found tab and the client reports service now call the service. None of them holds report rules any more. `src/features/reports/rules/escalation.ts` is removed.
- Behaviour and messages are unchanged: one report per reporter per user, no escalation before 3 distinct reporters, escalation at 3, and the admin can dismiss.
- Docs: `docs/phase2/STUD-12-impact-analysis.md`, `docs/phase2/STUD-12-design.md`. No AI.

## Test results
| | Suites | Tests |
|---|---|---|
| Before (main `22cb9b3`) | 19 passed | 123 passed |
| After | 20 passed | 134 passed (the old 9 escalation tests unchanged, plus 11 new service tests) |

TypeScript: 0 errors. ESLint: 0 problems. Functions build: OK.

## Manual check (emulators)
- Duplicate report refused: "You have already reported this user…"
- Hina Raza listed at 3 distinct reporters
- Dismissal succeeded: `status` dismissed, `dismissedAtCount` 3
