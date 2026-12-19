/**
 * Counselling slot rules. Office hours are Monday–Friday, 09:00–17:00 (UCP Lahore campus).
 * Dates are "YYYY-MM-DD" and times "HH:mm" in local campus time.
 */
export const OFFICE_HOURS = { start: '09:00', end: '17:00', days: [1, 2, 3, 4, 5] } as const; // 0 = Sunday
export const MIN_SLOT_MINUTES = 15;
export const MAX_SLOT_MINUTES = 120;

export interface SlotInput {
  date: string;
  start: string;
  end: string;
}
export type SlotErrors = Partial<Record<keyof SlotInput | 'overlap', string>>;

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

export function toMinutes(time: string): number {
  const [h, m] = time.split(':').map(Number);
  return h! * 60 + m!;
}

export function fromMinutes(mins: number): string {
  return `${String(Math.floor(mins / 60)).padStart(2, '0')}:${String(mins % 60).padStart(2, '0')}`;
}

export function parseDate(date: string): Date | null {
  if (!DATE_RE.test(date)) return null;
  const [y, m, d] = date.split('-').map(Number);
  const dt = new Date(y!, m! - 1, d!);
  return dt.getFullYear() === y && dt.getMonth() === m! - 1 && dt.getDate() === d ? dt : null;
}

export function formatDate(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function isOfficeDay(date: string): boolean {
  const d = parseDate(date);
  return !!d && (OFFICE_HOURS.days as readonly number[]).includes(d.getDay());
}

/** The next `count` office days starting today (today is included if it is an office day). */
export function upcomingOfficeDays(now: Date, count: number): string[] {
  const out: string[] = [];
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  while (out.length < count) {
    if ((OFFICE_HOURS.days as readonly number[]).includes(d.getDay())) out.push(formatDate(d));
    d.setDate(d.getDate() + 1);
  }
  return out;
}

export function slotsOverlap(a: SlotInput, b: SlotInput): boolean {
  return a.date === b.date && toMinutes(a.start) < toMinutes(b.end) && toMinutes(b.start) < toMinutes(a.end);
}

/**
 * Validates a new slot: all fields required, on an office day, inside office hours,
 * 15–120 minutes long, not in the past and not overlapping the faculty member's other slots.
 */
export function validateSlot(input: SlotInput, now: Date, existing: SlotInput[] = []): SlotErrors {
  const errors: SlotErrors = {};
  if (!input.date) errors.date = 'Date is required.';
  else if (!parseDate(input.date)) errors.date = 'Enter the date as YYYY-MM-DD.';
  else if (!isOfficeDay(input.date)) errors.date = 'Office hours are Monday to Friday.';
  else if (input.date < formatDate(now)) errors.date = 'Choose today or a later date.';

  if (!input.start) errors.start = 'Start time is required.';
  else if (!TIME_RE.test(input.start)) errors.start = 'Enter the time as HH:mm.';
  if (!input.end) errors.end = 'End time is required.';
  else if (!TIME_RE.test(input.end)) errors.end = 'Enter the time as HH:mm.';
  if (errors.start || errors.end) return errors;

  const s = toMinutes(input.start);
  const e = toMinutes(input.end);
  const open = toMinutes(OFFICE_HOURS.start);
  const close = toMinutes(OFFICE_HOURS.end);
  if (s < open || s >= close) errors.start = `Start must be within office hours (${OFFICE_HOURS.start}–${OFFICE_HOURS.end}).`;
  if (e <= s) errors.end = 'End time must be after the start time.';
  else if (e > close) errors.end = `End must be within office hours (by ${OFFICE_HOURS.end}).`;
  else if (e - s < MIN_SLOT_MINUTES || e - s > MAX_SLOT_MINUTES) errors.end = `A slot must be ${MIN_SLOT_MINUTES}–${MAX_SLOT_MINUTES} minutes long.`;

  if (!errors.date && !errors.start && input.date === formatDate(now) && s <= now.getHours() * 60 + now.getMinutes()) {
    errors.start = 'This time has already passed.';
  }
  if (Object.keys(errors).length === 0 && existing.some((x) => slotsOverlap(input, x))) {
    errors.overlap = 'This overlaps one of your other slots.';
  }
  return errors;
}
