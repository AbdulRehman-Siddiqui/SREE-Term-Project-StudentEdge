/**
 * Report-a-user rules (STUD-8). Kept inside the report feature for v1.0; STUD-12 will move this
 * into a moderation service. Pure and shared with the reportUser / dismissReport Cloud Functions.
 *
 *   - each reporter can report the same user only once
 *   - a case is escalated to the admin only once 3 distinct users have reported
 *   - the admin can dismiss an escalated case; it escalates again only after 3 *new* reporters
 */
export const ESCALATION_THRESHOLD = 3;

export type ReportStatus = 'pending' | 'escalated' | 'dismissed';

export interface ReportCase {
  targetId: string;
  reporterIds: string[];
  status: ReportStatus;
  /** Number of reporters already counted when the admin last dismissed the case. */
  dismissedAtCount: number;
}

export type ReportResult =
  | { ok: true; case: ReportCase; escalatedNow: boolean }
  | { ok: false; reason: 'self' | 'duplicate' | 'invalid' };

export function emptyCase(targetId: string): ReportCase {
  return { targetId, reporterIds: [], status: 'pending', dismissedAtCount: 0 };
}

/** Distinct reporters since the last dismissal. */
export function activeReporterCount(c: ReportCase): number {
  return new Set(c.reporterIds).size - c.dismissedAtCount;
}

export function statusFor(c: ReportCase): ReportStatus {
  if (activeReporterCount(c) >= ESCALATION_THRESHOLD) return 'escalated';
  return c.dismissedAtCount > 0 ? 'dismissed' : 'pending';
}

export function addReport(existing: ReportCase | null, targetId: string, reporterId: string): ReportResult {
  if (!targetId || !reporterId) return { ok: false, reason: 'invalid' };
  if (targetId === reporterId) return { ok: false, reason: 'self' };
  const c = existing ?? emptyCase(targetId);
  if (c.reporterIds.includes(reporterId)) return { ok: false, reason: 'duplicate' };
  const next: ReportCase = { ...c, reporterIds: [...c.reporterIds, reporterId] };
  next.status = statusFor(next);
  return { ok: true, case: next, escalatedNow: c.status !== 'escalated' && next.status === 'escalated' };
}

/** Admin dismisses an escalated case. Earlier reporters still cannot report again. */
export function dismissCase(c: ReportCase): ReportCase {
  if (c.status !== 'escalated') return c;
  return { ...c, status: 'dismissed', dismissedAtCount: new Set(c.reporterIds).size };
}

export function reportFailureMessage(reason: 'self' | 'duplicate' | 'invalid'): string {
  switch (reason) {
    case 'self':
      return 'You cannot report yourself.';
    case 'duplicate':
      return 'You have already reported this user. The admin is reviewing reports.';
    case 'invalid':
      return 'This user cannot be reported.';
  }
}
