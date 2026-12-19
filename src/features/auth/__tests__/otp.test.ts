import {
  canResend,
  checkOtp,
  createOtpRecord,
  generateOtp,
  isWellFormedOtp,
  OTP_MAX_ATTEMPTS,
  OTP_RESEND_COOLDOWN_MS,
  OTP_TTL_MS,
  otpFailureMessage,
  type OtpRecord,
} from '../rules/otp';

const hash = (c: string) => `h:${c}`;
const T0 = 1_700_000_000_000;
const MIN = 60 * 1000;

function fresh(code = '123456'): OtpRecord {
  return createOtpRecord(hash(code), T0);
}

describe('OTP rules', () => {
  describe('6 digits', () => {
    it('generates 6-digit codes, zero padded', () => {
      expect(generateOtp(() => 42)).toBe('000042');
      expect(generateOtp(() => 999999)).toBe('999999');
      for (let i = 0; i < 50; i++) expect(generateOtp((max) => Math.floor(Math.random() * max))).toMatch(/^\d{6}$/);
    });

    it('asks the random source for a number below 1,000,000', () => {
      const randomInt = jest.fn(() => 7);
      generateOtp(randomInt);
      expect(randomInt).toHaveBeenCalledWith(1_000_000);
    });

    it.each(['12345', '1234567', '12a456', '', ' 12345'])('rejects malformed code %p without using an attempt', (code) => {
      expect(isWellFormedOtp(code)).toBe(false);
      const r = checkOtp(fresh(), code, T0, hash);
      expect(r).toMatchObject({ ok: false, reason: 'malformed', attemptsLeft: OTP_MAX_ATTEMPTS });
      expect(r.record.attempts).toBe(0);
    });

    it('accepts the right code', () => {
      const r = checkOtp(fresh(), '123456', T0 + MIN, hash);
      expect(r.ok).toBe(true);
      expect(r.record.verified).toBe(true);
    });
  });

  describe('10 minutes', () => {
    it('expires 10 minutes after it is created', () => {
      expect(OTP_TTL_MS).toBe(10 * MIN);
      expect(fresh().expiresAt).toBe(T0 + 10 * MIN);
    });

    it('is still valid at exactly 10 minutes', () => {
      expect(checkOtp(fresh(), '123456', T0 + 10 * MIN, hash).ok).toBe(true);
    });

    it('is rejected after 10 minutes, even with the right code', () => {
      const r = checkOtp(fresh(), '123456', T0 + 10 * MIN + 1, hash);
      expect(r).toMatchObject({ ok: false, reason: 'expired' });
    });
  });

  describe('5 attempts', () => {
    it('counts wrong attempts and reports how many are left', () => {
      let rec = fresh();
      for (let i = 1; i <= 4; i++) {
        const r = checkOtp(rec, '000000', T0, hash);
        expect(r).toMatchObject({ ok: false, reason: 'wrong', attemptsLeft: OTP_MAX_ATTEMPTS - i });
        rec = r.record;
      }
      expect(rec.attempts).toBe(4);
    });

    it('locks on the 5th wrong attempt', () => {
      let rec = fresh();
      for (let i = 0; i < 4; i++) rec = checkOtp(rec, '000000', T0, hash).record;
      const fifth = checkOtp(rec, '000000', T0, hash);
      expect(fifth).toMatchObject({ ok: false, reason: 'locked', attemptsLeft: 0 });
    });

    it('still accepts the right code on the 5th attempt', () => {
      let rec = fresh();
      for (let i = 0; i < 4; i++) rec = checkOtp(rec, '000000', T0, hash).record;
      expect(checkOtp(rec, '123456', T0, hash).ok).toBe(true);
    });

    it('rejects even the right code once locked', () => {
      let rec = fresh();
      for (let i = 0; i < 5; i++) rec = checkOtp(rec, '000000', T0, hash).record;
      const r = checkOtp(rec, '123456', T0, hash);
      expect(r).toMatchObject({ ok: false, reason: 'locked' });
      expect(r.record.attempts).toBe(5);
    });
  });

  it('cannot be used twice', () => {
    const used = checkOtp(fresh(), '123456', T0, hash).record;
    expect(checkOtp(used, '123456', T0, hash)).toMatchObject({ ok: false, reason: 'used' });
  });

  it('allows a resend only after the cooldown', () => {
    expect(canResend(null, T0)).toBe(true);
    expect(canResend(fresh(), T0 + OTP_RESEND_COOLDOWN_MS - 1)).toBe(false);
    expect(canResend(fresh(), T0 + OTP_RESEND_COOLDOWN_MS)).toBe(true);
  });

  it('has readable failure messages', () => {
    expect(otpFailureMessage('wrong', 1)).toBe('Incorrect code. 1 attempt left.');
    expect(otpFailureMessage('wrong', 3)).toBe('Incorrect code. 3 attempts left.');
    expect(otpFailureMessage('expired', 0)).toMatch(/expired/);
  });
});
