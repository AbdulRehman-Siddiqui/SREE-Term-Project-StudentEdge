import { isValidRollNumber } from './rollNumber';

export type Role = 'student' | 'alumnus' | 'faculty' | 'admin';
export const ROLES: readonly Role[] = ['student', 'alumnus', 'faculty', 'admin'];

export const UCP_DOMAIN = 'ucp.edu.pk';

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function isUcpEmail(email: string | null | undefined): boolean {
  if (!email) return false;
  const e = normalizeEmail(email);
  const at = e.lastIndexOf('@');
  return at > 0 && e.slice(at + 1) === UCP_DOMAIN;
}

/**
 * Decides the role of a UCP Microsoft account on first login.
 * Student mailboxes are named after the roll number (l1f21bscs0123@ucp.edu.pk);
 * every other UCP mailbox is staff, i.e. faculty. Admins are a configured list.
 * Returns null for non-UCP accounts, which must be rejected.
 */
export function detectUcpRole(email: string, adminEmails: readonly string[] = []): Exclude<Role, 'alumnus'> | null {
  if (!isUcpEmail(email)) return null;
  const e = normalizeEmail(email);
  if (adminEmails.map(normalizeEmail).includes(e)) return 'admin';
  const local = e.slice(0, e.lastIndexOf('@'));
  return isValidRollNumber(local) ? 'student' : 'faculty';
}
