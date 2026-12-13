import { getAuth, connectAuthEmulator, browserLocalPersistence, setPersistence } from 'firebase/auth';
import { getStorage, connectStorageEmulator } from 'firebase/storage';
import { app, db, firebaseProjectMeta, testConnection } from './firestoreClient';

export { app, db, firebaseProjectMeta, testConnection };

export const auth = getAuth(app);
export const storage = getStorage(app);

if (typeof window !== 'undefined') {
  void setPersistence(auth, browserLocalPersistence).catch(() => {
    // Fallback gracefully in restricted iframe/private browsing modes
  });

  if (firebaseProjectMeta.emulatorsEnabled) {
    try {
      connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
      connectStorageEmulator(storage, '127.0.0.1', 9199);
    } catch {
      // Already connected in hot-reloaded dev environment
    }
  }
}
