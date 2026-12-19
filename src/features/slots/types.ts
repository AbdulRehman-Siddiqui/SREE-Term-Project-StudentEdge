export type SlotStatus = 'open' | 'booked';

/** slots/{id}: a faculty office-hour slot offered for counselling. */
export interface Slot {
  id: string;
  facultyId: string;
  facultyName: string;
  date: string; // YYYY-MM-DD
  start: string; // HH:mm
  end: string; // HH:mm
  status: SlotStatus;
}

export function formatSlotDate(date: string): string {
  const [y, m, d] = date.split('-').map(Number);
  return new Date(y!, m! - 1, d!).toLocaleDateString('en-PK', { weekday: 'short', day: 'numeric', month: 'short' });
}
