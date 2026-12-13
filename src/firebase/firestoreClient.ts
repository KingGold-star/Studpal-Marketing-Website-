import { initializeApp, getApps, getApp, type FirebaseOptions } from 'firebase/app';
import {
  getFirestore,
  initializeFirestore,
  connectFirestoreEmulator,
  doc,
  getDocFromServer,
  type Firestore,
  type FirestoreSettings,
} from 'firebase/firestore';
import appletFirebaseConfig from '../../firebase-applet-config.json';

function readEnv(key: string): string {
  const env = (import.meta as unknown as { env?: Record<string, string | undefined> }).env;
  return (env?.[key] || '').trim();
}

const SAME_ORIGIN_AUTH_PROXY_HOSTS = new Set(['studpalapp.vercel.app']);

export function resolveFirebaseAuthDomain(
  configuredAuthDomain: string,
  currentHost: string | undefined,
  fallbackAuthDomain: string
): string {
  const trimmedConfigured = configuredAuthDomain.trim();
  if (trimmedConfigured) return trimmedConfigured;

  const normalizedHost = (currentHost || '').trim().toLowerCase();
  if (normalizedHost && SAME_ORIGIN_AUTH_PROXY_HOSTS.has(normalizedHost)) {
    return normalizedHost;
  }

  return fallbackAuthDomain;
}

const resolvedProjectId = readEnv('VITE_FIREBASE_PROJECT_ID') || appletFirebaseConfig.projectId;
const resolvedDatabaseId =
  readEnv('VITE_FIREBASE_FIRESTORE_DATABASE_ID') ||
  readEnv('VITE_FIREBASE_DATABASE_ID') ||
  appletFirebaseConfig.firestoreDatabaseId;
const resolvedAuthDomain = resolveFirebaseAuthDomain(
  readEnv('VITE_FIREBASE_AUTH_DOMAIN'),
  typeof window !== 'undefined' ? window.location.host : undefined,
  appletFirebaseConfig.authDomain
);

const firebaseOptions: FirebaseOptions = {
  apiKey: readEnv('VITE_FIREBASE_API_KEY') || appletFirebaseConfig.apiKey,
  authDomain: resolvedAuthDomain,
  projectId: resolvedProjectId,
  storageBucket: readEnv('VITE_FIREBASE_STORAGE_BUCKET') || appletFirebaseConfig.storageBucket,
  messagingSenderId:
    readEnv('VITE_FIREBASE_MESSAGING_SENDER_ID') || appletFirebaseConfig.messagingSenderId,
  appId: readEnv('VITE_FIREBASE_APP_ID') || appletFirebaseConfig.appId,
  ...(readEnv('VITE_FIREBASE_MEASUREMENT_ID') || appletFirebaseConfig.measurementId
    ? { measurementId: readEnv('VITE_FIREBASE_MEASUREMENT_ID') || appletFirebaseConfig.measurementId }
    : {}),
};

export const firebaseProjectMeta = {
  projectId: resolvedProjectId,
  firestoreDatabaseId: resolvedDatabaseId,
  storageBucket: firebaseOptions.storageBucket || '',
  authDomain: firebaseOptions.authDomain || '',
  bootstrapSuperAdminEmail: 'studpalappofficial@gmail.com',
  emulatorsEnabled: readEnv('VITE_FIREBASE_USE_EMULATORS') === 'true',
  appCheckConfigured: Boolean(readEnv('VITE_FIREBASE_APP_CHECK_SITE_KEY')),
} as const;

export const app = getApps().length > 0 ? getApp() : initializeApp(firebaseOptions);

function createFirestoreClient(): Firestore {
  const databaseId =
    resolvedDatabaseId && resolvedDatabaseId !== '(default)' ? resolvedDatabaseId : undefined;

  if (typeof window !== 'undefined') {
    const browserSettings: FirestoreSettings = {
      experimentalAutoDetectLongPolling: true,
    };

    try {
      return databaseId
        ? initializeFirestore(app, browserSettings, databaseId)
        : initializeFirestore(app, browserSettings);
    } catch {
      return databaseId ? getFirestore(app, databaseId) : getFirestore(app);
    }
  }

  return databaseId ? getFirestore(app, databaseId) : getFirestore(app);
}

export const db = createFirestoreClient();

if (typeof window !== 'undefined' && firebaseProjectMeta.emulatorsEnabled) {
  try {
    connectFirestoreEmulator(db, '127.0.0.1', 8080);
  } catch {
    // Already connected in hot-reloaded dev environment
  }
}

let connectionTested = false;

/**
 * Validates initial Firestore connectivity on boot and surfaces offline
 * configuration errors early without throwing unhandled rejections.
 */
export async function testConnection(): Promise<boolean> {
  if (connectionTested) return true;
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return false;
  }
  connectionTested = true;

  const probe = async (): Promise<'ok' | 'offline'> => {
    try {
      await getDocFromServer(doc(db, 'test', 'connection'));
      return 'ok';
    } catch (error) {
      const code =
        typeof error === 'object' && error !== null && 'code' in error
          ? String((error as { code?: unknown }).code)
          : '';
      const message = error instanceof Error ? error.message.toLowerCase() : '';
      if (code === 'unavailable' || message.includes('the client is offline')) {
        return 'offline';
      }
      // Permission denied on /test/connection confirms live server reachability
      return 'ok';
    }
  };

  const firstAttempt = await probe();
  if (firstAttempt === 'ok') return true;

  // Allow one brief retry for transient network or WebChannel negotiation hiccups
  await new Promise((resolve) => setTimeout(resolve, 1500));
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return false;
  }

  const secondAttempt = await probe();
  if (secondAttempt === 'offline') {
    console.warn(
      'Unable to reach Cloud Firestore right now. Verify your network connection and Firebase configuration.'
    );
    return false;
  }
  return true;
}

if (typeof window !== 'undefined') {
  void testConnection();
}
