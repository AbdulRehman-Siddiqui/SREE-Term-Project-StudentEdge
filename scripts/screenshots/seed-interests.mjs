// Adds "I'm interested" responses from the demo students to the demo alumnus's posts.
import { createRequire } from 'node:module';
// Emulator project to seed (the emulator host variables keep this off the real project).
const PROJECT = process.env.SEED_PROJECT || 'demo-studentedge';
process.env.FIRESTORE_EMULATOR_HOST ??= '127.0.0.1:8080';
process.env.FIREBASE_AUTH_EMULATOR_HOST ??= '127.0.0.1:9099';
const require = createRequire(new URL('../../functions/package.json', import.meta.url));
const { initializeApp } = require('firebase-admin/app');
const { getAuth } = require('firebase-admin/auth');
const { getFirestore, Timestamp } = require('firebase-admin/firestore');
initializeApp({ projectId: PROJECT });
const db = getFirestore();
const alum = await getAuth().getUserByEmail('alumnus.demo@example.com');
const posts = (await db.collection('posts').where('authorId', '==', alum.uid).get()).docs;
const students = (await db.collection('users').where('role', '==', 'student').get()).docs.map((d) => d.data());
const pick = [[0, 0], [0, 1], [0, 2], [1, 0], [2, 1]];
for (const [pi, si] of pick) {
  const p = posts[pi], s = students[si];
  if (!p || !s) continue;
  await db.doc(`postInterests/${p.id}_${s.uid}`).set({
    postId: p.id, postTitle: p.data().title, postType: p.data().type, authorId: alum.uid,
    studentId: s.uid, studentName: s.displayName, studentEmail: s.email, studentRoll: s.rollNumber ?? null,
    createdAt: Timestamp.fromMillis(Date.now() - (pi * 3 + si + 1) * 600000),
  });
}
console.log('interests seeded');
process.exit(0);
