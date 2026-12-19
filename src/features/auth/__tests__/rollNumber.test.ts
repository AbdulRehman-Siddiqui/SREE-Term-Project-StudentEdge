import { isValidRollNumber, normalizeRollNumber, validateRollNumber } from '../rules/rollNumber';

describe('roll number validation', () => {
  it.each(['L1F21BSCS0123', 'L1S19BBA0001', 'L2F22BSSE9999', 'L1F20MPHIL0042'])('accepts %s', (roll) => {
    expect(isValidRollNumber(roll)).toBe(true);
    expect(validateRollNumber(roll)).toBeNull();
  });

  it('is case-insensitive and ignores spaces and dashes', () => {
    expect(normalizeRollNumber(' l1f21-bscs 0123 ')).toBe('L1F21BSCS0123');
    expect(isValidRollNumber('l1f21bscs0123')).toBe(true);
    expect(isValidRollNumber('L1F21 BSCS-0123')).toBe(true);
  });

  it.each([
    ['wrong campus letter', 'K1F21BSCS0123'],
    ['campus digit 0', 'L0F21BSCS0123'],
    ['intake not F/S', 'L1X21BSCS0123'],
    ['one-digit year', 'L1F2BSCS0123'],
    ['programme too short', 'L1F21B0123'],
    ['programme too long', 'L1F21ABCDEFG0123'],
    ['serial too short', 'L1F21BSCS123'],
    ['serial too long', 'L1F21BSCS01234'],
    ['letters in serial', 'L1F21BSCS01A3'],
    ['email instead of roll number', 'l1f21bscs0123@ucp.edu.pk'],
  ])('rejects %s (%s)', (_label, roll) => {
    expect(isValidRollNumber(roll)).toBe(false);
    expect(validateRollNumber(roll)).toMatch(/valid UCP roll number/);
  });

  it('asks for a value when empty', () => {
    expect(validateRollNumber('')).toBe('Roll number is required.');
    expect(validateRollNumber('   ')).toBe('Roll number is required.');
  });
});
