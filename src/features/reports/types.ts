import type { ReportStatus } from '../moderation/moderationService';

export { REPORT_REASONS, type ReportReason } from '../moderation/moderationService';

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
