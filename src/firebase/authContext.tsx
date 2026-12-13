import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import {
  GoogleAuthProvider,
  User,
  applyActionCode,
  browserPopupRedirectResolver,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import { auth, db, firebaseProjectMeta } from './config';
import { formatFirebaseError } from './errorHandling';
import { createSafeDocId } from './publicServices';
import type { AdminRole, AdminUserRecord } from './types';
import {
  evaluateAdminAccess,
  extractVerificationCode,
  parseAdminDocStrict,
} from '../components/admin/adminAuthPolicy';

const REDIRECT_PENDING_KEY = 'studpal_admin_auth_redirect_pending';
const REDIRECT_PENDING_TTL_MS = 2 * 60 * 1000;
const LOGIN_LOGGED_SESSION_PREFIX = 'studpal_admin_login_logged_';

function recordAdminLoginAuditOnce(profile: AdminUserRecord): void {
  if (typeof window === 'undefined') return;
  try {
    const key = `${LOGIN_LOGGED_SESSION_PREFIX}${profile.uid}`;
    if (window.sessionStorage.getItem(key) === '1') return;
    window.sessionStorage.setItem(key, '1');
    const logId = createSafeDocId('log');
    void setDoc(doc(db, 'activityLogs', logId), {
      adminUid: profile.uid,
      adminEmail: profile.email,
      action: 'admin_login',
      resourceType: 'session',
      resourceId: profile.uid,
      description: `Administrator signed in (${profile.role})`,
      timestamp: serverTimestamp(),
    }).catch(() => {
      try {
        window.sessionStorage.removeItem(key);
      } catch {
        // Ignore storage errors
      }
    });
  } catch {
    // Ignore restricted sessionStorage environments
  }
}

function getAdminActionCodeSettings() {
  if (typeof window === 'undefined') return undefined;
  return {
    url: `${window.location.origin}/adminoffice/login`,
    handleCodeInApp: false,
  };
}

function consumeRedirectPending(): boolean {
  try {
    const raw = window.sessionStorage.getItem(REDIRECT_PENDING_KEY);
    window.sessionStorage.removeItem(REDIRECT_PENDING_KEY);
    if (!raw) return false;
    const ts = Number(raw);
    return Number.isFinite(ts) && Date.now() - ts < REDIRECT_PENDING_TTL_MS;
  } catch {
    return false;
  }
}

interface FirebaseAuthContextValue {
  user: User | null;
  adminProfile: AdminUserRecord | null;
  role: AdminRole | null;
  isAuthorizedAdmin: boolean;
  authReady: boolean;
  verifyingAccess: boolean;
  authBusy: boolean;
  authError: string | null;
  clearAuthError: () => void;
  signInWithGoogle: () => Promise<boolean>;
  signInWithEmailPassword: (email: string, password: string) => Promise<boolean>;
  sendAdminPasswordReset: (email: string) => Promise<void>;
  resendVerificationEmail: () => Promise<void>;
  verifyEmailWithCode: (linkOrCode: string) => Promise<boolean>;
  logout: () => Promise<void>;
  refreshAdminProfile: () => Promise<boolean>;
}

const FirebaseAuthContext = createContext<FirebaseAuthContextValue | null>(null);

export function FirebaseAuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [adminProfile, setAdminProfile] = useState<AdminUserRecord | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [verifyingAccess, setVerifyingAccess] = useState(true);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [, setUserRevision] = useState(0);

  // Deduplicates concurrent verification calls (e.g. signInWithPopup + onAuthStateChanged firing together)
  // and prevents stale lookups from overwriting a newer account state.
  const requestSeqRef = useRef(0);
  const activeUidRef = useRef<string | null>(null);
  const inFlightRef = useRef<{
    uid: string;
    requestId: number;
    promise: Promise<AdminUserRecord | null>;
  } | null>(null);

  const resolveAdminAccess = useCallback(
    async (
      firebaseUser: User | null,
      options?: { force?: boolean }
    ): Promise<AdminUserRecord | null> => {
      if (!firebaseUser) {
        requestSeqRef.current += 1;
        activeUidRef.current = null;
        inFlightRef.current = null;
        setAdminProfile(null);
        setVerifyingAccess(false);
        return null;
      }

      // If verification for this exact UID is already running, share it instead of racing or cancelling.
      if (!options?.force && inFlightRef.current && inFlightRef.current.uid === firebaseUser.uid) {
        return inFlightRef.current.promise;
      }

      const requestId = ++requestSeqRef.current;
      const switchingAccount = activeUidRef.current !== firebaseUser.uid;
      activeUidRef.current = firebaseUser.uid;

      if (switchingAccount) {
        setAdminProfile(null);
        setVerifyingAccess(true);
      }

      const task = (async (): Promise<AdminUserRecord | null> => {
        if (!firebaseUser.email || !firebaseUser.emailVerified) {
          if (requestId === requestSeqRef.current) {
            setAdminProfile(null);
            setAuthError(
              'Your email address must be verified before accessing the StudPal Admin Dashboard.'
            );
            setVerifyingAccess(false);
          }
          return null;
        }

        const adminRef = doc(db, 'admins', firebaseUser.uid);
        const isBootstrapOwner =
          firebaseUser.email.trim().toLowerCase() ===
          firebaseProjectMeta.bootstrapSuperAdminEmail.trim().toLowerCase();

        try {
          // Ensure the Firebase Auth ID token is fresh before Firestore evaluates security rules.
          await firebaseUser.getIdToken(Boolean(options?.force));

          const snap = await getDoc(adminRef);
          if (requestId !== requestSeqRef.current) {
            return null;
          }

          if (snap.exists()) {
            const mapped = parseAdminDocStrict(
              firebaseUser.uid,
              firebaseUser.email,
              snap.data() as Record<string, unknown>
            );

            if (isBootstrapOwner && (!mapped || mapped.role !== 'super_admin' || mapped.status !== 'active')) {
              const displayName = (
                mapped?.displayName ||
                firebaseUser.displayName ||
                'StudPal Super Admin'
              )
                .trim()
                .slice(0, 120);
              await setDoc(
                adminRef,
                {
                  uid: firebaseUser.uid,
                  email: firebaseUser.email,
                  displayName,
                  role: 'super_admin',
                  status: 'active',
                  createdAt: snap.data()?.createdAt || serverTimestamp(),
                  updatedAt: serverTimestamp(),
                  lastLoginAt: serverTimestamp(),
                },
                { merge: true }
              );

              if (requestId !== requestSeqRef.current) {
                return null;
              }

              const restoredProfile: AdminUserRecord = {
                uid: firebaseUser.uid,
                email: firebaseUser.email,
                displayName,
                role: 'super_admin',
                status: 'active',
                createdAt: mapped?.createdAt || new Date().toISOString(),
                updatedAt: new Date().toISOString(),
                lastLoginAt: new Date().toISOString(),
              };
              recordAdminLoginAuditOnce(restoredProfile);
              setAdminProfile(restoredProfile);
              setAuthError(null);
              setVerifyingAccess(false);
              return restoredProfile;
            }

            if (!mapped) {
              setAdminProfile(null);
              setAuthError(
                'Administrator record is invalid or does not match your verified account.'
              );
              setVerifyingAccess(false);
              return null;
            }

            if (mapped.status !== 'active') {
              setAdminProfile(mapped);
              setAuthError(
                'This administrator account is currently suspended. Contact a Super Admin.'
              );
              setVerifyingAccess(false);
              return mapped;
            }

            // Refresh lastLoginAt cleanly without altering privileged fields
            void updateDoc(adminRef, {
              lastLoginAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            }).catch(() => {
              // Non-fatal if offline/rate-limited
            });
            recordAdminLoginAuditOnce(mapped);

            setAdminProfile(mapped);
            setAuthError(null);
            setVerifyingAccess(false);
            return mapped;
          }

          if (isBootstrapOwner) {
            const displayName = (firebaseUser.displayName || 'StudPal Super Admin')
              .trim()
              .slice(0, 120);
            await setDoc(adminRef, {
              uid: firebaseUser.uid,
              email: firebaseUser.email,
              displayName,
              role: 'super_admin',
              status: 'active',
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
              lastLoginAt: serverTimestamp(),
            });

            if (requestId !== requestSeqRef.current) {
              return null;
            }

            const nowIso = new Date().toISOString();
            const createdProfile: AdminUserRecord = {
              uid: firebaseUser.uid,
              email: firebaseUser.email,
              displayName,
              role: 'super_admin',
              status: 'active',
              createdAt: nowIso,
              updatedAt: nowIso,
              lastLoginAt: nowIso,
            };
            recordAdminLoginAuditOnce(createdProfile);
            setAdminProfile(createdProfile);
            setAuthError(null);
            setVerifyingAccess(false);
            return createdProfile;
          }

          // Authenticated Firebase user without an authorized /admins/{uid} record
          setAdminProfile(null);
          setAuthError(
            'This account is not authorized as a StudPal administrator. Administrator access must be assigned by a Super Admin.'
          );
          setVerifyingAccess(false);
          return null;
        } catch (error) {
          if (requestId === requestSeqRef.current) {
            setAdminProfile(null);
            setAuthError(
              formatFirebaseError(error, 'Unable to verify administrator authorization.')
            );
            setVerifyingAccess(false);
          }
          return null;
        } finally {
          if (inFlightRef.current?.requestId === requestId) {
            inFlightRef.current = null;
          }
        }
      })();

      inFlightRef.current = { uid: firebaseUser.uid, requestId, promise: task };
      return task;
    },
    []
  );

  useEffect(() => {
    let active = true;
    consumeRedirectPending();

    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      if (!active) return;
      setUser(nextUser);
      if (nextUser) {
        await resolveAdminAccess(nextUser);
      } else {
        requestSeqRef.current += 1;
        activeUidRef.current = null;
        inFlightRef.current = null;
        setAdminProfile(null);
        setVerifyingAccess(false);
      }
      setAuthReady(true);
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, [resolveAdminAccess]);

  const signInWithGoogle = useCallback(async (): Promise<boolean> => {
    setAuthBusy(true);
    setAuthError(null);
    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });
      const credential = await signInWithPopup(auth, provider, browserPopupRedirectResolver);
      setUser(credential.user);
      const resolved = await resolveAdminAccess(credential.user);
      return Boolean(resolved && resolved.status === 'active');
    } catch (error) {
      setAuthError(formatFirebaseError(error, 'Google sign-in failed.'));
      return false;
    } finally {
      setAuthBusy(false);
    }
  }, [resolveAdminAccess]);

  const signInWithEmailPassword = useCallback(
    async (email: string, password: string): Promise<boolean> => {
      setAuthBusy(true);
      setAuthError(null);
      try {
        const credential = await signInWithEmailAndPassword(auth, email.trim(), password);
        setUser(credential.user);
        const resolved = await resolveAdminAccess(credential.user);
        return Boolean(resolved && resolved.status === 'active');
      } catch (error) {
        setAuthError(formatFirebaseError(error, 'Email sign-in failed.'));
        return false;
      } finally {
        setAuthBusy(false);
      }
    },
    [resolveAdminAccess]
  );

  const sendAdminPasswordReset = useCallback(async (email: string): Promise<void> => {
    setAuthBusy(true);
    setAuthError(null);
    try {
      try {
        await sendPasswordResetEmail(auth, email.trim(), getAdminActionCodeSettings());
      } catch (innerErr) {
        const innerCode = (innerErr as { code?: string } | null)?.code || '';
        if (
          innerCode === 'auth/unauthorized-continue-uri' ||
          innerCode === 'auth/invalid-continue-uri'
        ) {
          await sendPasswordResetEmail(auth, email.trim());
        } else {
          throw innerErr;
        }
      }
    } catch (error) {
      const message = formatFirebaseError(error, 'Unable to send password reset email.');
      setAuthError(message);
      throw new Error(message);
    } finally {
      setAuthBusy(false);
    }
  }, []);

  const resendVerificationEmail = useCallback(async (): Promise<void> => {
    if (!auth.currentUser) {
      throw new Error('No signed-in account found.');
    }
    setAuthBusy(true);
    setAuthError(null);
    try {
      try {
        await sendEmailVerification(auth.currentUser, getAdminActionCodeSettings());
      } catch (innerErr) {
        const innerCode = (innerErr as { code?: string } | null)?.code || '';
        if (
          innerCode === 'auth/unauthorized-continue-uri' ||
          innerCode === 'auth/invalid-continue-uri'
        ) {
          await sendEmailVerification(auth.currentUser);
        } else {
          throw innerErr;
        }
      }
    } catch (error) {
      const message = formatFirebaseError(error, 'Unable to send verification email.');
      setAuthError(message);
      throw new Error(message);
    } finally {
      setAuthBusy(false);
    }
  }, []);

  const verifyEmailWithCode = useCallback(
    async (linkOrCode: string): Promise<boolean> => {
      const code = extractVerificationCode(linkOrCode);
      if (!code) {
        const msg =
          'Paste the full verification link from your email (right-click the link in your email → Copy link address) or the oobCode value.';
        setAuthError(msg);
        throw new Error(msg);
      }

      setAuthBusy(true);
      setAuthError(null);
      try {
        await applyActionCode(auth, code);
        if (auth.currentUser) {
          await auth.currentUser.reload();
          await auth.currentUser.getIdToken(true);
          setUser(auth.currentUser);
          setUserRevision((rev) => rev + 1);
          const resolved = await resolveAdminAccess(auth.currentUser, { force: true });
          return Boolean(resolved && resolved.status === 'active');
        }
        return true;
      } catch (error) {
        const message = formatFirebaseError(error, 'Unable to verify email with that link.');
        setAuthError(message);
        throw new Error(message);
      } finally {
        setAuthBusy(false);
      }
    },
    [resolveAdminAccess]
  );

  const logout = useCallback(async (): Promise<void> => {
    setAuthBusy(true);
    try {
      const uid = activeUidRef.current;
      if (uid && typeof window !== 'undefined') {
        try {
          window.sessionStorage.removeItem(`${LOGIN_LOGGED_SESSION_PREFIX}${uid}`);
        } catch {
          // Ignore storage restrictions
        }
      }
      requestSeqRef.current += 1;
      activeUidRef.current = null;
      inFlightRef.current = null;
      await signOut(auth);
      setUser(null);
      setAdminProfile(null);
      setAuthError(null);
      setVerifyingAccess(false);
    } finally {
      setAuthBusy(false);
    }
  }, []);

  const refreshAdminProfile = useCallback(async (): Promise<boolean> => {
    if (!auth.currentUser) return false;
    setAuthBusy(true);
    setAuthError(null);
    try {
      await auth.currentUser.reload();
      await auth.currentUser.getIdToken(true);
      setUser(auth.currentUser);
      setUserRevision((rev) => rev + 1);
      const resolved = await resolveAdminAccess(auth.currentUser, { force: true });
      return Boolean(resolved && resolved.status === 'active');
    } catch (error) {
      setAuthError(formatFirebaseError(error, 'Unable to refresh administrator session.'));
      return false;
    } finally {
      setAuthBusy(false);
    }
  }, [resolveAdminAccess]);

  const accessDecision = evaluateAdminAccess({
    authReady,
    verifyingAccess,
    user: user
      ? { uid: user.uid, email: user.email, emailVerified: user.emailVerified }
      : null,
    adminProfile,
  });

  const isAuthorizedAdmin = accessDecision === 'authorized';

  return (
    <FirebaseAuthContext.Provider
      value={{
        user,
        adminProfile,
        role: isAuthorizedAdmin && adminProfile ? adminProfile.role : null,
        isAuthorizedAdmin,
        authReady,
        verifyingAccess,
        authBusy,
        authError,
        clearAuthError: () => setAuthError(null),
        signInWithGoogle,
        signInWithEmailPassword,
        sendAdminPasswordReset,
        resendVerificationEmail,
        verifyEmailWithCode,
        logout,
        refreshAdminProfile,
      }}
    >
      {children}
    </FirebaseAuthContext.Provider>
  );
}

export function useFirebaseAuth(): FirebaseAuthContextValue {
  const ctx = useContext(FirebaseAuthContext);
  if (!ctx) {
    throw new Error('useFirebaseAuth must be used inside FirebaseAuthProvider.');
  }
  return ctx;
}
