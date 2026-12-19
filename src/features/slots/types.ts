import type { RequestStatus } from './rules/requestRules';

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

export type { RequestStatus };

/** slotRequests/{slotId}_{studentId}: a student's request for a counselling slot. */
export interface SlotRequest {
  id: string;
  slotId: string;
  facultyId: string;
  facultyName: string;
  studentId: string;
  studentName: string;
  studentRoll: string | null;
  date: string;
  start: string;
  end: string;
  topic: string;
  status: RequestStatus;
  createdAt: number;
}
