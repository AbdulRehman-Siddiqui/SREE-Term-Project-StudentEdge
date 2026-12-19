import { createHash, randomBytes, randomInt } from 'node:crypto';
import { getAuth } from 'firebase-admin/auth';
import { FieldValue, getFirestore } from 'firebase-admin/firestore';
import { logger } from 'firebase-functions';
import { HttpsError, onCall } from 'firebase-functions/v2/https';
import {
  canResend,
  checkOtp,
  createOtpRecord,
  generateOtp,
  OTP_RESEND_COOLDOWN_MS,
  otpFailureMessage,
  type OtpRecord,
} from '../../src/features/auth/rules/otp';
import { isValidEmail, validatePassword } from '../../src/features/auth/rules/password';
import { normalizeEmail } from '../../src/features/auth/rules/role';
import { normalizeRollNumber, validateRollNumber } from '../../src/features/auth/rules/rollNumber';
import { getEmailSender, isEmulator } from './email';

const REGISTRATION_TOKEN_TTL_MS = 15 * 60 * 1000;

interface PendingAlumnus extends OtpRecord {
  email: string;
  rollNumber: string;
  name: string;
  registrationToken?: string;
  tokenExpiresAt?: number;
}

const hashCode = (email: string) => (code: string) => createHash('sha256').update(`${email}:${code}`).digest('hex');
const docId = (email: string) => createHash('sha256').update(email).digest('hex').slice(0, 40);

function str(v: unknown): string {
  return typeof v === 'string' ? v : '';
}

/** Step 1: check the roll number, then email a 6-digit code. */
export const requestAlumniOtp = onCall(async (req) => {
  const rollError = validateRollNumber(str(req.data?.rollNumber));
  if (rollError) throw new HttpsError('invalid-argument', rollError);
  const rollNumber = normalizeRollNumber(str(req.data?.rollNumber));
  const email = normalizeEmail(str(req.data?.email));
  const name = str(req.data?.name).trim();
  if (!name) throw new HttpsError('invalid-argument', 'Full name is required.');
  if (!isValidEmail(email)) throw new HttpsError('invalid-argument', 'Enter a valid email address.');

  const db = getFirestore();
  if ((await db.doc(`rollNumbers/${rollNumber}`).get()).exists) {
    throw new HttpsError('already-exists', 'An alumni account already exists for this roll number. Sign in instead.');
  }
  const existingUser = await getAuth().getUserByEmail(email).catch(() => null);
  if (existingUser) throw new HttpsError('already-exists', 'This email is already registered. Sign in instead.');

  const ref = db.doc(`pendingAlumni/${docId(email)}`);
  const previous = (await ref.get()).data() as PendingAlumnus | undefined;
  const now = Date.now();
  if (!canResend(previous ?? null, now)) {
    const wait = Math.ceil((OTP_RESEND_COOLDOWN_MS - (now - previous!.createdAt)) / 1000);
    throw new HttpsError('resource-exhausted', `Please wait ${wait} seconds before requesting another code.`);
  }

  const code = generateOtp(randomInt);
  const record: PendingAlumnus = { ...createOtpRecord(hashCode(email)(code), now), email, rollNumber, name };
  await ref.set(record);

  try {
    await getEmailSender().send({
      to: email,
      subject: 'Your Student-Edge verification code',
      text: `Assalam-o-Alaikum ${name},\n\nYour Student-Edge verification code is ${code}.\nIt expires in 10 minutes. Do not share it with anyone.\n\nRoll number: ${rollNumber}`,
    });
  } catch {
    await ref.delete();
    throw new HttpsError('unavailable', 'We could not send the email right now. Please try again later.');
  }
  logger.info('Alumni OTP sent', { rollNumber });
  // In the emulator the code is also returned so the app can print it to its own console.
  return { expiresAt: record.expiresAt, devCode: isEmulator() ? code : undefined };
});

/** Step 2: check the code. Success returns a short-lived token for setting the password. */
export const verifyAlumniOtp = onCall(async (req) => {
  const email = normalizeEmail(str(req.data?.email));
  const ref = getFirestore().doc(`pendingAlumni/${docId(email)}`);
  const snap = await ref.get();
  if (!snap.exists) throw new HttpsError('not-found', 'No code was requested for this email. Start again.');
  const pending = snap.data() as PendingAlumnus;

  const result = checkOtp(pending, str(req.data?.code), Date.now(), hashCode(email));
  if (!result.ok) {
    if (result.reason !== 'malformed') await ref.update({ attempts: result.record.attempts });
    throw new HttpsError('invalid-argument', otpFailureMessage(result.reason, result.attemptsLeft), {
      reason: result.reason,
      attemptsLeft: result.attemptsLeft,
    });
  }
  const registrationToken = randomBytes(24).toString('hex');
  await ref.update({
    attempts: result.record.attempts,
    verified: true,
    registrationToken,
    tokenExpiresAt: Date.now() + REGISTRATION_TOKEN_TTL_MS,
  });
  return { registrationToken };
});

/** Step 3: set a password; creates the Firebase account and the alumnus profile. */
export const completeAlumniRegistration = onCall(async (req) => {
  const email = normalizeEmail(str(req.data?.email));
  const password = str(req.data?.password);
  const token = str(req.data?.registrationToken);
  const passwordError = validatePassword(password);
  if (passwordError) throw new HttpsError('invalid-argument', passwordError);

  const db = getFirestore();
  const ref = db.doc(`pendingAlumni/${docId(email)}`);
  const snap = await ref.get();
  const pending = snap.data() as PendingAlumnus | undefined;
  if (!pending?.verified || !pending.registrationToken || pending.registrationToken !== token) {
    throw new HttpsError('permission-denied', 'Your email is not verified. Start registration again.');
  }
  if (Date.now() > (pending.tokenExpiresAt ?? 0)) {
    throw new HttpsError('deadline-exceeded', 'Your verification has expired. Start registration again.');
  }

  const rollRef = db.doc(`rollNumbers/${pending.rollNumber}`);
  let uid: string;
  try {
    const user = await getAuth().createUser({ email, password, displayName: pending.name, emailVerified: true });
    uid = user.uid;
  } catch (e) {
    if ((e as { code?: string }).code === 'auth/email-already-exists') {
      throw new HttpsError('already-exists', 'This email is already registered. Sign in instead.');
    }
    throw e;
  }

  try {
    await db.runTransaction(async (tx) => {
      if ((await tx.get(rollRef)).exists) throw new HttpsError('already-exists', 'This roll number is already registered.');
      tx.create(rollRef, { uid, createdAt: FieldValue.serverTimestamp() });
      tx.create(db.doc(`users/${uid}`), {
        uid,
        email,
        displayName: pending.name,
        role: 'alumnus',
        rollNumber: pending.rollNumber,
        createdAt: FieldValue.serverTimestamp(),
      });
      tx.delete(ref);
    });
  } catch (e) {
    await getAuth().deleteUser(uid).catch(() => undefined);
    throw e;
  }
  logger.info('Alumnus registered', { uid });
  return { ok: true };
});
