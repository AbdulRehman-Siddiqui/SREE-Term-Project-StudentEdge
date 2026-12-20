// Builds Cloud Functions and starts only the Firebase emulators that .env switches on
// (EXPO_PUBLIC_EMULATE_AUTH / _FIRESTORE / _STORAGE / _FUNCTIONS), using the same rules as
// src/services/config.ts. Nothing here deploys anything.
//
// - Until the real Firebase config is filled in .env, everything runs on the emulators under the
//   offline "demo-studentedge" project.
// - With a real project, Functions run in the emulator but read and write the REAL Auth and
//   Firestore whenever those are not emulated. That needs `npx firebase login` once, so the
//   emulator can use your own Google login (no service-account key file).
//
// On Windows, Java cannot create its internal socket in a temp folder whose path contains spaces
// (for example C:\Users\First Last\...), which crashes the Firestore emulator. We point Java at a
// space-free folder instead (TEMP/TMP rather than JAVA_TOOL_OPTIONS, because the Storage
// emulator treats the "Picked up JAVA_TOOL_OPTIONS" notice on stderr as a rules-runtime error).
import { execSync, spawn } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

function readEnv(file) {
  if (!existsSync(file)) return {};
  const out = {};
  for (const line of readFileSync(file, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (m) out[m[1]] = m[2].replace(/(^|\s)#.*$/, '').trim().replace(/^["']|["']$/g, '');
  }
  return out;
}

const dotenv = { ...readEnv('.env'), ...process.env };
const projectId = dotenv.EXPO_PUBLIC_FIREBASE_PROJECT_ID;
const real = !!projectId && !!dotenv.EXPO_PUBLIC_FIREBASE_API_KEY;
const emulate = (value, fallback) => (!real ? true : value === 'true' ? true : value === 'false' ? false : fallback);
const on = {
  auth: emulate(dotenv.EXPO_PUBLIC_EMULATE_AUTH, false),
  firestore: emulate(dotenv.EXPO_PUBLIC_EMULATE_FIRESTORE, false),
  storage: emulate(dotenv.EXPO_PUBLIC_EMULATE_STORAGE, true),
  functions: emulate(dotenv.EXPO_PUBLIC_EMULATE_FUNCTIONS, true),
};
const only = Object.keys(on).filter((k) => on[k]);
if (only.length === 0) {
  console.log('Every service is set to the real project in .env, so there is no emulator to start.');
  process.exit(0);
}

const env = { ...process.env };
if (process.platform === 'win32') {
  const dir = join(process.env.PUBLIC || 'C:\\Users\\Public', 'studentedge-jdk-tmp');
  mkdirSync(dir, { recursive: true });
  env.TEMP = dir;
  env.TMP = dir;
}

const project = real ? projectId : 'demo-studentedge';
console.log(`Project: ${project}${real ? '' : ' (offline demo project: Firebase config not filled in .env)'}`);
console.log(`Emulated: ${only.join(', ')}`);
const realServices = Object.keys(on).filter((k) => !on[k]);
if (realServices.length) console.log(`Real project: ${realServices.join(', ')}`);
if (on.functions && real && (!on.auth || !on.firestore)) {
  console.log('Functions will use the real Auth/Firestore. If they fail with a credentials error, run: npx firebase login');
}

if (on.functions) execSync('npm --prefix functions run build', { stdio: 'inherit' });
const args = ['firebase', 'emulators:start', '--project', project, '--only', only.join(','), ...process.argv.slice(2)];
const child = spawn('npx', args, { stdio: 'inherit', env, shell: process.platform === 'win32' });
child.on('exit', (code) => process.exit(code ?? 0));
