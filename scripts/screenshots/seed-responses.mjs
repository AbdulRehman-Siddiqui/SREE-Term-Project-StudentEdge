// Adds lost & found responses through the client SDK (so Firestore rules are exercised):
// Ayesha found Bilal's lost calculator, Hina says it is hers, and Hina says Dr. Sara's found bottle is hers.
// Also checks the rules: both response types are allowed, bad ids and own-item responses are refused.
import { initializeApp } from 'firebase/app';
import { connectAuthEmulator, getAuth, OAuthProvider, signInWithCredential } from 'firebase/auth';
import { collection, connectFirestoreEmulator, deleteDoc, doc, getDocs, getFirestore, query, serverTimestamp, setDoc } from 'firebase/firestore';
// Emulator project to seed (the emulator host variables keep this off the real project).
const PROJECT = process.env.SEED_PROJECT || 'demo-studentedge';
const cfg = { apiKey: 'demo-api-key', projectId: PROJECT, appId: '1:0:web:0' };
async function client(email, name) {
  const app = initializeApp(cfg, email); const auth = getAuth(app); connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
  const db = getFirestore(app); connectFirestoreEmulator(db, '127.0.0.1', 8080);
  const c = await signInWithCredential(auth, new OAuthProvider('microsoft.com').credential({ idToken: JSON.stringify({ sub: 'dev-' + email, email, email_verified: true, name }) }));
  return { uid: c.user.uid, db, email, name };
}
const t = async (l, p) => { try { await p; console.log('OK  ', l); } catch { console.log('DENY', l); } };
const ayesha = await client('l1f21bscs0001@ucp.edu.pk', 'Ayesha Khan');
const bilal = await client('l1f21bscs0002@ucp.edu.pk', 'Bilal Ahmed');
const hina = await client('l1f21bscs0003@ucp.edu.pk', 'Hina Raza');
const items = (await getDocs(query(collection(ayesha.db, 'items')))).docs;
const by = (text) => items.find((d) => d.data().description.includes(text));
const calc = by('Casio'), bottle = by('bottle');
const respond = (who, it, type, id = `${it.id}_${who.uid}_${type}`) =>
  setDoc(doc(who.db, 'itemResponses', id), { type, itemId: it.id, itemKind: it.data().kind, itemDescription: it.data().description, reporterId: it.data().reporterId, responderId: who.uid, responderName: who.name, responderEmail: who.email, createdAt: serverTimestamp() });
await deleteDoc(doc(ayesha.db, 'itemResponses', `${calc.id}_${ayesha.uid}`)).catch(() => {});
await t('Ayesha: I found this (Bilal\'s lost calculator)', respond(ayesha, calc, 'found'));
await t('Hina: This is mine (same lost calculator) – separate type allowed', respond(hina, calc, 'mine'));
await t('Ayesha: This is mine too – both types from one person', respond(ayesha, calc, 'mine'));
await t('bad type (expect DENY)', respond(hina, bottle, 'stolen'));
await t('id without type (expect DENY)', respond(hina, bottle, 'mine', `${bottle.id}_${hina.uid}`));
await t('Bilal responds to own item (expect DENY)', respond(bilal, calc, 'found'));
await t('Hina: This is mine (Dr. Sara\'s found bottle)', respond(hina, bottle, 'mine'));
await deleteDoc(doc(ayesha.db, 'itemResponses', `${calc.id}_${ayesha.uid}_mine`));
process.exit(0);
