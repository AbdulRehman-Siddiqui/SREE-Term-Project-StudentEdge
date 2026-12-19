// Builds Cloud Functions and starts the Firebase Emulator Suite (Auth, Firestore, Functions, Storage).
// On Windows, Java cannot create its internal socket in a temp folder whose path contains spaces
// (for example C:\Users\First Last\...), which crashes the Firestore emulator. We point Java at a
// space-free folder instead (TEMP/TMP rather than JAVA_TOOL_OPTIONS, because the Storage
// emulator treats the "Picked up JAVA_TOOL_OPTIONS" notice on stderr as a rules-runtime error).
import { execSync, spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';

const env = { ...process.env };
if (process.platform === 'win32') {
  const dir = join(process.env.PUBLIC || 'C:\\Users\\Public', 'studentedge-jdk-tmp');
  mkdirSync(dir, { recursive: true });
  env.TEMP = dir;
  env.TMP = dir;
}

execSync('npm --prefix functions run build', { stdio: 'inherit' });
const args = ['firebase', 'emulators:start', '--project', 'demo-studentedge', ...process.argv.slice(2)];
const child = spawn('npx', args, { stdio: 'inherit', env, shell: process.platform === 'win32' });
child.on('exit', (code) => process.exit(code ?? 0));
