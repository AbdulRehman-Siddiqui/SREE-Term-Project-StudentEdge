import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type DocumentData,
  type QueryDocumentSnapshot,
} from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { DEFAULT_PHOTO_TYPE, ITEM_LIST_LIMIT, ITEM_PHOTO_FOLDER, ITEM_RESPONSES_COLLECTION, ITEMS_COLLECTION } from '../features/items/constants';
import { responseId, responseKey, type ResponseType } from '../features/items/rules/claim';
import type { Item, ItemKind, ItemResponse, ItemStatus } from '../features/items/types';
import { db, storage } from './firebase';

const items = collection(db, ITEMS_COLLECTION);

/** Records the server has not timed yet use the device time. */
function createdAtMillis(data: DocumentData): number {
  return data.createdAt?.toMillis?.() ?? Date.now();
}

function toItem(d: QueryDocumentSnapshot): Item {
  const x = d.data({ serverTimestamps: 'estimate' });
  return {
    id: d.id,
    reporterId: x.reporterId,
    reporterName: x.reporterName,
    kind: x.kind,
    description: x.description,
    location: x.location,
    photoUrl: x.photoUrl,
    status: x.status,
    createdAt: createdAtMillis(x),
  };
}

/** Items with the given status, newest first, in real time. */
export function subscribeToItems(status: ItemStatus, onData: (items: Item[]) => void, onError: (e: Error) => void) {
  const q = query(items, where('status', '==', status), orderBy('createdAt', 'desc'), limit(ITEM_LIST_LIMIT));
  return onSnapshot(q, (s) => onData(s.docs.map(toItem)), onError);
}

async function uploadPhoto(uid: string, localUri: string): Promise<{ url: string; path: string }> {
  const blob = await (await fetch(localUri)).blob();
  const path = `${ITEM_PHOTO_FOLDER}/${uid}/${Date.now()}.jpg`;
  const r = ref(storage, path);
  await uploadBytes(r, blob, { contentType: blob.type && blob.type.startsWith('image/') ? blob.type : DEFAULT_PHOTO_TYPE });
  return { url: await getDownloadURL(r), path };
}

export async function reportItem(
  reporter: { uid: string; displayName: string },
  item: { kind: ItemKind; description: string; location: string; photoUri: string },
) {
  const photo = await uploadPhoto(reporter.uid, item.photoUri);
  await addDoc(items, {
    reporterId: reporter.uid,
    reporterName: reporter.displayName,
    kind: item.kind,
    description: item.description.trim(),
    location: item.location.trim(),
    photoUrl: photo.url,
    photoPath: photo.path,
    status: 'open',
    createdAt: serverTimestamp(),
  });
}

/** Only the reporter can do this (Firestore rules). */
export async function markItemResolved(itemId: string) {
  await updateDoc(doc(items, itemId), { status: 'resolved', resolvedAt: serverTimestamp() });
}

// --- Responses: "I found this" on a lost item, "This is mine" on a found item. ---

const responses = collection(db, ITEM_RESPONSES_COLLECTION);

function toItemResponse(d: QueryDocumentSnapshot): ItemResponse {
  const x = d.data({ serverTimestamps: 'estimate' });
  return {
    id: d.id,
    type: x.type,
    itemId: x.itemId,
    itemKind: x.itemKind,
    itemDescription: x.itemDescription,
    reporterId: x.reporterId,
    responderId: x.responderId,
    responderName: x.responderName,
    responderEmail: x.responderEmail,
    createdAt: createdAtMillis(x),
  };
}

export async function respondToItem(person: { uid: string; displayName: string; email: string }, item: Item, type: ResponseType) {
  await setDoc(doc(responses, responseId(item.id, person.uid, type)), {
    type,
    itemId: item.id,
    itemKind: item.kind,
    itemDescription: item.description,
    reporterId: item.reporterId,
    responderId: person.uid,
    responderName: person.displayName,
    responderEmail: person.email,
    createdAt: serverTimestamp(),
  });
}

export async function withdrawItemResponse(itemId: string, uid: string, type: ResponseType) {
  await deleteDoc(doc(responses, responseId(itemId, uid, type)));
}

/** This person's responses, as responseKey() values. */
export function subscribeToMyItemResponses(uid: string, onData: (keys: Set<string>) => void, onError: (e: Error) => void) {
  return onSnapshot(
    query(responses, where('responderId', '==', uid)),
    (s) => onData(new Set(s.docs.map((d) => responseKey(d.data().itemId, d.data().type)))),
    onError,
  );
}

/** Responses to the items this person reported, newest first. */
export function subscribeToResponsesForReporter(uid: string, onData: (r: ItemResponse[]) => void, onError: (e: Error) => void) {
  const q = query(responses, where('reporterId', '==', uid));
  return onSnapshot(q, (s) => onData(s.docs.map(toItemResponse).sort((a, b) => b.createdAt - a.createdAt)), onError);
}
