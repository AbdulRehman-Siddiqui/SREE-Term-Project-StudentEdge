import { canTransition, requestBlocker } from '../rules/requestRules';

const NOW = new Date(2026, 11, 21, 10, 0); // Mon 10:00
const open = { status: 'open' as const, date: '2026-12-22', start: '11:00' };

describe('counselling requests', () => {
  it('only open, future slots can be requested', () => {
    expect(requestBlocker(open, 's1', [], NOW)).toBeNull();
    expect(requestBlocker({ ...open, status: 'booked' }, 's1', [], NOW)).toMatch(/no longer open/);
    expect(requestBlocker({ ...open, date: '2026-12-21', start: '09:30' }, 's1', [], NOW)).toMatch(/already started/);
    expect(requestBlocker({ ...open, date: '2026-12-21', start: '10:30' }, 's1', [], NOW)).toBeNull();
  });

  it('blocks a second request for the same slot, but allows after withdrawing', () => {
    expect(requestBlocker(open, 's1', [{ slotId: 's1', status: 'pending' }], NOW)).toMatch(/already requested/);
    expect(requestBlocker(open, 's1', [{ slotId: 's1', status: 'rejected' }], NOW)).toMatch(/declined/);
    expect(requestBlocker(open, 's1', [{ slotId: 's1', status: 'withdrawn' }], NOW)).toBeNull();
    expect(requestBlocker(open, 's1', [{ slotId: 'other', status: 'pending' }], NOW)).toBeNull();
  });

  it('faculty approve or reject pending requests only', () => {
    expect(canTransition('pending', 'approved', 'faculty')).toBe(true);
    expect(canTransition('pending', 'rejected', 'faculty')).toBe(true);
    expect(canTransition('approved', 'rejected', 'faculty')).toBe(false);
    expect(canTransition('pending', 'withdrawn', 'faculty')).toBe(false);
  });

  it('students can only withdraw a pending request', () => {
    expect(canTransition('pending', 'withdrawn', 'student')).toBe(true);
    expect(canTransition('approved', 'withdrawn', 'student')).toBe(false);
    expect(canTransition('pending', 'approved', 'student')).toBe(false);
  });
});
