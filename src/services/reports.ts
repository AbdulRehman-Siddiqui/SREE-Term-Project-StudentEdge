import { collection, onSnapshot, orderBy, query, where, type QueryDocumentSnapshot } from 'firebase/firestore';
import { httpsCallable } from 'firebase/functions';
import { countDistinctReporters } from '../features/moderation/moderationService';
import type { ReportCaseView, ReportReason } from '../features/reports/types';
import { db, functions } from './firebase';

/** Sends a report. The server applies the moderation service rules (once per reporter, 3-reporter escalation). */
export async function reportUser(targetId: string, reason: ReportReason, details: string) {
  await httpsCallable(functions, 'reportUser')({ targetId, reason, details });
}

export async function dismissReport(targetId: string) {
  await httpsCallable(functions, 'dismissReport')({ targetId });
}

function toView(d: QueryDocumentSnapshot): ReportCaseView {
  const x = d.data();
  return {
    targetId: d.id,
    targetName: x.targetName,
    targetRole: x.targetRole,
    status: x.status,
    reporterCount: countDistinctReporters({ reporterIds: x.reporterIds ?? [], dismissedAtCount: x.dismissedAtCount ?? 0 }),
    reasons: ((x.reasons ?? []) as { reason: string; details: string; at: { toMillis(): number } }[])
      .map((r) => ({ reason: r.reason, details: r.details, at: r.at?.toMillis?.() ?? 0 }))
      .sort((a, b) => b.at - a.at),
    escalatedAt: x.escalatedAt?.toMillis?.() ?? null,
  };
}

/** Admin only (Firestore rules): escalated cases, most recently escalated first. */
export function subscribeToEscalatedReports(onData: (r: ReportCaseView[]) => void, onError: (e: Error) => void) {
  const q = query(collection(db, 'reports'), where('status', '==', 'escalated'), orderBy('escalatedAt', 'desc'));
  return onSnapshot(q, (s) => onData(s.docs.map(toView)), onError);
}
