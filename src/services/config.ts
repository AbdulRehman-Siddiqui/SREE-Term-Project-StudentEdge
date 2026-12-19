import { Platform } from 'react-native';

const env = process.env;

/**
 * Dev mode turns on the emulator-friendly paths: a test UCP sign-in instead of the
 * real Microsoft screen, and OTP codes printed to the console instead of emailed.
 * It is on by default so a fresh checkout runs against the Firebase emulators.
 */
export const DEV_MODE = env.EXPO_PUBLIC_DEV_MODE !== 'false';
export const USE_EMULATORS = env.EXPO_PUBLIC_USE_EMULATORS !== 'false';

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
