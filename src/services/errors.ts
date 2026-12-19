/** Turns Firebase / network errors into short messages a user can act on. */
export function friendlyError(error: unknown, fallback = 'Something went wrong. Please try again.'): string {
  const code = (error as { code?: string } | null)?.code ?? '';
  // The Functions SDK may append the HTTP status, e.g. 'Incorrect code. [400]'.
  const message = ((error as { message?: string } | null)?.message ?? '').replace(/\s*\[\d{3}\]$/, '');
  if (code.includes('unavailable') || code.includes('network-request-failed') || /network|fetch failed/i.test(message)) {
    return 'Cannot reach the server. Check your connection and try again.';
  }
  if (code.includes('permission-denied')) return 'You do not have permission to do that.';
  if (code.includes('wrong-password') || code.includes('invalid-credential')) return 'Email or password is incorrect.';
  if (code.includes('user-not-found')) return 'No account found for that email.';
  if (code.includes('too-many-requests')) return 'Too many attempts. Please wait a moment and try again.';
  // Errors thrown by our own Cloud Functions carry a readable message.
  if (code.startsWith('functions/') && message && !/internal/i.test(message)) return message;
  if (error instanceof Error && (error as { userFacing?: boolean }).userFacing) return error.message;
  return fallback;
}

/** An error whose message is safe to show the user as-is. */
export class UserFacingError extends Error {
  userFacing = true;
}
