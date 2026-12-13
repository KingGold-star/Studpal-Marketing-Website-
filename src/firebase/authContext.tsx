import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import {
  GoogleAuthProvider,
  User,
  onIdTokenChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import { auth, db, firebaseProjectMeta } from './config';
import { formatFirebaseError } from './errorHandling';
import type { AdminRole, AdminUserRecord } from './types';
import { evaluateAdminAccess, parseAdminDocStrict } from '../components/admin/adminAuthPolicy';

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
  logout: () => Promise<void>;
  refreshAdminProfile: () => Promise<void>;
}

const FirebaseAuthContext = createContext<FirebaseAuthContextValue | null>(null);

export function FirebaseAuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [adminProfile, setAdminProfile] = useState<AdminUserRecord | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [verifyingAccess, setVerifyingAccess] = useState(true);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // Monotonic sequence prevents stale async Firestore lookups from overwriting a newer auth event.
  const requestSeqRef = useRef(0);

  const resolveAdminAccess = useCallback(
    async (firebaseUser: User | null): Promise<AdminUserRecord | null> => {
      const requestId = ++requestSeqRef.current;

      if (!firebaseUser) {
        setAdminProfile(null);
        setVerifyingAccess(false);
        return null;
      }

      setVerifyingAccess(true);
      // Clear any previous administrator profile immediately before verifying the active session.
      setAdminProfile(null);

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
        firebaseUser.email.toLowerCase() ===
        firebaseProjectMeta.bootstrapSuperAdminEmail.toLowerCase();

      try {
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
          setAuthError(formatFirebaseError(error, 'Unable to verify administrator authorization.'));
          setVerifyingAccess(false);
        }
        return null;
      }
    },
    []
  );

  useEffect(() => {
    let active = true;
    // onIdTokenChanged also reacts to token revocation/expiration, not only sign-in/out.
    const unsubscribe = onIdTokenChanged(auth, async (nextUser) => {
      if (!active) return;
      setUser(nextUser);
      if (nextUser) {
        await resolveAdminAccess(nextUser);
      } else {
        requestSeqRef.current += 1;
        setAdminProfile(null);
        setVerifyingAccess(false);
      }
      if (active) {
        setAuthReady(true);
      }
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
      const credential = await signInWithPopup(auth, provider);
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
      await sendPasswordResetEmail(auth, email.trim());
    } catch (error) {
      const message = formatFirebaseError(error, 'Unable to send password reset email.');
      setAuthError(message);
      throw new Error(message);
    } finally {
      setAuthBusy(false);
    }
  }, []);

  const logout = useCallback(async (): Promise<void> => {
    setAuthBusy(true);
    try {
      requestSeqRef.current += 1;
      await signOut(auth);
      setUser(null);
      setAdminProfile(null);
      setAuthError(null);
      setVerifyingAccess(false);
    } finally {
      setAuthBusy(false);
    }
  }, []);

  const refreshAdminProfile = useCallback(async (): Promise<void> => {
    if (auth.currentUser) {
      await resolveAdminAccess(auth.currentUser);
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
