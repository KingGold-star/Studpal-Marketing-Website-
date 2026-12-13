import { getAuth, connectAuthEmulator } from 'firebase/auth';
import { getStorage, connectStorageEmulator } from 'firebase/storage';
import { app, db, firebaseProjectMeta, testConnection } from './firestoreClient';

export { app, db, firebaseProjectMeta, testConnection };

// getAuth(app) uses Firebase's built-in resilient persistence chain
// (indexedDB -> localStorage -> sessionStorage -> in-memory) without
// introducing an unawaited setPersistence() race on popup sign-in.
export const auth = getAuth(app);
export const storage = getStorage(app);

if (typeof window !== 'undefined' && firebaseProjectMeta.emulatorsEnabled) {
  try {
    connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
    connectStorageEmulator(storage, '127.0.0.1', 9199);
  } catch {
    // Already connected in hot-reloaded dev environment
  }
}
