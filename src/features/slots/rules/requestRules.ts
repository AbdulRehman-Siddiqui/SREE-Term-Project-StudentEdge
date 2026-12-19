import { formatDate, toMinutes } from './slotRules';

export type RequestStatus = 'pending' | 'approved' | 'rejected' | 'withdrawn';
export type Actor = 'student' | 'faculty';

export interface SlotLike {
  status: 'open' | 'booked';
  date: string;
  start: string;
}

export interface RequestLike {
  slotId: string;
  status: RequestStatus;
}

export const REQUEST_STATUS_LABELS: Record<RequestStatus, string> = {
  pending: 'Pending',
  approved: 'Approved',
  rejected: 'Rejected',
  withdrawn: 'Withdrawn',
};

/** Returns why a student cannot request this slot, or null if they can. Only open, future slots. */
export function requestBlocker(slot: SlotLike, slotId: string, myRequests: RequestLike[], now: Date): string | null {
  if (slot.status !== 'open') return 'This slot is no longer open.';
  const today = formatDate(now);
  if (slot.date < today || (slot.date === today && toMinutes(slot.start) <= now.getHours() * 60 + now.getMinutes())) {
    return 'This slot has already started.';
  }
  const mine = myRequests.find((r) => r.slotId === slotId);
  if (mine?.status === 'pending') return 'You already requested this slot.';
  if (mine?.status === 'approved') return 'You are booked for this slot.';
  if (mine?.status === 'rejected') return 'The teacher declined your request for this slot.';
  return null;
}

const ALLOWED: Record<Actor, Partial<Record<RequestStatus, RequestStatus[]>>> = {
  faculty: { pending: ['approved', 'rejected'] },
  student: { pending: ['withdrawn'] },
};

/** Faculty approve or reject pending requests; students can only withdraw a pending request. */
export function canTransition(from: RequestStatus, to: RequestStatus, actor: Actor): boolean {
  return ALLOWED[actor][from]?.includes(to) ?? false;
}
