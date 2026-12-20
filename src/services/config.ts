import { Platform } from 'react-native';

const env = process.env;

/**
 * Dev mode turns on the emulator-friendly paths: a test UCP sign-in instead of the
 * real Microsoft screen, and OTP codes printed to the console instead of emailed.
 * It is on by default so a fresh checkout runs against the Firebase emulators.
 */
export const DEV_MODE = env.EXPO_PUBLIC_DEV_MODE !== 'false';

/**
 * The real Firebase project is used only once its config is filled in .env. Until then every
 * service runs on the emulator, so a fresh checkout still works.
 */
export const HAS_REAL_PROJECT = !!env.EXPO_PUBLIC_FIREBASE_PROJECT_ID && !!env.EXPO_PUBLIC_FIREBASE_API_KEY;

function emulate(value: string | undefined, fallback: boolean): boolean {
  if (!HAS_REAL_PROJECT) return true;
  if (value === 'true') return true;
  if (value === 'false') return false;
  return fallback;
}

/**
 * One switch per Firebase service (free-tier rule: the project must never need billing).
 * Auth and Firestore run for real on the free Spark plan. Storage and Cloud Functions need the
 * paid Blaze plan online, so they stay on the emulator.
 */
export const EMULATE = {
  auth: emulate(env.EXPO_PUBLIC_EMULATE_AUTH, false),
  firestore: emulate(env.EXPO_PUBLIC_EMULATE_FIRESTORE, false),
  storage: emulate(env.EXPO_PUBLIC_EMULATE_STORAGE, true),
  functions: emulate(env.EXPO_PUBLIC_EMULATE_FUNCTIONS, true),
};

/** The dev-mode test UCP accounts sign in with fake Microsoft tokens, which only the Auth emulator accepts. */
export const DEV_SIGN_IN_AVAILABLE = DEV_MODE && EMULATE.auth;

/** Android emulators reach the host machine on 10.0.2.2; physical devices need the PC's LAN IP. */
export const EMULATOR_HOST =
  env.EXPO_PUBLIC_EMULATOR_HOST || (Platform.OS === 'android' ? '10.0.2.2' : '127.0.0.1');

export const firebaseConfig = {
  apiKey: env.EXPO_PUBLIC_FIREBASE_API_KEY || 'demo-api-key',
  authDomain: env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN || 'demo-studentedge.firebaseapp.com',
  projectId: env.EXPO_PUBLIC_FIREBASE_PROJECT_ID || 'demo-studentedge',
  storageBucket: env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET || 'demo-studentedge.appspot.com',
  messagingSenderId: env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || '000000000000',
  appId: env.EXPO_PUBLIC_FIREBASE_APP_ID || '1:000000000000:web:0000000000000000',
};

export const microsoftConfig = {
  clientId: env.EXPO_PUBLIC_MS_CLIENT_ID || '',
  /** UCP's Entra ID tenant. "organizations" still works but the domain check then does the filtering. */
  tenantId: env.EXPO_PUBLIC_MS_TENANT_ID || 'organizations',
};

export const UCP_EMAIL_DOMAIN = 'ucp.edu.pk';

/** FastAPI AI service. 10.0.2.2 reaches the PC from the Android emulator; a real phone needs the PC's LAN IP. */
const aiUrl = env.EXPO_PUBLIC_AI_SERVICE_URL || 'http://10.0.2.2:8000';
export const AI_SERVICE_URL = Platform.OS === 'android' ? aiUrl : aiUrl.replace('10.0.2.2', '127.0.0.1');
