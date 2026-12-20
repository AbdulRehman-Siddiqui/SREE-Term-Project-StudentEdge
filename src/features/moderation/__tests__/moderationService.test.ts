import {
  canDismiss,
  canModerate,
  canReport,
  countDistinctReporters,
  decideReport,
  dismiss,
  DETAILS_MAX_LENGTH,
  emptyCase,
  ESCALATION_THRESHOLD,
  REPORT_REASONS,
  reportFailureMessage,
  validateReport,
  type ReportCase,
} from '../moderationService';

/** Adds reports from the given reporters, failing the test if any is rejected. */
function withReporters(...ids: string[]): ReportCase {
  let c: ReportCase | null = null;
  for (const id of ids) {
    const d = decideReport(c, 'target', id);
    if (!d.ok) throw new Error(`${id}: ${d.reason}`);
    c = d.case;
  }
  return c!;
}

describe('moderation service: reports', () => {
  it('the same reporter twice: second report is rejected and not counted', () => {
    const once = withReporters('a');
    const again = decideReport(once, 'target', 'a');
    expect(again).toEqual({ ok: false, reason: 'duplicate' });
    expect(reportFailureMessage('duplicate')).toBe('You have already reported this user. The admin is reviewing reports.');
    expect(countDistinctReporters(once)).toBe(1);
  });

  it('exactly 2 distinct reporters: still pending, not escalated', () => {
    const c = withReporters('a', 'b');
    expect(countDistinctReporters(c)).toBe(2);
    expect(c.status).toBe('pending');
  });

  it('exactly 3 distinct reporters: escalated now, at the threshold', () => {
    const two = withReporters('a', 'b');
    const third = decideReport(two, 'target', 'c');
    expect(ESCALATION_THRESHOLD).toBe(3);
    expect(third.ok && third.case.status).toBe('escalated');
    expect(third.ok && third.escalatedNow).toBe(true);
    expect(third.ok && countDistinctReporters(third.case)).toBe(3);
  });

  it('a dismissed report: count resets, old reporters stay blocked, 3 new reporters escalate again', () => {
    const escalated = withReporters('a', 'b', 'c');
    expect(canDismiss({ actorRole: 'admin', case: escalated })).toEqual({ ok: true });
    const dismissed = dismiss(escalated);
    expect(dismissed.status).toBe('dismissed');
    expect(countDistinctReporters(dismissed)).toBe(0);
    expect(decideReport(dismissed, 'target', 'a')).toEqual({ ok: false, reason: 'duplicate' });
    // Dismissing again is not allowed (only escalated cases).
    expect(canDismiss({ actorRole: 'admin', case: dismissed })).toEqual({ ok: false, message: 'Only escalated reports can be dismissed.' });
    let c: ReportCase = dismissed;
    for (const id of ['d', 'e']) {
      const d = decideReport(c, 'target', id);
      if (!d.ok) throw new Error(d.reason);
      c = d.case;
      expect(c.status).toBe('dismissed');
    }
    const back = decideReport(c, 'target', 'f');
    expect(back.ok && back.case.status).toBe('escalated');
    expect(back.ok && back.escalatedNow).toBe(true);
  });

  it('only the admin may dismiss, and only an existing case', () => {
    const escalated = withReporters('a', 'b', 'c');
    expect(canModerate('student')).toEqual({ ok: false, message: 'Only the admin can dismiss reports.' });
    expect(canDismiss({ actorRole: 'faculty', case: escalated }).ok).toBe(false);
    expect(canDismiss({ actorRole: 'admin', case: null })).toEqual({ ok: false, message: 'Report not found.' });
    expect(dismiss(emptyCase('x'))).toEqual(emptyCase('x')); // non-escalated case is unchanged
  });

  it('self reports and missing ids are rejected', () => {
    expect(decideReport(null, 'me', 'me')).toEqual({ ok: false, reason: 'self' });
    expect(decideReport(null, '', 'a')).toEqual({ ok: false, reason: 'invalid' });
  });
});

describe('moderation service: who may report', () => {
  it('blocks self, admins as reporters, and admins as targets (original order)', () => {
    expect(canReport({ viewerId: 'u', viewerRole: 'student', targetId: 'u' })).toEqual({ ok: false, message: 'You cannot report yourself.' });
    expect(canReport({ viewerId: 'adm', viewerRole: 'admin', targetId: 'u' }).ok).toBe(false);
    expect(canReport({ viewerId: 'u', viewerRole: 'student', targetId: 'adm', targetRole: 'admin' })).toEqual({ ok: false, message: 'This user cannot be reported.' });
    expect(canReport({ viewerId: 'u', viewerRole: 'alumnus', targetId: 'v', targetRole: 'student' })).toEqual({ ok: true });
  });
});

describe('moderation service: validating a report', () => {
  const base = { reporterId: 'u', targetId: 'v', details: '' };

  it('needs a known reason', () => {
    expect(validateReport({ ...base, reason: null })).toEqual({ ok: false, errors: { reason: 'Choose a reason.' } });
    expect(validateReport({ ...base, reason: 'Because' }).ok).toBe(false);
    for (const r of REPORT_REASONS.filter((x) => x !== 'Other')) expect(validateReport({ ...base, reason: r }).ok).toBe(true);
  });

  it('"Other" needs details, and details may not hold phone numbers', () => {
    expect(validateReport({ ...base, reason: 'Other' })).toEqual({ ok: false, errors: { details: 'Tell the admin what happened.' } });
    expect(validateReport({ ...base, reason: 'Spam', details: 'call 0300 1234567' })).toEqual({ ok: false, errors: { details: 'Remove phone numbers.' } });
  });

  it('trims details and cuts them to 500 characters', () => {
    const v = validateReport({ ...base, reason: 'Spam', details: `  ${'x'.repeat(600)}  ` });
    expect(v.ok && v.details.length).toBe(DETAILS_MAX_LENGTH);
  });

  it('rejects reporting yourself', () => {
    expect(validateReport({ ...base, targetId: 'u', reason: 'Spam' })).toEqual({ ok: false, errors: { form: 'You cannot report yourself.' } });
  });
});
