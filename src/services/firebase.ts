import AsyncStorage from '@react-native-async-storage/async-storage';
import { getApp, getApps, initializeApp } from 'firebase/app';
import * as firebaseAuth from 'firebase/auth';
import { connectAuthEmulator, getAuth, initializeAuth, type Auth } from 'firebase/auth';
import { connectFirestoreEmulator, getFirestore } from 'firebase/firestore';
import { connectFunctionsEmulator, getFunctions } from 'firebase/functions';
import { connectStorageEmulator, getStorage } from 'firebase/storage';
import { Platform } from 'react-native';
import { EMULATE, EMULATOR_HOST, firebaseConfig } from './config';

const firstInit = getApps().length === 0;
export const app = firstInit ? initializeApp(firebaseConfig) : getApp();

function createAuth(): Auth {
  if (!firstInit) return getAuth(app);
  if (Platform.OS === 'web') return getAuth(app);
  // getReactNativePersistence only exists in the react-native build of firebase/auth,
  // which Metro picks on Android; the web typings do not declare it.
  const { getReactNativePersistence } = firebaseAuth as unknown as {
    getReactNativePersistence: (storage: typeof AsyncStorage) => firebaseAuth.Persistence;
  };
  return initializeAuth(app, { persistence: getReactNativePersistence(AsyncStorage) });
}

export const auth = createAuth();
export const db = getFirestore(app);
export const storage = getStorage(app);
export const functions = getFunctions(app);

// Each service is connected to its emulator only when its switch in .env says so.
if (firstInit) {
  if (EMULATE.auth) connectAuthEmulator(auth, `http://${EMULATOR_HOST}:9099`, { disableWarnings: true });
  if (EMULATE.firestore) connectFirestoreEmulator(db, EMULATOR_HOST, 8080);
  if (EMULATE.functions) connectFunctionsEmulator(functions, EMULATOR_HOST, 5001);
  if (EMULATE.storage) connectStorageEmulator(storage, EMULATOR_HOST, 9199);
}
