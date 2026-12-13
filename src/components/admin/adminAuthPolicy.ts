import type { AdminRole, AdminStatus, AdminUserRecord } from '../../firebase/types';
import {
  ADMIN_BASE_PATH,
  ADMIN_DASHBOARD_PATH,
  ADMIN_LOGIN_PATH,
} from './adminNavigation';

export const VALID_ADMIN_ROLES: readonly AdminRole[] = [
  'super_admin',
  'content_manager',
  'support_manager',
];

export const VALID_ADMIN_STATUSES: readonly AdminStatus[] = ['active', 'suspended'];

export interface AuthUserIdentity {
  uid: string;
  email: string | null;
  emailVerified: boolean;
}

export type AdminAccessDecision =
  | 'loading'
  | 'unauthenticated'
  | 'unauthorized'
  | 'forbidden_role'
  | 'authorized';

export function isValidAdminRole(value: unknown): value is AdminRole {
  return typeof value === 'string' && (VALID_ADMIN_ROLES as readonly string[]).includes(value);
}

export function isValidAdminStatus(value: unknown): value is AdminStatus {
  return (
    typeof value === 'string' && (VALID_ADMIN_STATUSES as readonly string[]).includes(value)
  );
}

function toIsoString(value: unknown): string | null {
  if (!value) return null;
  if (typeof value === 'string') return value;
  if (
    typeof value === 'object' &&
    'toDate' in value &&
    typeof (value as { toDate: () => Date }).toDate === 'function'
  ) {
    return (value as { toDate: () => Date }).toDate().toISOString();
  }
  return null;
}

/**
 * Fail-closed parser for Firestore `/admins/{uid}` documents.
 * Rejects documents with missing/invalid roles, missing/invalid statuses,
 * or mismatched uid/email bindings rather than defaulting to an active role.
 */
export function parseAdminDocStrict(
  expectedUid: string,
  expectedEmail: string,
  data: Record<string, unknown>
): AdminUserRecord | null {
  if (!isValidAdminRole(data.role)) return null;
  if (!isValidAdminStatus(data.status)) return null;

  const docUid = typeof data.uid === 'string' ? data.uid.trim() : '';
  const docEmail = typeof data.email === 'string' ? data.email.trim() : '';

  if (docUid && docUid !== expectedUid) return null;
  if (!docEmail || docEmail.toLowerCase() !== expectedEmail.trim().toLowerCase()) return null;

  return {
    uid: expectedUid,
    email: docEmail,
    displayName:
      typeof data.displayName === 'string' && data.displayName.trim().length > 0
        ? data.displayName.trim()
        : 'Administrator',
    role: data.role,
    status: data.status,
    createdAt: toIsoString(data.createdAt),
    updatedAt: toIsoString(data.updatedAt),
    lastLoginAt: toIsoString(data.lastLoginAt),
  };
}

/**
 * Single fail-closed authorization check used by both AuthContext and AdminGuard.
 */
export function evaluateAdminAccess(params: {
  authReady: boolean;
  verifyingAccess: boolean;
  user: AuthUserIdentity | null;
  adminProfile: AdminUserRecord | null;
  allowedRoles?: readonly AdminRole[];
}): AdminAccessDecision {
  const { authReady, verifyingAccess, user, adminProfile, allowedRoles } = params;

  if (!authReady || verifyingAccess) {
    return 'loading';
  }

  if (!user) {
    return 'unauthenticated';
  }

  if (!user.email || !user.emailVerified) {
    return 'unauthorized';
  }

  if (!adminProfile) {
    return 'unauthorized';
  }

  if (adminProfile.uid !== user.uid) {
    return 'unauthorized';
  }

  if (adminProfile.email.trim().toLowerCase() !== user.email.trim().toLowerCase()) {
    return 'unauthorized';
  }

  if (adminProfile.status !== 'active') {
    return 'unauthorized';
  }

  if (!isValidAdminRole(adminProfile.role)) {
    return 'unauthorized';
  }

  if (allowedRoles && !allowedRoles.includes(adminProfile.role)) {
    return 'forbidden_role';
  }

  return 'authorized';
}

/**
 * Restricts post-login redirects strictly to valid routes inside /adminoffice
 * (excluding /adminoffice/login and any external or protocol-relative URLs).
 */
export function sanitizeAdminRedirect(from: unknown): string {
  if (typeof from !== 'string') return ADMIN_DASHBOARD_PATH;
  const trimmed = from.trim();

  if (trimmed.startsWith('//') || trimmed.includes('://')) {
    return ADMIN_DASHBOARD_PATH;
  }

  if (trimmed === ADMIN_BASE_PATH || trimmed === `${ADMIN_BASE_PATH}/`) {
    return ADMIN_DASHBOARD_PATH;
  }

  if (!trimmed.startsWith(`${ADMIN_BASE_PATH}/`)) {
    return ADMIN_DASHBOARD_PATH;
  }

  if (
    trimmed === ADMIN_LOGIN_PATH ||
    trimmed.startsWith(`${ADMIN_LOGIN_PATH}/`) ||
    trimmed.startsWith(`${ADMIN_LOGIN_PATH}?`)
  ) {
    return ADMIN_DASHBOARD_PATH;
  }

  if (trimmed === `${ADMIN_BASE_PATH}/blogs`) {
    return `${ADMIN_BASE_PATH}/blog`;
  }

  if (trimmed === `${ADMIN_BASE_PATH}/activity-logs`) {
    return `${ADMIN_BASE_PATH}/activity`;
  }

  return trimmed;
}

/**
 * Extracts a Firebase Auth `oobCode` from either a full verification email URL
 * (e.g. https://project.firebaseapp.com/__/auth/action?mode=verifyEmail&oobCode=...)
 * or a raw pasted action code string.
 */
export function extractVerificationCode(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  if (/^https?:\/\//i.test(trimmed) || trimmed.includes('oobCode=')) {
    try {
      const url = new URL(/^https?:\/\//i.test(trimmed) ? trimmed : `https://example.invalid/?${trimmed.replace(/^\?/, '')}`);
      const code = url.searchParams.get('oobCode')?.trim();
      if (code && code.length >= 10) return code;

      // Some email clients wrap the real URL inside a redirect query parameter
      for (const value of url.searchParams.values()) {
        if (value.includes('oobCode=')) {
          const nested = extractVerificationCode(value);
          if (nested) return nested;
        }
      }
      return null;
    } catch {
      const match = trimmed.match(/[?&]oobCode=([^&\s]+)/);
      if (match?.[1]) {
        const decoded = decodeURIComponent(match[1]).trim();
        return decoded.length >= 10 ? decoded : null;
      }
      return null;
    }
  }

  if (/^[A-Za-z0-9_-]{16,512}$/.test(trimmed)) {
    return trimmed;
  }

  return null;
}
