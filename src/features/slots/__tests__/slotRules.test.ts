import { slotsOverlap, upcomingOfficeDays, validateSlot } from '../rules/slotRules';

// Monday 2026-12-21, 08:00 local time
const NOW = new Date(2026, 11, 21, 8, 0);
const ok = { date: '2026-12-22', start: '10:00', end: '10:30' }; // Tuesday

describe('counselling slot rules', () => {
  it('accepts a slot inside office hours', () => expect(validateSlot(ok, NOW)).toEqual({}));

  it('requires date, start and end', () => {
    expect(validateSlot({ date: '', start: '', end: '' }, NOW)).toEqual({
      date: 'Date is required.',
      start: 'Start time is required.',
      end: 'End time is required.',
    });
  });

  it('rejects weekends, invalid and past dates', () => {
    expect(validateSlot({ ...ok, date: '2026-12-26' }, NOW).date).toMatch(/Monday to Friday/); // Saturday
    expect(validateSlot({ ...ok, date: '2026-02-30' }, NOW).date).toMatch(/YYYY-MM-DD/);
    expect(validateSlot({ ...ok, date: '2026-12-18' }, NOW).date).toMatch(/later date/);
  });

  it('keeps the slot inside 09:00–17:00', () => {
    expect(validateSlot({ ...ok, start: '08:30', end: '09:00' }, NOW).start).toMatch(/office hours/);
    expect(validateSlot({ ...ok, start: '16:45', end: '17:15' }, NOW).end).toMatch(/by 17:00/);
    expect(validateSlot({ ...ok, start: '16:30', end: '17:00' }, NOW)).toEqual({});
  });

  it('needs end after start and a 15–120 minute length', () => {
    expect(validateSlot({ ...ok, start: '11:00', end: '10:00' }, NOW).end).toMatch(/after the start/);
    expect(validateSlot({ ...ok, start: '10:00', end: '10:10' }, NOW).end).toMatch(/15–120/);
    expect(validateSlot({ ...ok, start: '09:00', end: '11:30' }, NOW).end).toMatch(/15–120/);
  });

  it('rejects a time that has passed today', () => {
    const noon = new Date(2026, 11, 21, 12, 0);
    expect(validateSlot({ date: '2026-12-21', start: '11:00', end: '11:30' }, noon).start).toMatch(/already passed/);
  });

  it('detects overlaps with existing slots', () => {
    expect(slotsOverlap(ok, { date: ok.date, start: '10:15', end: '10:45' })).toBe(true);
    expect(slotsOverlap(ok, { date: ok.date, start: '10:30', end: '11:00' })).toBe(false);
    expect(validateSlot(ok, NOW, [{ date: ok.date, start: '09:45', end: '10:15' }]).overlap).toMatch(/overlaps/);
  });

  it('lists upcoming office days', () => {
    expect(upcomingOfficeDays(new Date(2026, 11, 25), 3)).toEqual(['2026-12-25', '2026-12-28', '2026-12-29']);
  });
});
