import React, { useEffect, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { ShieldAlert, Loader2, LogOut, MailCheck, RefreshCw } from 'lucide-react';
import { useFirebaseAuth } from '../../firebase/authContext';
import type { AdminRole } from '../../firebase/types';
import { ROLE_LABELS } from '../../firebase/types';
import { evaluateAdminAccess } from './adminAuthPolicy';
import { ADMIN_BASE_PATH } from './adminNavigation';

interface AdminGuardProps {
  children: React.ReactNode;
  allowedRoles?: readonly AdminRole[];
}

export function useAdminNoIndexMeta(title: string) {
  useEffect(() => {
    document.title = `${title} — StudPal Admin`;
    let robots = document.head.querySelector<HTMLMetaElement>('meta[name="robots"]');
    if (!robots) {
      robots = document.createElement('meta');
      robots.setAttribute('name', 'robots');
      document.head.appendChild(robots);
    }
    robots.setAttribute('content', 'noindex, nofollow');
  }, [title]);
}

export function AdminGuard({ children, allowedRoles }: AdminGuardProps) {
  const {
    user,
    adminProfile,
    role,
    authReady,
    verifyingAccess,
    authBusy,
    authError,
    resendVerificationEmail,
    refreshAdminProfile,
    logout,
  } = useFirebaseAuth();
  const [verificationSent, setVerificationSent] = useState(false);
  const location = useLocation();

  useAdminNoIndexMeta('Admin Office');

  const decision = evaluateAdminAccess({
    authReady,
    verifyingAccess,
    user: user
      ? { uid: user.uid, email: user.email, emailVerified: user.emailVerified }
      : null,
    adminProfile,
    allowedRoles,
  });

  if (decision === 'loading') {
    return (
      <div
        className="min-h-screen bg-[#F7F9FC] flex items-center justify-center p-6"
        aria-busy="true"
      >
        <div className="flex flex-col items-center gap-3 text-center">
          <Loader2 className="w-7 h-7 text-[#2D62FF] animate-spin" aria-hidden="true" />
          <p className="text-sm font-medium text-[#525866]">
            Verifying administrator session...
          </p>
        </div>
      </div>
    );
  }

  if (decision === 'unauthenticated') {
    return (
      <Navigate
        to={`${ADMIN_BASE_PATH}/login`}
        replace
        state={{ from: location.pathname }}
      />
    );
  }

  if (decision === 'unauthorized' || !role) {
    return (
      <div className="min-h-screen bg-[#F7F9FC] flex items-center justify-center p-6">
        <div className="w-full max-w-md rounded-xl bg-white border border-[#E8ECF4] p-8 shadow-sm space-y-5 text-center">
          <div className="mx-auto w-12 h-12 rounded-xl bg-red-50 border border-red-100 flex items-center justify-center text-red-600">
            <ShieldAlert className="w-6 h-6" aria-hidden="true" />
          </div>
          <div className="space-y-2">
            <h1 className="font-display text-xl font-bold text-[#0B0B0F]">
              Administrator Access Required
            </h1>
            <p className="text-sm text-[#525866] leading-relaxed">
              {authError ||
                'Your signed-in account does not have active StudPal administrator permissions.'}
            </p>
            <p className="text-xs font-mono text-[#8F95A5] pt-1 break-all">
              Signed in as: {user?.email || 'Unverified account'}
            </p>
            {verificationSent && (
              <p className="text-xs font-medium text-[#2D62FF] pt-1">
                Verification email sent. Check your inbox, then click Re-check Access.
              </p>
            )}
          </div>
          {user && !user.emailVerified && (
            <div className="flex flex-col sm:flex-row gap-2.5 justify-center">
              <button
                type="button"
                disabled={authBusy}
                onClick={async () => {
                  try {
                    await resendVerificationEmail();
                    setVerificationSent(true);
                  } catch {
                    // Handled by authError
                  }
                }}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#2D62FF] text-white text-sm font-semibold hover:bg-[#1E50E8] disabled:opacity-60 transition-colors cursor-pointer"
              >
                <MailCheck className="w-4 h-4" aria-hidden="true" />
                <span>Send Verification Email</span>
              </button>
              <button
                type="button"
                disabled={authBusy}
                onClick={() => void refreshAdminProfile()}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-[#E8ECF4] bg-white text-sm font-semibold text-[#0B0B0F] hover:bg-[#F5F8FF] disabled:opacity-60 transition-colors cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" aria-hidden="true" />
                <span>Re-check Access</span>
              </button>
            </div>
          )}
          <div className="pt-2 flex flex-col sm:flex-row gap-3 justify-center">
            <button
              type="button"
              disabled={authBusy}
              onClick={() => void logout()}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#0B0B0F] text-white text-sm font-semibold hover:bg-[#1E2028] disabled:opacity-60 transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
            <a
              href="/"
              className="inline-flex items-center justify-center px-4 py-2.5 rounded-xl border border-[#E8ECF4] bg-white text-sm font-semibold text-[#0B0B0F] hover:bg-[#F5F8FF] transition-colors"
            >
              Return to Website
            </a>
          </div>
        </div>
      </div>
    );
  }

  if (decision === 'forbidden_role') {
    return (
      <div className="rounded-xl bg-white border border-[#E8ECF4] p-8 max-w-xl mx-auto my-8 space-y-4">
        <div className="flex items-center gap-3 text-amber-700">
          <ShieldAlert className="w-5 h-5 shrink-0" aria-hidden="true" />
          <h2 className="font-display text-lg font-bold text-[#0B0B0F]">
            Role Permission Restricted
          </h2>
        </div>
        <p className="text-sm text-[#525866] leading-relaxed">
          Your current role (
          <span className="font-semibold text-[#0B0B0F]">{ROLE_LABELS[role]}</span>) does not
          include permission to access this module. Contact a Super Admin if your role needs to be
          updated.
        </p>
        {adminProfile && (
          <p className="text-xs text-[#8F95A5]">Account: {adminProfile.email}</p>
        )}
      </div>
    );
  }

  return <>{children}</>;
}
