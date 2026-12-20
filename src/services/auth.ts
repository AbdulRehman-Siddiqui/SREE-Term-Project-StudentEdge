import {
  OAuthProvider,
  onAuthStateChanged,
  signInWithCredential,
  signOut as firebaseSignOut,
  type User,
} from 'firebase/auth';
import { httpsCallable } from 'firebase/functions';
import { isUcpEmail } from '../features/auth/rules/role';
import type { UserProfile } from '../features/auth/types';
import { DEV_SIGN_IN_AVAILABLE } from './config';
import { UserFacingError } from './errors';
import { auth, functions } from './firebase';
import { emailFromIdToken, promptMicrosoftSignIn } from './microsoft';

export type { User };

export const NOT_UCP_ACCOUNT = 'Only @ucp.edu.pk Microsoft accounts can sign in. Please use your UCP account.';

export function subscribeToAuth(callback: (user: User | null) => void) {
  return onAuthStateChanged(auth, callback);
}

/**
 * Creates the profile on first login (role detected on the server) or returns the existing one.
 * The server also rejects and deletes non-UCP Microsoft accounts.
 */
export async function loadOrCreateProfile(): Promise<UserProfile> {
  const call = httpsCallable<void, UserProfile>(functions, 'completeSignIn', { timeout: 20000 });
  const res = await call();
  return res.data;
}

/** Production path: real Microsoft sign-in. Returns false if the user cancelled. */
export async function signInWithMicrosoft(): Promise<boolean> {
  const tokens = await promptMicrosoftSignIn();
  if (!tokens) return false;
  // Fast client-side check; the server enforces it again.
  if (!isUcpEmail(emailFromIdToken(tokens.idToken))) throw new UserFacingError(NOT_UCP_ACCOUNT);
  const credential = new OAuthProvider('microsoft.com').credential({
    idToken: tokens.idToken,
    accessToken: tokens.accessToken,
  });
  await signInWithCredential(auth, credential);
  return true;
}

export interface DevAccount {
  email: string;
  name: string;
  label: string;
}

/** Test accounts offered on the sign-in screen in dev mode. */
export const DEV_ACCOUNTS: DevAccount[] = [
  { email: 'l1f21bscs0001@ucp.edu.pk', name: 'Ayesha Khan', label: 'Student' },
  { email: 'l1f21bscs0002@ucp.edu.pk', name: 'Bilal Ahmed', label: 'Student 2' },
  { email: 'l1f21bscs0003@ucp.edu.pk', name: 'Hina Raza', label: 'Student 3' },
  { email: 'sara.ahmed@ucp.edu.pk', name: 'Dr. Sara Ahmed', label: 'Faculty' },
  { email: 'admin@ucp.edu.pk', name: 'UCP Admin', label: 'Admin' },
  { email: 'someone@gmail.com', name: 'Not UCP', label: 'Non-UCP (rejected)' },
];

/**
 * Dev mode only: signs in through the Auth emulator as a "microsoft.com" user without
 * contacting Microsoft. The emulator accepts an unsigned JSON id token.
 */
export async function devSignInWithMicrosoft(email: string, name: string): Promise<void> {
  if (!DEV_SIGN_IN_AVAILABLE) throw new UserFacingError('Test sign-in only works in dev mode with the Auth emulator.');
  if (!isUcpEmail(email)) throw new UserFacingError(NOT_UCP_ACCOUNT);
  const idToken = JSON.stringify({ sub: `dev-${email}`, email, email_verified: true, name });
  await signInWithCredential(auth, new OAuthProvider('microsoft.com').credential({ idToken }));
}

export async function signOut() {
  await firebaseSignOut(auth);
}
