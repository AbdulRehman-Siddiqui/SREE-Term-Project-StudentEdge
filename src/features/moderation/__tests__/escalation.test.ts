// Original STUD-8 escalation tests, unchanged except this import: the rules now live in the moderation service.
import { countDistinctReporters as activeReporterCount, decideReport as addReport, dismiss as dismissCase, ESCALATION_THRESHOLD, type ReportCase } from '../moderationService';

function report(c: ReportCase | null, reporter: string) {
  const r = addReport(c, 'target', reporter);
  if (!r.ok) throw new Error(r.reason);
  return r;
}

describe('3-distinct-reporter escalation', () => {
  it('uses a threshold of 3', () => expect(ESCALATION_THRESHOLD).toBe(3));

  it('stays pending with 1 and 2 reporters, escalates on the 3rd distinct reporter', () => {
    const r1 = report(null, 'a');
    expect(r1.case.status).toBe('pending');
    expect(r1.escalatedNow).toBe(false);
    const r2 = report(r1.case, 'b');
    expect(r2.case.status).toBe('pending');
    const r3 = report(r2.case, 'c');
    expect(r3.case.status).toBe('escalated');
    expect(r3.escalatedNow).toBe(true);
    expect(activeReporterCount(r3.case)).toBe(3);
  });

  it('lets each reporter report the same user only once', () => {
    const c = report(report(null, 'a').case, 'b').case;
    expect(addReport(c, 'target', 'a')).toEqual({ ok: false, reason: 'duplicate' });
    expect(addReport(c, 'target', 'b')).toEqual({ ok: false, reason: 'duplicate' });
    // repeated reports from the same people never reach 3
    expect(c.status).toBe('pending');
  });

  it('does not count self-reports', () => {
    expect(addReport(null, 'target', 'target')).toEqual({ ok: false, reason: 'self' });
  });

  it('rejects missing ids', () => {
    expect(addReport(null, '', 'a')).toEqual({ ok: false, reason: 'invalid' });
  });

  it('a 4th reporter keeps it escalated without re-notifying', () => {
    let c = report(null, 'a').case;
    c = report(c, 'b').case;
    c = report(c, 'c').case;
    const r4 = report(c, 'd');
    expect(r4.case.status).toBe('escalated');
    expect(r4.escalatedNow).toBe(false);
  });

  it('after the admin dismisses, it needs 3 new distinct reporters to escalate again', () => {
    let c = report(report(report(null, 'a').case, 'b').case, 'c').case;
    c = dismissCase(c);
    expect(c.status).toBe('dismissed');
    expect(activeReporterCount(c)).toBe(0);
    expect(addReport(c, 'target', 'a')).toEqual({ ok: false, reason: 'duplicate' });
    c = report(c, 'd').case;
    c = report(c, 'e').case;
    expect(c.status).toBe('dismissed');
    const r = report(c, 'f');
    expect(r.case.status).toBe('escalated');
    expect(r.escalatedNow).toBe(true);
  });

  it('only escalated cases can be dismissed', () => {
    const pending = report(null, 'a').case;
    expect(dismissCase(pending)).toBe(pending);
  });

  it('does not mutate the input case', () => {
    const c = report(null, 'a').case;
    const snapshot = JSON.stringify(c);
    report(c, 'b');
    expect(JSON.stringify(c)).toBe(snapshot);
  });
});
