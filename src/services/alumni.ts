import { sendPasswordResetEmail, signInWithEmailAndPassword } from 'firebase/auth';
import { httpsCallable } from 'firebase/functions';
import { DEV_MODE } from './config';
import { auth, functions } from './firebase';

export interface AlumniDetails {
  name: string;
  rollNumber: string;
  email: string;
}

/** Sends the 6-digit code. In dev mode the emulator returns the code and we print it to the console. */
export async function requestAlumniOtp(details: AlumniDetails): Promise<{ expiresAt: number }> {
  const call = httpsCallable<AlumniDetails, { expiresAt: number; devCode?: string }>(functions, 'requestAlumniOtp');
  const { data } = await call(details);
  if (DEV_MODE && data.devCode) {
    console.log(`[DEV] Student-Edge OTP for ${details.email}: ${data.devCode}`);
  }
  return { expiresAt: data.expiresAt };
}

export async function verifyAlumniOtp(email: string, code: string): Promise<string> {
  const call = httpsCallable<{ email: string; code: string }, { registrationToken: string }>(functions, 'verifyAlumniOtp');
  const { data } = await call({ email, code });
  return data.registrationToken;
}

/** Creates the account on the server, then signs the new alumnus in. */
export async function completeAlumniRegistration(email: string, registrationToken: string, password: string) {
  const call = httpsCallable(functions, 'completeAlumniRegistration');
  await call({ email, registrationToken, password });
  await signInWithEmailAndPassword(auth, email, password);
}

export async function signInAlumnus(email: string, password: string) {
  await signInWithEmailAndPassword(auth, email.trim(), password);
}

export async function resetAlumnusPassword(email: string) {
  await sendPasswordResetEmail(auth, email.trim());
}

/** Reason sent by verifyAlumniOtp when a code is rejected. */
export function otpErrorDetails(error: unknown): { reason?: string; attemptsLeft?: number } {
  return ((error as { details?: unknown })?.details as { reason?: string; attemptsLeft?: number }) ?? {};
}
