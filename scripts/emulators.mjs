// Builds Cloud Functions and starts the Firebase Emulator Suite (Auth, Firestore, Functions, Storage).
// On Windows, Java cannot create its internal socket in a temp folder whose path contains spaces
// (for example C:\Users\First Last\...), which crashes the Firestore emulator. We point Java at a
// space-free folder instead.
import { execSync, spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const env = { ...process.env };
if (process.platform === 'win32' && /\s/.test(tmpdir())) {
  const dir = join(process.env.PUBLIC || 'C:\\Users\\Public', 'studentedge-jdk-tmp');
  mkdirSync(dir, { recursive: true });
  env.JAVA_TOOL_OPTIONS = `${env.JAVA_TOOL_OPTIONS ?? ''} -Djdk.net.unixdomain.tmpdir=${dir}`.trim();
}

execSync('npm --prefix functions run build', { stdio: 'inherit' });
const args = ['firebase', 'emulators:start', '--project', 'demo-studentedge', ...process.argv.slice(2)];
const child = spawn('npx', args, { stdio: 'inherit', env, shell: process.platform === 'win32' });
child.on('exit', (code) => process.exit(code ?? 0));
