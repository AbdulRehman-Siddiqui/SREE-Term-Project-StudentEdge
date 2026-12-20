// Uploads ONLY the Firestore security rules and indexes (free on the Spark plan) to the real
// project named in .env (EXPO_PUBLIC_FIREBASE_PROJECT_ID). It never deploys Cloud Functions,
// Storage or the AI service. Needs `npx firebase login` once.
import { spawn } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';

const env = {};
if (existsSync('.env')) {
  for (const line of readFileSync('.env', 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (m) env[m[1]] = m[2].replace(/(^|\s)#.*$/, '').trim().replace(/^["']|["']$/g, '');
  }
}
const project = process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID || env.EXPO_PUBLIC_FIREBASE_PROJECT_ID;
if (!project || project.startsWith('demo-')) {
  console.error('Fill EXPO_PUBLIC_FIREBASE_PROJECT_ID in .env with your real Firebase project ID first.');
  process.exit(1);
}
console.log(`Uploading Firestore rules and indexes to "${project}" (nothing else is deployed).`);
const args = ['firebase', 'deploy', '--only', 'firestore:rules,firestore:indexes', '--project', project];
const child = spawn('npx', args, { stdio: 'inherit', shell: process.platform === 'win32' });
child.on('exit', (code) => process.exit(code ?? 0));
