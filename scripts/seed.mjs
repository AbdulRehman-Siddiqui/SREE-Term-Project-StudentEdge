// Seeds the running Firebase emulators with demo data: an alumnus account and a few feed posts.
// Usage: npm run emulators (in one terminal), then npm run seed.
import { createRequire } from 'node:module';
// Emulator project to seed (the emulator host variables keep this off the real project).
const PROJECT = process.env.SEED_PROJECT || 'demo-studentedge';

process.env.FIRESTORE_EMULATOR_HOST ??= '127.0.0.1:8080';
process.env.FIREBASE_AUTH_EMULATOR_HOST ??= '127.0.0.1:9099';
process.env.FIREBASE_STORAGE_EMULATOR_HOST ??= '127.0.0.1:9199';

const require = createRequire(new URL('../functions/package.json', import.meta.url));
const { initializeApp } = require('firebase-admin/app');
const { getAuth } = require('firebase-admin/auth');
const { getFirestore, Timestamp } = require('firebase-admin/firestore');

initializeApp({ projectId: PROJECT });
const auth = getAuth();
const db = getFirestore();

// Dev-only test alumnus; the same values are listed in README.md.
const ALUMNUS = { email: 'alumnus.demo@example.com', password: 'Alumni2024', name: 'Usman Tariq', rollNumber: 'L1F17BSCS0007' };

async function ensureAlumnus() {
  let user = await auth.getUserByEmail(ALUMNUS.email).catch(() => null);
  if (!user) user = await auth.createUser({ email: ALUMNUS.email, password: ALUMNUS.password, displayName: ALUMNUS.name, emailVerified: true });
  await db.doc(`users/${user.uid}`).set({
    uid: user.uid, email: ALUMNUS.email, displayName: ALUMNUS.name, role: 'alumnus', rollNumber: ALUMNUS.rollNumber, createdAt: Timestamp.now(),
  });
  await db.doc(`rollNumbers/${ALUMNUS.rollNumber}`).set({ uid: user.uid, createdAt: Timestamp.now() });
  return user.uid;
}

async function seedPosts(uid) {
  const existing = await db.collection('posts').where('authorId', '==', uid).limit(1).get();
  if (!existing.empty) return 0;
  const now = Date.now();
  const posts = [
    { type: 'referral', title: 'Junior Flutter developer at Systems Ltd', details: 'We are hiring two fresh graduates for our mobile team in Lahore. Send me your CV through Student-Edge and I will refer you.' },
    { type: 'mentorship', title: 'Weekly mentorship on cracking tech interviews', details: 'I can mentor 3 final-year students on DSA and system design. One 45-minute call per week for a month.' },
    { type: 'referral', title: 'Data analyst internship (summer)', details: 'Our analytics team is taking interns for 8 weeks. Good SQL and Excel are a must; Python is a plus.' },
  ];
  for (const [i, p] of posts.entries()) {
    await db.collection('posts').add({ ...p, authorId: uid, authorName: ALUMNUS.name, authorRole: 'alumnus', createdAt: Timestamp.fromMillis(now - (i + 1) * 3600_000) });
  }
  return posts.length;
}

const uid = await ensureAlumnus();
const n = await seedPosts(uid);
console.log(`Seeded alumnus ${ALUMNUS.email} and ${n} posts.`);
