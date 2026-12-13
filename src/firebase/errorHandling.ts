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

export function formatFirebaseError(
  error: unknown,
  fallback = 'An unexpected error occurred.',
  pathHint?: string | null
): string {
  if (!error) return fallback;

  const rawMessage = error instanceof Error ? error.message : String(error);

  // Unwrap structured FirestoreErrorInfo JSON if thrown by handleFirestoreError
  try {
    const parsed = JSON.parse(rawMessage) as Partial<FirestoreErrorInfo>;
    if (parsed && typeof parsed.error === 'string') {
      return mapKnownErrorCode(parsed.error, parsed.operationType, parsed.path ?? pathHint);
    }
  } catch {
    // Plain error message
  }

  return mapKnownErrorCode(rawMessage, undefined, pathHint);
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
    if (path && (path === 'leads' || path.startsWith('leads/'))) {
      return 'Leads CRM permissions are not active in live Firestore yet. Deploy the updated firestore.rules (firebase deploy --only firestore:rules,firestore:indexes) as a project owner.';
    }
    return operationType && path
      ? `Permission denied while trying to ${operationType} ${path}. Verify your administrator role and session.`
      : 'You do not have permission to perform this action. Please verify your administrator role.';
  }
  if (lower.includes('unauthenticated') || lower.includes('token-expired') || lower.includes('user-token-expired')) {
    return 'Your administrator session has expired. Please sign in again.';
  }
  if (lower.includes('auth/unauthorized-domain')) {
    const host = typeof window !== 'undefined' ? window.location.hostname : 'this domain';
    return `Sign-in is blocked because "${host}" is not in Firebase Authorized Domains. Add it under Firebase Console → Authentication → Settings → Authorized domains.`;
  }
  if (lower.includes('auth/popup-closed-by-user')) {
    return 'Sign-in popup was closed before completing authentication.';
  }
  if (lower.includes('auth/cancelled-popup-request')) {
    return 'A previous sign-in popup was still open. Please click Sign in with Google again.';
  }
  if (lower.includes('auth/popup-blocked')) {
    return 'Your browser blocked the sign-in popup. Allow popups for this site or open the app in a standalone tab and try again.';
  }
  if (lower.includes('auth/user-disabled')) {
    return 'This Firebase Auth account has been disabled.';
  }
  if (
    lower.includes('auth/invalid-credential') ||
    lower.includes('auth/wrong-password') ||
    lower.includes('auth/user-not-found') ||
    lower.includes('invalid_login_credentials')
  ) {
    return 'Invalid email or password. Verify the account exists under Firebase Authentication → Users and check your password.';
  }
  if (lower.includes('auth/operation-not-allowed')) {
    return 'Email/Password sign-in is not enabled in Firebase Console yet. Use Sign in with Google or enable Email/Password under Authentication → Sign-in method.';
  }
  if (lower.includes('auth/invalid-action-code')) {
    return 'That verification link or code is invalid or has already been used. Click Re-check Access or send a new verification email.';
  }
  if (lower.includes('auth/expired-action-code')) {
    return 'That verification link has expired. Send a new verification email and paste the latest link.';
  }
  if (lower.includes('auth/unauthorized-continue-uri') || lower.includes('auth/invalid-continue-uri')) {
    return 'The continue URL domain is not allowlisted in Firebase Authentication. Retrying with the default Firebase verification link.';
  }
  if (lower.includes('auth/too-many-requests')) {
    return 'Too many requests right now. Please wait a minute before requesting another email or trying again.';
  }
  if (lower.includes('auth/internal-error')) {
    return 'Firebase Authentication encountered a browser error. Ensure third-party cookies/popups are allowed or open the app in a new tab and try again.';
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
