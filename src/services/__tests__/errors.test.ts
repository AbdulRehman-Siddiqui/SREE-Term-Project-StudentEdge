import { friendlyError, UserFacingError } from '../errors';

describe('friendlyError', () => {
  it('passes through our Cloud Function messages without the HTTP status', () => {
    expect(friendlyError({ code: 'functions/invalid-argument', message: 'Incorrect code. 4 attempts left. [400]' })).toBe(
      'Incorrect code. 4 attempts left.',
    );
  });
  it('hides internal errors', () => {
    expect(friendlyError({ code: 'functions/internal', message: 'internal' }, 'fallback')).toBe('fallback');
  });
  it('explains network failures', () => {
    expect(friendlyError({ code: 'auth/network-request-failed' })).toMatch(/Cannot reach the server/);
  });
  it('shows user-facing errors as-is', () => {
    expect(friendlyError(new UserFacingError('Microsoft is down'))).toBe('Microsoft is down');
  });
});
