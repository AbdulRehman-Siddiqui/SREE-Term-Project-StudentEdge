/**
 * Email OTP rules for alumni registration. Pure and shared with Cloud Functions.
 *   - 6 digits
 *   - valid for 10 minutes
 *   - at most 5 attempts, after which the code is locked and a new one is needed
 */
export const OTP_LENGTH = 6;
export const OTP_TTL_MS = 10 * 60 * 1000;
export const OTP_MAX_ATTEMPTS = 5;
export const OTP_RESEND_COOLDOWN_MS = 60 * 1000;

export interface OtpRecord {
  codeHash: string;
  createdAt: number;
  expiresAt: number;
  attempts: number;
  verified: boolean;
}

export type OtpFailure = 'malformed' | 'expired' | 'locked' | 'wrong' | 'used';
export type OtpCheck =
  | { ok: true; record: OtpRecord }
  | { ok: false; reason: OtpFailure; attemptsLeft: number; record: OtpRecord };

/** @param randomInt returns an integer in [0, max). The server passes crypto.randomInt. */
export function generateOtp(randomInt: (max: number) => number): string {
  const n = randomInt(10 ** OTP_LENGTH);
  return String(n).padStart(OTP_LENGTH, '0');
}

export function isWellFormedOtp(code: string): boolean {
  return new RegExp(`^\\d{${OTP_LENGTH}}$`).test(code);
}

export function createOtpRecord(codeHash: string, now: number): OtpRecord {
  return { codeHash, createdAt: now, expiresAt: now + OTP_TTL_MS, attempts: 0, verified: false };
}

export function attemptsLeft(record: OtpRecord): number {
  return Math.max(0, OTP_MAX_ATTEMPTS - record.attempts);
}

/**
 * Checks a code against the stored record and returns the updated record to save.
 * A malformed code (not 6 digits) is rejected without using up an attempt.
 */
export function checkOtp(record: OtpRecord, input: string, now: number, hash: (code: string) => string): OtpCheck {
  const fail = (reason: OtpFailure, r: OtpRecord = record): OtpCheck => ({ ok: false, reason, attemptsLeft: attemptsLeft(r), record: r });
  if (record.verified) return fail('used');
  if (record.attempts >= OTP_MAX_ATTEMPTS) return fail('locked');
  if (now > record.expiresAt) return fail('expired');
  const code = input.trim();
  if (!isWellFormedOtp(code)) return fail('malformed');

  if (hash(code) !== record.codeHash) {
    const next = { ...record, attempts: record.attempts + 1 };
    return fail(next.attempts >= OTP_MAX_ATTEMPTS ? 'locked' : 'wrong', next);
  }
  return { ok: true, record: { ...record, attempts: record.attempts + 1, verified: true } };
}

/** A new code can be requested once the cooldown since the last one has passed. */
export function canResend(record: Pick<OtpRecord, 'createdAt'> | null, now: number): boolean {
  return !record || now - record.createdAt >= OTP_RESEND_COOLDOWN_MS;
}

export function otpFailureMessage(reason: OtpFailure, left: number): string {
  switch (reason) {
    case 'malformed':
      return `Enter the ${OTP_LENGTH}-digit code from the email.`;
    case 'expired':
      return 'This code has expired. Request a new one.';
    case 'locked':
      return 'Too many wrong attempts. Request a new code.';
    case 'used':
      return 'This code was already used. Request a new one.';
    case 'wrong':
      return `Incorrect code. ${left} ${left === 1 ? 'attempt' : 'attempts'} left.`;
  }
}
