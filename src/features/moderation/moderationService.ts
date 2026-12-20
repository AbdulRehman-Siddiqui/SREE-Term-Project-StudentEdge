/**
 * Moderation service (STUD-12): every rule for reporting users and moderating reports.
 * Pure TypeScript with no React Native or Firebase imports, so the app screens, the client
 * Firebase service and the reportUser / dismissReport Cloud Functions all share it.
 *
 *   - each reporter can report the same user only once
 *   - a case is escalated to the admin only once 3 distinct users have reported
 *   - the admin can dismiss an escalated case; it escalates again only after 3 *new* reporters
 *   - nobody reports themselves; admins do not report and cannot be reported
 *
 * Moved from src/features/reports/rules/escalation.ts and the screens / Cloud Functions without
 * changing behaviour or messages.
 */
import { containsPhoneNumber } from '../posts/rules/phone';

export const ESCALATION_THRESHOLD = 3;
export const DETAILS_MAX_LENGTH = 500;
export const REPORT_REASONS = ['Spam', 'Harassment', 'Fake referral or offer', 'Inappropriate content', 'Other'] as const;
export type ReportReason = (typeof REPORT_REASONS)[number];

export type ReportStatus = 'pending' | 'escalated' | 'dismissed';

export interface ReportCase {
  targetId: string;
  reporterIds: string[];
  status: ReportStatus;
  /** Number of reporters already counted when the admin last dismissed the case. */
  dismissedAtCount: number;
}

export type ReportFailure = 'self' | 'duplicate' | 'invalid';

export type ReportDecision = { ok: true; case: ReportCase; escalatedNow: boolean } | { ok: false; reason: ReportFailure };

// ---------------------------------------------------------------- validate a report

export interface ReportInput {
  reporterId: string;
  targetId: string;
  reason: string | null | undefined;
  details: string;
}

export type ReportValidation = { ok: true; reason: ReportReason; details: string } | { ok: false; errors: { reason?: string; details?: string; form?: string } };

export function isReportReason(r: unknown): r is ReportReason {
  return typeof r === 'string' && (REPORT_REASONS as readonly string[]).includes(r);
}

/** Checks the report form / request. Returns the cleaned details (trimmed, max 500 characters). */
export function validateReport(input: ReportInput): ReportValidation {
  const errors: { reason?: string; details?: string; form?: string } = {};
  if (input.reporterId && input.reporterId === input.targetId) errors.form = reportFailureMessage('self');
  if (!input.reason) errors.reason = 'Choose a reason.';
  else if (!isReportReason(input.reason)) errors.reason = 'Choose a reason for the report.';
  if (input.reason === 'Other' && !input.details.trim()) errors.details = 'Tell the admin what happened.';
  if (containsPhoneNumber(input.details)) errors.details = 'Remove phone numbers.';
  if (Object.keys(errors).length) return { ok: false, errors };
  return { ok: true, reason: input.reason as ReportReason, details: input.details.trim().slice(0, DETAILS_MAX_LENGTH) };
}

// ---------------------------------------------------------------- who may report

export interface CanReportInput {
  viewerId: string;
  viewerRole: string | null | undefined;
  targetId: string;
  targetRole?: string | null;
}

export type Permission = { ok: true } | { ok: false; message: string };

/** Whether the Report action is allowed (also decides if the Report button is shown). */
export function canReport({ viewerId, viewerRole, targetId, targetRole }: CanReportInput): Permission {
  // Same order as the original Cloud Function: admin target, then admin reporter, then self.
  if (targetRole === 'admin') return { ok: false, message: reportFailureMessage('invalid') };
  if (viewerRole === 'admin') return { ok: false, message: 'Admins handle reports from the Moderation tab.' };
  if (viewerId === targetId) return { ok: false, message: reportFailureMessage('self') };
  return { ok: true };
}

// ---------------------------------------------------------------- count and escalate

export function emptyCase(targetId: string): ReportCase {
  return { targetId, reporterIds: [], status: 'pending', dismissedAtCount: 0 };
}

/** Distinct reporters since the last dismissal. */
export function countDistinctReporters(c: Pick<ReportCase, 'reporterIds' | 'dismissedAtCount'>): number {
  return new Set(c.reporterIds ?? []).size - (c.dismissedAtCount ?? 0);
}

export function statusFor(c: ReportCase): ReportStatus {
  if (countDistinctReporters(c) >= ESCALATION_THRESHOLD) return 'escalated';
  return c.dismissedAtCount > 0 ? 'dismissed' : 'pending';
}

/** Adds a report when allowed and decides escalation. Does not modify `existing`. */
export function decideReport(existing: ReportCase | null, targetId: string, reporterId: string): ReportDecision {
  if (!targetId || !reporterId) return { ok: false, reason: 'invalid' };
  if (targetId === reporterId) return { ok: false, reason: 'self' };
  const c = existing ?? emptyCase(targetId);
  if (c.reporterIds.includes(reporterId)) return { ok: false, reason: 'duplicate' };
  const next: ReportCase = { ...c, reporterIds: [...c.reporterIds, reporterId] };
  next.status = statusFor(next);
  return { ok: true, case: next, escalatedNow: c.status !== 'escalated' && next.status === 'escalated' };
}

// ---------------------------------------------------------------- dismiss

/** Only the admin moderates reports. */
export function canModerate(role: string | null | undefined): Permission {
  return role === 'admin' ? { ok: true } : { ok: false, message: 'Only the admin can dismiss reports.' };
}

/** Only the admin, and only an escalated case. */
export function canDismiss({ actorRole, case: c }: { actorRole: string | null | undefined; case: ReportCase | null }): Permission {
  const moderator = canModerate(actorRole);
  if (!moderator.ok) return moderator;
  if (!c) return { ok: false, message: 'Report not found.' };
  if (c.status !== 'escalated') return { ok: false, message: 'Only escalated reports can be dismissed.' };
  return { ok: true };
}

/** Admin dismisses an escalated case. Earlier reporters still cannot report again. */
export function dismiss(c: ReportCase): ReportCase {
  if (c.status !== 'escalated') return c;
  return { ...c, status: 'dismissed', dismissedAtCount: new Set(c.reporterIds).size };
}

export function reportFailureMessage(reason: ReportFailure): string {
  switch (reason) {
    case 'self':
      return 'You cannot report yourself.';
    case 'duplicate':
      return 'You have already reported this user. The admin is reviewing reports.';
    case 'invalid':
      return 'This user cannot be reported.';
  }
}
