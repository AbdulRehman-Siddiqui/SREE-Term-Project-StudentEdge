import type { ReportStatus } from './rules/escalation';

export const REPORT_REASONS = ['Spam', 'Harassment', 'Fake referral or offer', 'Inappropriate content', 'Other'] as const;
export type ReportReason = (typeof REPORT_REASONS)[number];

/** What the admin sees for an escalated case. Reporter identities are not shown. */
export interface ReportCaseView {
  targetId: string;
  targetName: string;
  targetRole: string;
  status: ReportStatus;
  reporterCount: number;
  reasons: { reason: string; details: string; at: number }[];
  escalatedAt: number | null;
}
