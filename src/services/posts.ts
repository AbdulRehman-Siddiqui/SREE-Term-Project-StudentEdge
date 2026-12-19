import {
  collection,
  limit,
  onSnapshot,
  orderBy,
  query,
  type DocumentData,
  type QueryDocumentSnapshot,
} from 'firebase/firestore';
import type { Post } from '../features/posts/types';
import { db } from './firebase';

export const FEED_LIMIT = 100;
const posts = collection(db, 'posts');

function toPost(doc: QueryDocumentSnapshot<DocumentData>): Post {
  // Pending local writes have no server time yet; "estimate" fills in the device time.
  const d = doc.data({ serverTimestamps: 'estimate' });
  return {
    id: doc.id,
    authorId: d.authorId,
    authorName: d.authorName,
    authorRole: d.authorRole,
    type: d.type,
    title: d.title,
    details: d.details,
    createdAt: d.createdAt?.toMillis?.() ?? Date.now(),
  };
}

/** Real-time feed, newest first. Returns the unsubscribe function. */
export function subscribeToFeed(onData: (posts: Post[]) => void, onError: (e: Error) => void) {
  const q = query(posts, orderBy('createdAt', 'desc'), limit(FEED_LIMIT));
  return onSnapshot(q, (snap) => onData(snap.docs.map(toPost)), onError);
}
