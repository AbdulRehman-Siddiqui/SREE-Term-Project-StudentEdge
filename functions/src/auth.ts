import { getAuth } from 'firebase-admin/auth';
import { FieldValue, getFirestore } from 'firebase-admin/firestore';
import { logger } from 'firebase-functions';
import { HttpsError, onCall } from 'firebase-functions/v2/https';
import { detectUcpRole, normalizeEmail } from '../../src/features/auth/rules/role';
import { normalizeRollNumber } from '../../src/features/auth/rules/rollNumber';

export const NOT_UCP_ACCOUNT = 'Only @ucp.edu.pk Microsoft accounts can sign in. Please use your UCP account.';

function adminEmails(): string[] {
  return (process.env.ADMIN_EMAILS ?? 'admin@ucp.edu.pk').split(',').map((e) => e.trim()).filter(Boolean);
}

/**
 * Called by the app right after Firebase sign-in.
 * First Microsoft login: checks the UCP domain, detects the role and stores the profile.
 * Later logins (and alumni, whose profile is created at registration): returns the stored profile.
 */
export const completeSignIn = onCall(async (req) => {
  if (!req.auth) throw new HttpsError('unauthenticated', 'Please sign in first.');
  const { uid, token } = req.auth;
  const db = getFirestore();
  const ref = db.doc(`users/${uid}`);
  const existing = await ref.get();
  if (existing.exists) {
    const data = existing.data()!;
    return { ...data, createdAt: data.createdAt?.toMillis?.() ?? null };
  }

  const provider = token.firebase?.sign_in_provider;
  if (provider !== 'microsoft.com') {
    throw new HttpsError('failed-precondition', 'No Student-Edge account was found for this login.');
  }
  const email = normalizeEmail(token.email ?? '');
  const role = detectUcpRole(email, adminEmails());
  if (!role) {
    logger.warn('Rejected non-UCP Microsoft account', { uid });
    await getAuth().deleteUser(uid).catch(() => undefined);
    throw new HttpsError('permission-denied', NOT_UCP_ACCOUNT);
  }

  const local = email.slice(0, email.lastIndexOf('@'));
  const profile = {
    uid,
    email,
    displayName: (token.name as string | undefined) || local,
    role,
    rollNumber: role === 'student' ? normalizeRollNumber(local) : null,
  };
  try {
    await ref.create({ ...profile, createdAt: FieldValue.serverTimestamp() });
  } catch (e) {
    // Two parallel first logins: the other call already created it.
    if ((e as { code?: number }).code !== 6) throw e;
  }
  logger.info('Created profile on first login', { uid, role });
  return { ...profile, createdAt: Date.now() };
});
