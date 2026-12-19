import { FieldValue, getFirestore, Timestamp } from 'firebase-admin/firestore';
import { logger } from 'firebase-functions';
import { HttpsError, onCall } from 'firebase-functions/v2/https';
import { addReport, dismissCase, reportFailureMessage, type ReportCase } from '../../src/features/reports/rules/escalation';

const REASONS = ['Spam', 'Harassment', 'Fake referral or offer', 'Inappropriate content', 'Other'];

async function roleOf(uid: string): Promise<string | null> {
  const snap = await getFirestore().doc(`users/${uid}`).get();
  return (snap.data()?.role as string | undefined) ?? null;
}

/** A signed-in user reports another user. Escalation uses the report feature's pure rules. */
export const reportUser = onCall(async (req) => {
  if (!req.auth) throw new HttpsError('unauthenticated', 'Please sign in first.');
  const reporterId = req.auth.uid;
  const targetId = typeof req.data?.targetId === 'string' ? req.data.targetId : '';
  const reason = typeof req.data?.reason === 'string' ? req.data.reason : '';
  const details = typeof req.data?.details === 'string' ? req.data.details.trim().slice(0, 500) : '';
  if (!REASONS.includes(reason)) throw new HttpsError('invalid-argument', 'Choose a reason for the report.');

  const db = getFirestore();
  const targetSnap = await db.doc(`users/${targetId}`).get();
  if (!targetId || !targetSnap.exists) throw new HttpsError('not-found', 'This user no longer exists.');
  const target = targetSnap.data()!;
  if (target.role === 'admin') throw new HttpsError('failed-precondition', reportFailureMessage('invalid'));
  if ((await roleOf(reporterId)) === 'admin') throw new HttpsError('failed-precondition', 'Admins handle reports from the Moderation tab.');

  const ref = db.doc(`reports/${targetId}`);
  const outcome = await db.runTransaction(async (tx) => {
    const snap = await tx.get(ref);
    const current = snap.exists ? (snap.data() as ReportCase) : null;
    const result = addReport(current, targetId, reporterId);
    if (!result.ok) throw new HttpsError('failed-precondition', reportFailureMessage(result.reason));
    tx.set(ref, {
      targetId,
      targetName: target.displayName ?? 'Unknown',
      targetRole: target.role ?? 'student',
      reporterIds: result.case.reporterIds,
      status: result.case.status,
      dismissedAtCount: result.case.dismissedAtCount,
      reasons: FieldValue.arrayUnion({ reason, details, at: Timestamp.now() }),
      updatedAt: FieldValue.serverTimestamp(),
      ...(result.escalatedNow ? { escalatedAt: FieldValue.serverTimestamp() } : {}),
    }, { merge: true });
    return result;
  });
  if (outcome.escalatedNow) logger.info('Report escalated to admin', { targetId });
  return { status: 'received' };
});

/** Admin dismisses an escalated report. */
export const dismissReport = onCall(async (req) => {
  if (!req.auth) throw new HttpsError('unauthenticated', 'Please sign in first.');
  if ((await roleOf(req.auth.uid)) !== 'admin') throw new HttpsError('permission-denied', 'Only the admin can dismiss reports.');
  const targetId = typeof req.data?.targetId === 'string' ? req.data.targetId : '';
  const db = getFirestore();
  const ref = db.doc(`reports/${targetId}`);
  await db.runTransaction(async (tx) => {
    const snap = await tx.get(ref);
    if (!snap.exists) throw new HttpsError('not-found', 'Report not found.');
    const c = snap.data() as ReportCase;
    if (c.status !== 'escalated') throw new HttpsError('failed-precondition', 'Only escalated reports can be dismissed.');
    const next = dismissCase(c);
    tx.update(ref, { status: next.status, dismissedAtCount: next.dismissedAtCount, dismissedAt: FieldValue.serverTimestamp(), dismissedBy: req.auth!.uid });
  });
  return { status: 'dismissed' };
});
