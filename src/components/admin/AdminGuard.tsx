import React, { useEffect, useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Link2,
  Loader2,
  LogOut,
  Mail,
  MailCheck,
  RefreshCw,
  ShieldAlert,
} from 'lucide-react';
import { useFirebaseAuth } from '../../firebase/authContext';
import type { AdminRole } from '../../firebase/types';
import { ROLE_LABELS } from '../../firebase/types';
import { OFFICIAL_ASSETS } from '../../config/site';
import { evaluateAdminAccess } from './adminAuthPolicy';
import { ADMIN_BASE_PATH, ADMIN_DASHBOARD_PATH } from './adminNavigation';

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
    clearAuthError,
    resendVerificationEmail,
    verifyEmailWithCode,
    refreshAdminProfile,
    logout,
  } = useFirebaseAuth();
  const [verificationSent, setVerificationSent] = useState(false);
  const [resending, setResending] = useState(false);
  const [rechecking, setRechecking] = useState(false);
  const [verifyingCode, setVerifyingCode] = useState(false);
  const [pastedLink, setPastedLink] = useState('');
  const [recheckNotice, setRecheckNotice] = useState<string | null>(null);
  const location = useLocation();

  useAdminNoIndexMeta('Admin Office');

  // Auto-apply ?mode=verifyEmail&oobCode=... if the user arrives directly from a verification link
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(location.search);
    const mode = params.get('mode');
    const oobCode = params.get('oobCode');
    if (mode === 'verifyEmail' && oobCode && user && !user.emailVerified) {
      setVerifyingCode(true);
      void verifyEmailWithCode(oobCode)
        .catch(() => {
          // Error surfaced via authError
        })
        .finally(() => {
          setVerifyingCode(false);
          const cleanUrl = `${window.location.pathname}`;
          window.history.replaceState({}, '', cleanUrl);
        });
    }
  }, [location.search, user, verifyEmailWithCode]);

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
        <div className="w-full max-w-sm rounded-2xl bg-white border border-[#E5EAF2] p-8 shadow-[0_20px_50px_-24px_rgba(11,11,15,0.08)] flex flex-col items-center gap-4 text-center">
          <div className="w-11 h-11 rounded-xl bg-[#F5F8FF] border border-[#E8ECF4] flex items-center justify-center">
            <Loader2 className="w-5 h-5 text-[#2D62FF] animate-spin" aria-hidden="true" />
          </div>
          <div className="space-y-1">
            <p className="font-display text-sm font-bold text-[#0B0B0F]">
              Verifying administrator session
            </p>
            <p className="text-xs text-[#8F95A5]">
              Checking credentials and Firestore role permissions...
            </p>
          </div>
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
    const needsEmailVerification = Boolean(user && !user.emailVerified);
    const accountEmail = user?.email || 'Unverified account';

    const handleSendVerification = async () => {
      setRecheckNotice(null);
      clearAuthError();
      setResending(true);
      try {
        await resendVerificationEmail();
        setVerificationSent(true);
      } catch {
        // Error surfaced in authError
      } finally {
        setResending(false);
      }
    };

    const handleRecheck = async () => {
      setRecheckNotice(null);
      clearAuthError();
      setRechecking(true);
      try {
        const ok = await refreshAdminProfile();
        if (!ok && user && !user.emailVerified) {
          setRecheckNotice(
            'Firebase still reports this email as unverified. If the email link times out on your network, copy the link from your inbox and paste it below to verify directly inside StudPal.'
          );
        }
      } finally {
        setRechecking(false);
      }
    };

    const handleVerifyPastedLink = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!pastedLink.trim()) return;
      setRecheckNotice(null);
      clearAuthError();
      setVerifyingCode(true);
      try {
        await verifyEmailWithCode(pastedLink);
        setPastedLink('');
      } catch {
        // Error surfaced in authError
      } finally {
        setVerifyingCode(false);
      }
    };

    const busy = authBusy || rechecking || resending || verifyingCode;

    return (
      <div className="min-h-screen bg-[#F7F9FC] flex flex-col justify-between p-5 sm:p-8">
        {/* Top Utility Navigation */}
        <div className="max-w-[480px] w-full mx-auto pt-2 flex items-center justify-between gap-4">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#525866] hover:text-[#2D62FF] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Back to StudPal</span>
          </Link>
          <span className="text-[11px] font-medium text-[#8F95A5]">Admin Office</span>
        </div>

        {/* Main Card */}
        <main className="w-full max-w-[480px] mx-auto my-8">
          <div className="rounded-2xl bg-white border border-[#E5EAF2] shadow-[0_24px_60px_-24px_rgba(11,11,15,0.10)] overflow-hidden">
            {/* Subtle Brand Top Accent */}
            <div
              className={`h-1 w-full ${
                needsEmailVerification ? 'bg-[#2D62FF]' : 'bg-[#DC2626]'
              }`}
              aria-hidden="true"
            />

            <div className="p-7 sm:p-9 space-y-6">
              {/* Brand Mark & Heading */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-10 h-10 rounded-xl bg-[#F5F8FF] border border-[#E8ECF4] flex items-center justify-center p-1.5">
                      <img
                        src={OFFICIAL_ASSETS.myloMascot.src}
                        alt="StudPal"
                        width={28}
                        height={28}
                        className="w-7 h-7 object-contain"
                      />
                    </div>
                    <div className="leading-tight">
                      <span className="font-display text-sm font-bold text-[#0B0B0F] block">
                        StudPal
                      </span>
                      <span className="text-[11px] text-[#8F95A5] block">Admin Console</span>
                    </div>
                  </div>

                  <div
                    className={`w-9 h-9 rounded-xl border flex items-center justify-center ${
                      needsEmailVerification
                        ? 'bg-[#F5F8FF] border-[#2D62FF]/20 text-[#2D62FF]'
                        : 'bg-red-50 border-red-200/70 text-[#DC2626]'
                    }`}
                  >
                    {needsEmailVerification ? (
                      <MailCheck className="w-4 h-4" aria-hidden="true" />
                    ) : (
                      <ShieldAlert className="w-4 h-4" aria-hidden="true" />
                    )}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <h1 className="font-display text-[22px] font-bold text-[#0B0B0F] tracking-tight leading-snug">
                    {needsEmailVerification
                      ? 'Verify your email to continue'
                      : 'Administrator access required'}
                  </h1>
                  <p className="text-sm text-[#525866] leading-relaxed">
                    {needsEmailVerification
                      ? 'Firestore security rules require a verified email address before opening StudPal Admin Office.'
                      : authError ||
                        'Your signed-in account does not have active StudPal administrator permissions.'}
                  </p>
                </div>
              </div>

              {/* Signed-In Account Summary */}
              <div className="rounded-xl bg-[#F7F9FC] border border-[#E8ECF4] px-4 py-3.5 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-8 h-8 rounded-lg bg-white border border-[#E8ECF4] flex items-center justify-center text-[#525866] shrink-0">
                    <Mail className="w-4 h-4" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[11px] font-medium text-[#8F95A5]">Signed-in account</p>
                    <p className="text-xs font-semibold text-[#0B0B0F] truncate">
                      {accountEmail}
                    </p>
                  </div>
                </div>
                <span
                  className={`text-[11px] font-semibold shrink-0 ${
                    needsEmailVerification ? 'text-[#D97706]' : 'text-[#DC2626]'
                  }`}
                >
                  {needsEmailVerification ? 'Unverified' : 'Restricted'}
                </span>
              </div>

              {/* Inline Status / Error Feedback */}
              {verificationSent && (
                <div
                  role="status"
                  className="rounded-xl bg-[#F5F8FF] border border-[#2D62FF]/20 px-4 py-3.5 flex items-start gap-2.5 text-xs text-[#0B0B0F] leading-relaxed"
                >
                  <CheckCircle2
                    className="w-4 h-4 text-[#2D62FF] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div className="space-y-0.5">
                    <p className="font-semibold text-[#0B0B0F]">Verification email sent</p>
                    <p className="text-[#525866]">
                      Check <span className="font-medium text-[#0B0B0F]">{accountEmail}</span>{' '}
                      (including spam). Click the link — or if your network blocks{' '}
                      <span className="font-mono">firebaseapp.com</span>, copy the link and paste
                      it below.
                    </p>
                  </div>
                </div>
              )}

              {needsEmailVerification && (recheckNotice || authError) && (
                <div
                  role="alert"
                  className="rounded-xl bg-amber-50/80 border border-amber-200 px-4 py-3 flex items-start gap-2.5 text-xs text-amber-950 leading-relaxed"
                >
                  <AlertCircle
                    className="w-4 h-4 text-[#D97706] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <span>{recheckNotice || authError}</span>
                </div>
              )}

              {/* Primary & Secondary Actions */}
              {needsEmailVerification ? (
                <div className="space-y-4">
                  <div className="space-y-2.5">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() =>
                        void (verificationSent ? handleRecheck() : handleSendVerification())
                      }
                      className="w-full h-11 inline-flex items-center justify-center gap-2 px-4 rounded-xl bg-[#2D62FF] text-white text-sm font-semibold hover:bg-[#1E50E8] active:scale-[0.99] disabled:opacity-60 transition-all cursor-pointer shadow-[0_6px_18px_-6px_rgba(45,98,255,0.55)] whitespace-nowrap"
                    >
                      {rechecking || resending ? (
                        <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                      ) : verificationSent ? (
                        <RefreshCw className="w-4 h-4" aria-hidden="true" />
                      ) : (
                        <MailCheck className="w-4 h-4" aria-hidden="true" />
                      )}
                      <span>
                        {verificationSent ? 'Re-check Access' : 'Send Verification Email'}
                      </span>
                    </button>

                    <button
                      type="button"
                      disabled={busy}
                      onClick={() =>
                        void (verificationSent ? handleSendVerification() : handleRecheck())
                      }
                      className="w-full h-11 inline-flex items-center justify-center gap-2 px-4 rounded-xl border border-[#E5EAF2] bg-white text-sm font-semibold text-[#0B0B0F] hover:border-[#2D62FF]/40 hover:bg-[#F5F8FF] hover:text-[#2D62FF] disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      {verificationSent ? (
                        <>
                          <MailCheck className="w-4 h-4" aria-hidden="true" />
                          <span>Resend Verification Email</span>
                        </>
                      ) : (
                        <>
                          <RefreshCw className="w-4 h-4" aria-hidden="true" />
                          <span>I&apos;ve Verified — Re-check Access</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* Direct In-App Verification (bypasses blocked firebaseapp.com ISP routes) */}
                  <form
                    onSubmit={handleVerifyPastedLink}
                    className="rounded-xl bg-[#F7F9FC] border border-[#E8ECF4] p-4 space-y-2.5"
                  >
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#0B0B0F]">
                      <Link2 className="w-3.5 h-3.5 text-[#2D62FF]" aria-hidden="true" />
                      <label htmlFor="verify-link-input">
                        Link won&apos;t open? Verify directly here
                      </label>
                    </div>
                    <p className="text-[11px] text-[#525866] leading-relaxed">
                      Right-click the verification link in your inbox, choose{' '}
                      <span className="font-medium text-[#0B0B0F]">Copy link address</span>, and
                      paste it below to verify without opening{' '}
                      <span className="font-mono">firebaseapp.com</span>.
                    </p>
                    <div className="flex gap-2">
                      <input
                        id="verify-link-input"
                        type="text"
                        value={pastedLink}
                        onChange={(e) => setPastedLink(e.target.value)}
                        placeholder="Paste verification link or oobCode..."
                        className="flex-1 min-w-0 px-3 py-2 rounded-xl border border-[#E5EAF2] bg-white text-xs font-mono text-[#0B0B0F] focus:outline-none focus:border-[#2D62FF] focus:ring-2 focus:ring-[#2D62FF]/15"
                      />
                      <button
                        type="submit"
                        disabled={busy || !pastedLink.trim()}
                        className="px-3.5 py-2 rounded-xl bg-[#0B0B0F] text-white text-xs font-semibold hover:bg-[#1E2028] disabled:opacity-50 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                      >
                        {verifyingCode ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                        ) : (
                          'Verify'
                        )}
                      </button>
                    </div>
                  </form>
                </div>
              ) : (
                <div className="space-y-2.5">
                  <button
                    type="button"
                    disabled={authBusy}
                    onClick={() => void logout()}
                    className="w-full h-11 inline-flex items-center justify-center gap-2 px-4 rounded-xl bg-[#0B0B0F] text-white text-sm font-semibold hover:bg-[#1E2028] disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <LogOut className="w-4 h-4" aria-hidden="true" />
                    <span>Sign Out &amp; Switch Account</span>
                  </button>
                  <Link
                    to="/"
                    className="w-full h-11 inline-flex items-center justify-center px-4 rounded-xl border border-[#E5EAF2] bg-white text-sm font-semibold text-[#525866] hover:text-[#0B0B0F] hover:bg-[#F7F9FC] transition-colors whitespace-nowrap"
                  >
                    Return to StudPal Website
                  </Link>
                </div>
              )}

              {/* Clean Footer Utility Row */}
              <div className="pt-4 border-t border-[#EEF1F6] flex items-center justify-between gap-4 text-xs">
                {needsEmailVerification ? (
                  <>
                    <button
                      type="button"
                      disabled={authBusy}
                      onClick={() => void logout()}
                      className="inline-flex items-center gap-1.5 font-semibold text-[#525866] hover:text-[#0B0B0F] disabled:opacity-50 transition-colors cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Sign out</span>
                    </button>
                    <Link
                      to="/"
                      className="font-medium text-[#8F95A5] hover:text-[#2D62FF] transition-colors"
                    >
                      Return to website
                    </Link>
                  </>
                ) : (
                  <p className="text-[11px] text-[#8F95A5] leading-relaxed">
                    Need administrator access? Ask a StudPal Super Admin to authorize your
                    account in <span className="font-mono">/adminoffice/users</span>.
                  </p>
                )}
              </div>
            </div>
          </div>
        </main>

        <footer className="text-center text-xs text-[#8F95A5] pb-2">
          Protected by Firebase Authentication &amp; Firestore Role-Based Access Control
        </footer>
      </div>
    );
  }

  if (decision === 'forbidden_role') {
    return (
      <div className="rounded-2xl bg-white border border-[#E5EAF2] p-7 sm:p-8 max-w-xl mx-auto my-8 space-y-5 shadow-[0_16px_40px_-24px_rgba(11,11,15,0.08)]">
        <div className="flex items-start gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200/80 text-[#D97706] flex items-center justify-center shrink-0">
            <ShieldAlert className="w-5 h-5" aria-hidden="true" />
          </div>
          <div className="space-y-1">
            <h2 className="font-display text-lg font-bold text-[#0B0B0F]">
              Role Permission Restricted
            </h2>
            <p className="text-sm text-[#525866] leading-relaxed">
              Your current role (
              <span className="font-semibold text-[#0B0B0F]">{ROLE_LABELS[role]}</span>) does not
              include permission to access this module. Contact a Super Admin if your role needs to
              be updated.
            </p>
          </div>
        </div>
        <div className="pt-3 border-t border-[#EEF1F6] flex items-center justify-between gap-3 text-xs">
          {adminProfile && <span className="text-[#8F95A5]">Account: {adminProfile.email}</span>}
          <Link
            to={ADMIN_DASHBOARD_PATH}
            className="font-semibold text-[#2D62FF] hover:underline whitespace-nowrap"
          >
            Back to Dashboard →
          </Link>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
