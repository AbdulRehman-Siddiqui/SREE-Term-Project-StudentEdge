/**
 * UCP roll numbers look like L1F21BSCS0123:
 *   L1   campus code (L + digit)
 *   F|S  Fall or Spring intake
 *   21   two-digit intake year
 *   BSCS programme code (2–6 letters)
 *   0123 four-digit serial
 * Pure module: shared by the app and Cloud Functions, so it must not import React Native or Firebase.
 */
export const ROLL_NUMBER_PATTERN = /^L[1-9][FS]\d{2}[A-Z]{2,6}\d{4}$/;
export const ROLL_NUMBER_EXAMPLE = 'L1F21BSCS0123';

/** Upper-cases and removes spaces and dashes so "l1f21-bscs 0123" is accepted. */
export function normalizeRollNumber(input: string): string {
  return input.trim().toUpperCase().replace(/[\s-]/g, '');
}

export function isValidRollNumber(input: string): boolean {
  return ROLL_NUMBER_PATTERN.test(normalizeRollNumber(input));
}

/** Returns an error message for the form, or null when the roll number is valid. */
export function validateRollNumber(input: string): string | null {
  if (!input || !input.trim()) return 'Roll number is required.';
  if (!isValidRollNumber(input)) return `Enter a valid UCP roll number, for example ${ROLL_NUMBER_EXAMPLE}.`;
  return null;
}
