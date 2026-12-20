import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  serverTimestamp,
  limit,
  onSnapshot,
  orderBy,
  query,
  setDoc,
  where,
  type DocumentData,
  type QueryDocumentSnapshot,
} from 'firebase/firestore';
import { interestId } from '../features/posts/rules/interest';
import type { Post, PostInterest } from '../features/posts/types';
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

export interface NewPost {
  type: Post['type'];
  title: string;
  details: string;
}

export async function createPost(author: { uid: string; displayName: string }, post: NewPost) {
  await addDoc(posts, {
    authorId: author.uid,
    authorName: author.displayName,
    authorRole: 'alumnus',
    type: post.type,
    title: post.title.trim(),
    details: post.details.trim(),
    createdAt: serverTimestamp(),
  });
}

export async function deletePost(postId: string) {
  await deleteDoc(doc(db, 'posts', postId));
}

// --- Interest: a student tells an alumnus they want a referral or mentorship. ---

const interests = collection(db, 'postInterests');

export async function expressInterest(
  student: { uid: string; displayName: string; email: string; rollNumber: string | null },
  post: Post,
) {
  await setDoc(doc(interests, interestId(post.id, student.uid)), {
    postId: post.id,
    postTitle: post.title,
    postType: post.type,
    authorId: post.authorId,
    studentId: student.uid,
    studentName: student.displayName,
    studentEmail: student.email,
    studentRoll: student.rollNumber,
    createdAt: serverTimestamp(),
  });
}

export async function withdrawInterest(postId: string, studentId: string) {
  await deleteDoc(doc(interests, interestId(postId, studentId)));
}

function toInterest(d: QueryDocumentSnapshot<DocumentData>): PostInterest {
  const x = d.data({ serverTimestamps: 'estimate' });
  return {
    id: d.id,
    postId: x.postId,
    postTitle: x.postTitle,
    postType: x.postType,
    authorId: x.authorId,
    studentId: x.studentId,
    studentName: x.studentName,
    studentEmail: x.studentEmail,
    studentRoll: x.studentRoll ?? null,
    createdAt: x.createdAt?.toMillis?.() ?? Date.now(),
  };
}

/** Post ids the student has marked as interested. */
export function subscribeToMyInterests(studentId: string, onData: (postIds: Set<string>) => void, onError: (e: Error) => void) {
  return onSnapshot(
    query(interests, where('studentId', '==', studentId)),
    (s) => onData(new Set(s.docs.map((d) => d.data().postId as string))),
    onError,
  );
}

/** Interested students on the alumnus's posts, newest first. */
export function subscribeToInterestsForAuthor(authorId: string, onData: (r: PostInterest[]) => void, onError: (e: Error) => void) {
  return onSnapshot(
    query(interests, where('authorId', '==', authorId)),
    (s) => onData(s.docs.map(toInterest).sort((a, b) => b.createdAt - a.createdAt)),
    onError,
  );
}
