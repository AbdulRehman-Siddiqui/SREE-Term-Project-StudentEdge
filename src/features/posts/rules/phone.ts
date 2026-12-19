/**
 * Student-Edge never shows phone numbers. These helpers find and mask them in user text
 * (Pakistani mobiles like 0300-1234567, +92 300 1234567, 0092..., landlines like 042-35880007).
 * A run of digits with optional spaces, dots, dashes or brackets counts as a phone number
 * when it holds 10 or more digits, so years ("2019-2023") and amounts ("150,000") are left alone.
 */
const CANDIDATE = /(?:\+|\b00|\()?\d[\d\s().-]{6,}\d/g;
const MIN_DIGITS = 10;

export const PHONE_MASK = '[phone hidden]';

function isPhone(match: string): boolean {
  return match.replace(/\D/g, '').length >= MIN_DIGITS;
}

export function containsPhoneNumber(text: string): boolean {
  return (text.match(CANDIDATE) ?? []).some(isPhone);
}

export function redactPhoneNumbers(text: string): string {
  return text.replace(CANDIDATE, (m) => (isPhone(m) ? PHONE_MASK : m));
}
