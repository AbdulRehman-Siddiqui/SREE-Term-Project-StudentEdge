import {
  addDoc,
  collection,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
  type QueryDocumentSnapshot,
} from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import type { Item, ItemKind, ItemStatus } from '../features/items/types';
import { db, storage } from './firebase';

const items = collection(db, 'items');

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
    createdAt: x.createdAt?.toMillis?.() ?? Date.now(),
  };
}

/** Items with the given status, newest first, in real time. */
export function subscribeToItems(status: ItemStatus, onData: (items: Item[]) => void, onError: (e: Error) => void) {
  const q = query(items, where('status', '==', status), orderBy('createdAt', 'desc'), limit(100));
  return onSnapshot(q, (s) => onData(s.docs.map(toItem)), onError);
}

async function uploadPhoto(uid: string, localUri: string): Promise<{ url: string; path: string }> {
  const blob = await (await fetch(localUri)).blob();
  const path = `items/${uid}/${Date.now()}.jpg`;
  const r = ref(storage, path);
  await uploadBytes(r, blob, { contentType: blob.type && blob.type.startsWith('image/') ? blob.type : 'image/jpeg' });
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
  await updateDoc(doc(db, 'items', itemId), { status: 'resolved', resolvedAt: serverTimestamp() });
}
