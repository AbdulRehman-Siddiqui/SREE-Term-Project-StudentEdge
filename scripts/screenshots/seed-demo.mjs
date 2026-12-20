// Seeds rich demo data into the running emulators for screenshots (run after `npm run seed`).
// Dev accounts sign in exactly as the app does (Microsoft credential on the Auth emulator),
// then data is written with the Admin SDK. Item photos are generated placeholders from ./photos.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { initializeApp as initClient } from 'firebase/app';
import { connectAuthEmulator, getAuth as clientAuth, OAuthProvider, signInWithCredential, signInWithEmailAndPassword } from 'firebase/auth';
import { connectFunctionsEmulator, getFunctions, httpsCallable } from 'firebase/functions';
// Emulator project to seed (the emulator host variables keep this off the real project).
const PROJECT = process.env.SEED_PROJECT || 'demo-studentedge';

process.env.FIRESTORE_EMULATOR_HOST ??= '127.0.0.1:8080';
process.env.FIREBASE_AUTH_EMULATOR_HOST ??= '127.0.0.1:9099';
process.env.FIREBASE_STORAGE_EMULATOR_HOST ??= '127.0.0.1:9199';
const require = createRequire(new URL('../../functions/package.json', import.meta.url));
const { initializeApp } = require('firebase-admin/app');
const { getAuth } = require('firebase-admin/auth');
const { getFirestore, Timestamp } = require('firebase-admin/firestore');
const { getStorage } = require('firebase-admin/storage');
const BUCKET = `${PROJECT}.appspot.com`;
initializeApp({ projectId: PROJECT, storageBucket: BUCKET });
const db = getFirestore();
const ts = (minsAgo) => Timestamp.fromMillis(Date.now() - minsAgo * 60000);

const cfg = { apiKey: 'demo-api-key', projectId: PROJECT, appId: '1:0:web:0' };
async function client(name, email, password) {
  const app = initClient(cfg, email);
  const auth = clientAuth(app);
  connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
  const fn = getFunctions(app);
  connectFunctionsEmulator(fn, '127.0.0.1', 5001);
  const cred = password
    ? await signInWithEmailAndPassword(auth, email, password)
    : await signInWithCredential(auth, new OAuthProvider('microsoft.com').credential({ idToken: JSON.stringify({ sub: 'dev-' + email, email, email_verified: true, name }) }));
  await httpsCallable(fn, 'completeSignIn')();
  return { uid: cred.user.uid, name, call: (n, d) => httpsCallable(fn, n)(d) };
}

const ayesha = await client('Ayesha Khan', 'l1f21bscs0001@ucp.edu.pk');
const bilal = await client('Bilal Ahmed', 'l1f21bscs0002@ucp.edu.pk');
const hina = await client('Hina Raza', 'l1f21bscs0003@ucp.edu.pk');
const sara = await client('Dr. Sara Ahmed', 'sara.ahmed@ucp.edu.pk');
await client('UCP Admin', 'admin@ucp.edu.pk');
const usman = await client('Usman Tariq', 'alumnus.demo@example.com', 'Alumni2024');

// A second alumnus and more posts.
const auth = getAuth();
let maria = await auth.getUserByEmail('maria.alumna@example.com').catch(() => null);
if (!maria) maria = await auth.createUser({ email: 'maria.alumna@example.com', password: 'Alumni2024', displayName: 'Maria Siddiqui' });
await db.doc(`users/${maria.uid}`).set({ uid: maria.uid, email: 'maria.alumna@example.com', displayName: 'Maria Siddiqui', role: 'alumnus', rollNumber: 'L1S18BSSE0042', createdAt: ts(9000) });
await db.doc('rollNumbers/L1S18BSSE0042').set({ uid: maria.uid, createdAt: ts(9000) });
const morePosts = [
  [maria.uid, 'Maria Siddiqui', 'referral', 'QA engineer referral at Arbisoft', 'Arbisoft Lahore is hiring junior QA engineers. Comfortable with manual testing and some Selenium? Message me here with your CV and I will pass it to the hiring manager.', 20],
  [maria.uid, 'Maria Siddiqui', 'mentorship', 'Resume reviews for final-year students', 'Every Saturday I review five CVs from UCP final-year students and give written feedback on structure, projects and wording.', 300],
];
for (const [authorId, authorName, type, title, details, ago] of morePosts) {
  await db.collection('posts').add({ authorId, authorName, authorRole: 'alumnus', type, title, details, createdAt: ts(ago) });
}

// Lost & found items with placeholder photos.
const bucket = getStorage().bucket();
async function item(owner, kind, description, location, photo, ago, status = 'open') {
  const path = `items/${owner.uid}/${photo}`;
  const file = bucket.file(path);
  await file.save(readFileSync(new URL(`./photos/${photo}`, import.meta.url)), { contentType: 'image/png', metadata: { metadata: { firebaseStorageDownloadTokens: 'demo' } } });
  const url = `http://127.0.0.1:9199/v0/b/${BUCKET}/o/${encodeURIComponent(path)}?alt=media&token=demo`;
  await db.collection('items').add({
    reporterId: owner.uid, reporterName: owner.name, kind, description, location, photoUrl: url, photoPath: path, status, createdAt: ts(ago),
    ...(status === 'resolved' ? { resolvedAt: ts(ago - 30) } : {}),
  });
}
await item(bilal, 'lost', 'Black Casio scientific calculator with my name scratched on the back.', 'Library, 2nd floor', 'calculator.png', 45);
await item(sara, 'found', 'Blue water bottle left after the 11:00 class.', 'Room C-204', 'bottle.png', 90);
await item(hina, 'lost', 'Grey hoodie with UCP logo, size M.', 'Cafeteria', 'hoodie.png', 200);
await item(ayesha, 'found', 'Set of three keys on a red keyring.', 'Main gate', 'keys.png', 400, 'resolved');

// Faculty slots on the next office days, and requests.
function officeDay(offset) {
  const d = new Date();
  let n = 0;
  while (true) {
    d.setDate(d.getDate() + 1);
    if (d.getDay() !== 0 && d.getDay() !== 6 && ++n === offset) break;
  }
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
const slots = [];
for (const [day, start, end] of [[1, '10:00', '10:30'], [1, '11:00', '11:30'], [2, '14:00', '14:45'], [3, '09:30', '10:00'], [4, '15:00', '15:30']]) {
  const ref = await db.collection('slots').add({ facultyId: sara.uid, facultyName: sara.name, date: officeDay(day), start, end, status: 'open', createdAt: ts(60) });
  slots.push({ id: ref.id, date: officeDay(day), start, end });
}
async function request(student, roll, slot, topic, status, ago) {
  await db.doc(`slotRequests/${slot.id}_${student.uid}`).set({
    slotId: slot.id, facultyId: sara.uid, facultyName: sara.name, studentId: student.uid, studentName: student.name, studentRoll: roll,
    date: slot.date, start: slot.start, end: slot.end, topic, status, createdAt: ts(ago), ...(status !== 'pending' ? { decidedAt: ts(ago - 10) } : {}),
  });
  if (status === 'approved') await db.doc(`slots/${slot.id}`).update({ status: 'booked' });
}
await request(ayesha, 'L1F21BSCS0001', slots[0], 'Choosing between FYP ideas', 'approved', 50);
await request(ayesha, 'L1F21BSCS0001', slots[2], 'Internship advice', 'pending', 30);
await request(bilal, 'L1F21BSCS0002', slots[2], 'Help with my database course project', 'pending', 25);
await request(bilal, 'L1F21BSCS0002', slots[3], 'Course withdrawal question', 'rejected', 120);

// Ayesha's saved CV answers.
await db.doc(`cvs/${ayesha.uid}`).set({
  updatedAt: ts(15),
  answers: {
    personal: { fullName: 'Ayesha Khan', email: 'l1f21bscs0001@ucp.edu.pk', city: 'Lahore', linkedin: 'linkedin.com/in/ayeshakhan', github: 'github.com/ayeshakhan', summary: 'Final-year BSCS student who enjoys building mobile apps. Looking for a junior React Native or Flutter role.' },
    education: [
      { institution: 'University of Central Punjab', degree: 'BS Computer Science', startYear: '2021', endYear: 'Present', grade: 'CGPA 3.6' },
      { institution: 'Punjab Group of Colleges', degree: 'FSc Pre-Engineering', startYear: '2019', endYear: '2021', grade: '' },
    ],
    skills: 'React Native, TypeScript, Firebase, SQL, Git, Figma',
    projects: [{ title: 'Student-Edge', tech: 'React Native, Firebase', description: 'Built the CV builder and counselling booking for a campus app.\nWrote Jest tests for the CV template.', link: '' }],
    experience: [{ role: 'Mobile developer intern', organisation: 'Systems Ltd', start: '2024', end: '2024', description: 'Fixed UI bugs in a Flutter banking app and added widget tests.' }],
  },
});

// Three distinct reports against Hina -> escalated to the admin.
await ayesha.call('reportUser', { targetId: hina.uid, reason: 'Spam', details: 'Posting the same item again and again.' });
await bilal.call('reportUser', { targetId: hina.uid, reason: 'Harassment', details: 'Rude messages about a lost item.' });
await usman.call('reportUser', { targetId: hina.uid, reason: 'Other', details: 'Asked students for money to return an item.' });

console.log(JSON.stringify({ hina: hina.uid, usman: usman.uid }));
process.exit(0);
