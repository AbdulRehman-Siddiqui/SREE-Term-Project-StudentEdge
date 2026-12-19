import type { Role } from './rules/role';

export type { Role };

/** users/{uid}. Phone numbers are never collected or stored. */
export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  role: Role;
  rollNumber: string | null;
  createdAt?: number;
}

export const ROLE_LABELS: Record<Role, string> = {
  student: 'Student',
  alumnus: 'Alumnus',
  faculty: 'Faculty',
  admin: 'Admin',
};
