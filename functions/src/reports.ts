import { FieldValue, getFirestore, Timestamp } from 'firebase-admin/firestore';
import { logger } from 'firebase-functions';
import { HttpsError, onCall } from 'firebase-functions/v2/https';
import {
  canDismiss,
  canModerate,
  canReport,
  decideReport,
  dismiss,
  reportFailureMessage,
  validateReport,
  type ReportCase,
} from '../../src/features/moderation/moderationService';

async function roleOf(uid: string): Promise<string | null> {
  const snap = await getFirestore().doc(`users/${uid}`).get();
  return (snap.data()?.role as string | undefined) ?? null;
}

/** A signed-in user reports another user. Every rule comes from the moderation service. */
export const reportUser = onCall(async (req) => {
  if (!req.auth) throw new HttpsError('unauthenticated', 'Please sign in first.');
  const reporterId = req.auth.uid;
  const targetId = typeof req.data?.targetId === 'string' ? req.data.targetId : '';
  const input = {
    reporterId,
    targetId,
    reason: typeof req.data?.reason === 'string' ? req.data.reason : '',
    details: typeof req.data?.details === 'string' ? req.data.details : '',
  };
  const valid = validateReport(input);
  if (!valid.ok && valid.errors.reason) throw new HttpsError('invalid-argument', 'Choose a reason for the report.');

  const db = getFirestore();
  const targetSnap = await db.doc(`users/${targetId}`).get();
  if (!targetId || !targetSnap.exists) throw new HttpsError('not-found', 'This user no longer exists.');
  const target = targetSnap.data()!;
  const allowed = canReport({ viewerId: reporterId, viewerRole: await roleOf(reporterId), targetId, targetRole: target.role });
  if (!allowed.ok) throw new HttpsError('failed-precondition', allowed.message);
  if (!valid.ok) throw new HttpsError('invalid-argument', valid.errors.details ?? valid.errors.form ?? 'Check the report and try again.');

  const ref = db.doc(`reports/${targetId}`);
  const outcome = await db.runTransaction(async (tx) => {
    const snap = await tx.get(ref);
    const current = snap.exists ? (snap.data() as ReportCase) : null;
    const decision = decideReport(current, targetId, reporterId);
    if (!decision.ok) throw new HttpsError('failed-precondition', reportFailureMessage(decision.reason));
    tx.set(
      ref,
      {
        targetId,
        targetName: target.displayName ?? 'Unknown',
        targetRole: target.role ?? 'student',
        reporterIds: decision.case.reporterIds,
        status: decision.case.status,
        dismissedAtCount: decision.case.dismissedAtCount,
        reasons: FieldValue.arrayUnion({ reason: valid.reason, details: valid.details, at: Timestamp.now() }),
        updatedAt: FieldValue.serverTimestamp(),
        ...(decision.escalatedNow ? { escalatedAt: FieldValue.serverTimestamp() } : {}),
      },
      { merge: true },
    );
    return decision;
  });
  if (outcome.escalatedNow) logger.info('Report escalated to admin', { targetId });
  return { status: 'received' };
});

/** Admin dismisses an escalated report. */
export const dismissReport = onCall(async (req) => {
  if (!req.auth) throw new HttpsError('unauthenticated', 'Please sign in first.');
  const actorRole = await roleOf(req.auth.uid);
  const asAdmin = canModerate(actorRole);
  if (!asAdmin.ok) throw new HttpsError('permission-denied', asAdmin.message);
  const targetId = typeof req.data?.targetId === 'string' ? req.data.targetId : '';
  const db = getFirestore();
  const ref = db.doc(`reports/${targetId}`);
  await db.runTransaction(async (tx) => {
    const snap = await tx.get(ref);
    const c = snap.exists ? (snap.data() as ReportCase) : null;
    const allowed = canDismiss({ actorRole, case: c });
    if (!allowed.ok) throw new HttpsError(c ? 'failed-precondition' : 'not-found', allowed.message);
    const next = dismiss(c!);
    tx.update(ref, { status: next.status, dismissedAtCount: next.dismissedAtCount, dismissedAt: FieldValue.serverTimestamp(), dismissedBy: req.auth!.uid });
  });
  return { status: 'dismissed' };
});
