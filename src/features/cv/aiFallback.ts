/**
 * What the app does when AI suggestions fail for any reason (service unreachable, timeout,
 * 502/503/504, quota, bad answer). The student always gets the same calm message and can carry
 * on with their unchanged CV; the technical reason goes to the console only.
 */
export const AI_UNAVAILABLE_MESSAGE = 'AI suggestions are unavailable right now. Your CV is unchanged.';

/** "Continue with my CV" opens the normal preview, where editing and PDF export still work. */
export const AI_FALLBACK_ROUTE = '/cv/preview' as const;

/** How long the app waits for the AI service before giving up. */
export const AI_TIMEOUT_MS = 60_000;

export type AiFailureReason = 'unreachable' | 'timeout' | 'bad-gateway' | 'busy' | 'rejected' | 'not-signed-in';

export class AiUnavailableError extends Error {
  constructor(
    public reason: AiFailureReason,
    public detail: string,
  ) {
    super(AI_UNAVAILABLE_MESSAGE);
    this.name = 'AiUnavailableError';
  }
}

/** Maps an HTTP status from the AI service to a failure reason (for the console log). */
export function reasonForStatus(status: number): AiFailureReason {
  if (status === 502 || status === 504) return 'bad-gateway';
  if (status === 503 || status === 429) return 'busy';
  return 'rejected';
}
