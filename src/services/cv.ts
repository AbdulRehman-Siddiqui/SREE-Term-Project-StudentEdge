import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import type { CvAnswers } from '../features/cv/types';
import { db } from './firebase';

export interface StoredCv {
  answers: CvAnswers;
  updatedAt: number | null;
}

/** cvs/{uid}: the student's form answers. The CV itself is always rebuilt from them by the template. */
export async function loadCv(uid: string): Promise<StoredCv | null> {
  const snap = await getDoc(doc(db, 'cvs', uid));
  if (!snap.exists()) return null;
  const d = snap.data({ serverTimestamps: 'estimate' });
  return { answers: d.answers as CvAnswers, updatedAt: d.updatedAt?.toMillis?.() ?? null };
}

export async function saveCv(uid: string, answers: CvAnswers): Promise<void> {
  await setDoc(doc(db, 'cvs', uid), { answers, updatedAt: serverTimestamp() });
}
