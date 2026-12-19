import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  where,
  type QueryDocumentSnapshot,
} from 'firebase/firestore';
import { formatDate } from '../features/slots/rules/slotRules';
import type { Slot } from '../features/slots/types';
import { db } from './firebase';

const slots = collection(db, 'slots');

function toSlot(d: QueryDocumentSnapshot): Slot {
  const x = d.data();
  return { id: d.id, facultyId: x.facultyId, facultyName: x.facultyName, date: x.date, start: x.start, end: x.end, status: x.status };
}

const byDateTime = (a: Slot, b: Slot) => (a.date + a.start).localeCompare(b.date + b.start);

/** A faculty member's slots from today on, soonest first. */
export function subscribeToFacultySlots(facultyId: string, onData: (s: Slot[]) => void, onError: (e: Error) => void) {
  const q = query(slots, where('facultyId', '==', facultyId), where('date', '>=', formatDate(new Date())));
  return onSnapshot(q, (snap) => onData(snap.docs.map(toSlot).sort(byDateTime)), onError);
}

/** Open slots of all faculty from today on, for students. */
export function subscribeToOpenSlots(onData: (s: Slot[]) => void, onError: (e: Error) => void) {
  const q = query(slots, where('status', '==', 'open'), where('date', '>=', formatDate(new Date())), orderBy('date'));
  return onSnapshot(q, (snap) => onData(snap.docs.map(toSlot).sort(byDateTime)), onError);
}

export async function createSlot(faculty: { uid: string; displayName: string }, s: { date: string; start: string; end: string }) {
  await addDoc(slots, {
    facultyId: faculty.uid,
    facultyName: faculty.displayName,
    date: s.date,
    start: s.start,
    end: s.end,
    status: 'open',
    createdAt: serverTimestamp(),
  });
}

/** Firestore rules only allow deleting a slot that is not booked. */
export async function deleteSlot(slotId: string) {
  await deleteDoc(doc(db, 'slots', slotId));
}
