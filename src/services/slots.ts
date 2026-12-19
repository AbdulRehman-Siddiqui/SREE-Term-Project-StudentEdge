import {
  addDoc,
  collection,
  doc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type QueryDocumentSnapshot,
} from 'firebase/firestore';
import { formatDate } from '../features/slots/rules/slotRules';
import type { Slot, SlotRequest } from '../features/slots/types';
import { UserFacingError } from './errors';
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

const requests = collection(db, 'slotRequests');

async function pendingRequestsFor(slotId: string, facultyId: string) {
  const q = query(requests, where('facultyId', '==', facultyId), where('slotId', '==', slotId), where('status', '==', 'pending'));
  return (await getDocs(q)).docs;
}

/**
 * Deletes a slot that is not booked (enforced by Firestore rules). Pending requests for it are
 * rejected in the same batch so students are not left waiting.
 */
export async function deleteSlot(slot: Slot) {
  const batch = writeBatch(db);
  for (const r of await pendingRequestsFor(slot.id, slot.facultyId)) {
    batch.update(r.ref, { status: 'rejected', decidedAt: serverTimestamp() });
  }
  batch.delete(doc(db, 'slots', slot.id));
  await batch.commit();
}

function toRequest(d: QueryDocumentSnapshot): SlotRequest {
  const x = d.data({ serverTimestamps: 'estimate' });
  return {
    id: d.id,
    slotId: x.slotId,
    facultyId: x.facultyId,
    facultyName: x.facultyName,
    studentId: x.studentId,
    studentName: x.studentName,
    studentRoll: x.studentRoll ?? null,
    date: x.date,
    start: x.start,
    end: x.end,
    topic: x.topic ?? '',
    status: x.status,
    createdAt: x.createdAt?.toMillis?.() ?? Date.now(),
  };
}

export function subscribeToMyRequests(studentId: string, onData: (r: SlotRequest[]) => void, onError: (e: Error) => void) {
  const q = query(requests, where('studentId', '==', studentId));
  return onSnapshot(q, (s) => onData(s.docs.map(toRequest).sort((a, b) => b.createdAt - a.createdAt)), onError);
}

export function subscribeToFacultyRequests(facultyId: string, onData: (r: SlotRequest[]) => void, onError: (e: Error) => void) {
  const q = query(requests, where('facultyId', '==', facultyId));
  return onSnapshot(q, (s) => onData(s.docs.map(toRequest).sort((a, b) => (a.date + a.start).localeCompare(b.date + b.start))), onError);
}

/** One request per student per slot (document id), re-usable after a withdrawal. */
export async function requestSlot(
  student: { uid: string; displayName: string; rollNumber: string | null },
  slot: Slot,
  topic: string,
) {
  await setDoc(doc(requests, `${slot.id}_${student.uid}`), {
    slotId: slot.id,
    facultyId: slot.facultyId,
    facultyName: slot.facultyName,
    studentId: student.uid,
    studentName: student.displayName,
    studentRoll: student.rollNumber,
    date: slot.date,
    start: slot.start,
    end: slot.end,
    topic: topic.trim(),
    status: 'pending',
    createdAt: serverTimestamp(),
  });
}

export async function withdrawRequest(requestId: string) {
  await updateDoc(doc(requests, requestId), { status: 'withdrawn', decidedAt: serverTimestamp() });
}

export async function rejectRequest(requestId: string) {
  await updateDoc(doc(requests, requestId), { status: 'rejected', decidedAt: serverTimestamp() });
}

/** Approves one request: the slot becomes booked and the other pending requests for it are rejected. */
export async function approveRequest(request: SlotRequest) {
  const others = (await pendingRequestsFor(request.slotId, request.facultyId)).filter((d) => d.id !== request.id);
  await runTransaction(db, async (tx) => {
    const slotRef = doc(db, 'slots', request.slotId);
    const reqRef = doc(requests, request.id);
    const [slotSnap, reqSnap] = [await tx.get(slotRef), await tx.get(reqRef)];
    if (!slotSnap.exists() || slotSnap.data().status !== 'open') throw new UserFacingError('This slot is no longer open.');
    if (!reqSnap.exists() || reqSnap.data().status !== 'pending') throw new UserFacingError('This request is no longer pending.');
    tx.update(slotRef, { status: 'booked' });
    tx.update(reqRef, { status: 'approved', decidedAt: serverTimestamp() });
    for (const o of others) tx.update(o.ref, { status: 'rejected', decidedAt: serverTimestamp() });
  });
}
