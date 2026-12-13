import { auth } from './config';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export function formatFirebaseError(error: unknown, fallback = 'An unexpected error occurred.'): string {
  if (!error) return fallback;

  const rawMessage = error instanceof Error ? error.message : String(error);

  // Unwrap structured FirestoreErrorInfo JSON if thrown by handleFirestoreError
  try {
    const parsed = JSON.parse(rawMessage) as Partial<FirestoreErrorInfo>;
    if (parsed && typeof parsed.error === 'string') {
      return mapKnownErrorCode(parsed.error, parsed.operationType, parsed.path);
    }
  } catch {
    // Plain error message
  }

  return mapKnownErrorCode(rawMessage);
}

function mapKnownErrorCode(
  message: string,
  operationType?: OperationType,
  path?: string | null
): string {
  const lower = message.toLowerCase();

  if (lower.includes('quota exceeded')) {
    return 'Firestore daily free-tier quota was reached. Quota resets at midnight Pacific time.';
  }
  if (lower.includes('permission-denied') || lower.includes('missing or insufficient permissions')) {
    return operationType && path
      ? `Permission denied while trying to ${operationType} ${path}. Verify your administrator role and session.`
      : 'You do not have permission to perform this action. Please verify your administrator role.';
  }
  if (lower.includes('unauthenticated') || lower.includes('token-expired') || lower.includes('user-token-expired')) {
    return 'Your administrator session has expired. Please sign in again.';
  }
  if (lower.includes('auth/popup-closed-by-user')) {
    return 'Sign-in popup was closed before completing authentication.';
  }
  if (lower.includes('auth/popup-blocked')) {
    return 'Browser blocked the sign-in popup. Please allow popups for this site and try again.';
  }
  if (lower.includes('auth/invalid-credential') || lower.includes('auth/wrong-password') || lower.includes('auth/user-not-found')) {
    return 'Invalid email or password. Please check your credentials and try again.';
  }
  if (lower.includes('auth/operation-not-allowed')) {
    return 'Email/Password sign-in is not enabled in Firebase Console yet. Use Sign in with Google or enable Email/Password under Authentication → Sign-in method.';
  }
  if (lower.includes('auth/too-many-requests')) {
    return 'Too many login attempts. Please wait a moment and try again.';
  }
  if (lower.includes('storage/unauthorized')) {
    return 'Storage upload was denied by Firebase Storage Rules. Ensure Firebase Storage is enabled and storage.rules are deployed.';
  }
  if (lower.includes('storage/bucket-not-found') || lower.includes('storage/project-not-found')) {
    return 'Firebase Storage bucket is not initialized yet in Firebase Console. Enable Storage in the Firebase Console to upload files.';
  }
  if (lower.includes('client is offline') || lower.includes('unavailable') || lower.includes('network')) {
    return 'Unable to reach Firebase right now. Please check your internet connection and try again.';
  }

  return message || 'An unexpected Firebase error occurred.';
}
