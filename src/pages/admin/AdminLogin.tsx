import React, { useEffect, useState } from 'react';
import { Link, Navigate, useLocation, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  KeyRound,
  Link2,
  Loader2,
  Lock,
} from 'lucide-react';
import { useFirebaseAuth } from '../../firebase/authContext';
import { OFFICIAL_ASSETS } from '../../config/site';
import { useAdminNoIndexMeta } from '../../components/admin/AdminGuard';
import { sanitizeAdminRedirect } from '../../components/admin/adminAuthPolicy';

export function AdminLogin() {
  useAdminNoIndexMeta('Sign In');
  const {
    user,
    isAuthorizedAdmin,
    authReady,
    verifyingAccess,
    authBusy,
    authError,
    clearAuthError,
    signInWithGoogle,
    signInWithEmailPassword,
    sendAdminPasswordReset,
    resendVerificationEmail,
    verifyEmailWithCode,
    refreshAdminProfile,
    logout,
  } = useFirebaseAuth();

  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const redirectTarget = sanitizeAdminRedirect(
    (location.state as { from?: string } | null)?.from
  );

  const [showResetMode, setShowResetMode] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [verificationLinkInput, setVerificationLinkInput] = useState('');
  const [verifyingCode, setVerifyingCode] = useState(false);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const [localError, setLocalError] = useState<string | null>(null);

  // Automatically apply ?mode=verifyEmail&oobCode=... if the user arrives directly from a link
  useEffect(() => {
    const mode = searchParams.get('mode');
    const oobCode = searchParams.get('oobCode');
    if (mode !== 'verifyEmail' || !oobCode) return;

    let cancelled = false;
    setVerifyingCode(true);
    setLocalError(null);
    setStatusNotice(null);

    void verifyEmailWithCode(oobCode)
      .then((authorized) => {
        if (cancelled) return;
        const nextParams = new URLSearchParams(searchParams);
        nextParams.delete('mode');
        nextParams.delete('oobCode');
        nextParams.delete('apiKey');
        nextParams.delete('lang');
        setSearchParams(nextParams, { replace: true });
        if (!authorized) {
          setStatusNotice(
            'Your email address has been verified. Sign in below to continue to the admin portal.'
          );
        }
      })
      .catch(() => {
        // Error surfaced in authError
      })
      .finally(() => {
        if (!cancelled) setVerifyingCode(false);
      });

    return () => {
      cancelled = true;
    };
  }, [searchParams, setSearchParams, verifyEmailWithCode]);

  if (authReady && !verifyingAccess && isAuthorizedAdmin) {
    return <Navigate to={redirectTarget} replace />;
  }

  const handleResendVerification = async () => {
    setLocalError(null);
    setStatusNotice(null);
    try {
      await resendVerificationEmail();
      setStatusNotice(
        `Verification email sent to ${user?.email || 'your account'}. Open the link in your inbox (or copy and paste it below), then click "I've verified — continue".`
      );
    } catch {
      // Error surfaced in authError
    }
  };

  const handleRecheckVerification = async () => {
    setLocalError(null);
    setStatusNotice(null);
    const authorized = await refreshAdminProfile();
    if (!authorized && user && !user.emailVerified) {
      setLocalError(
        'Your email is still marked as unverified. If clicking the link in your email times out, right-click the link → Copy link address and paste it below.'
      );
    }
  };

  const handleVerifyFromLink = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!verificationLinkInput.trim()) {
      setLocalError('Paste the verification link from your email first.');
      return;
    }
    setLocalError(null);
    setStatusNotice(null);
    setVerifyingCode(true);
    try {
      const authorized = await verifyEmailWithCode(verificationLinkInput.trim());
      setVerificationLinkInput('');
      if (!authorized) {
        setStatusNotice(
          'Email verified! Refreshing your administrator access...'
        );
      }
    } catch {
      // Error surfaced in authError
    } finally {
      setVerifyingCode(false);
    }
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    setStatusNotice(null);
    clearAuthError();

    if (!email.trim()) {
      setLocalError('Enter your administrator email address.');
      return;
    }

    if (showResetMode) {
      try {
        await sendAdminPasswordReset(email.trim());
        setStatusNotice(
          'If an Email/Password administrator account exists for that address, a password reset link has been sent.'
        );
      } catch {
        // Error surfaced in authError
      }
      return;
    }

    if (!password) {
      setLocalError('Enter your password.');
      return;
    }

    await signInWithEmailPassword(email.trim(), password);
  };

  const displayError = localError || authError;

  return (
    <div className="min-h-screen bg-[#F7F9FC] flex flex-col justify-between p-5 sm:p-8">
      <div className="max-w-md w-full mx-auto pt-4">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#525866] hover:text-[#2D62FF] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Back to StudPal Website</span>
        </Link>
      </div>

      <main className="w-full max-w-md mx-auto my-8">
        <div className="rounded-xl bg-white border border-[#E8ECF4] p-7 sm:p-9 shadow-[0_20px_50px_-24px_rgba(11,11,15,0.08)] space-y-6">
          <div className="space-y-3 text-center">
            <div className="mx-auto w-12 h-12 rounded-xl bg-[#F5F8FF] border border-[#E8ECF4] flex items-center justify-center p-2">
              <img
                src={OFFICIAL_ASSETS.myloMascot.src}
                alt="StudPal"
                width={32}
                height={32}
                className="w-8 h-8 object-contain"
              />
            </div>
            <div className="space-y-1">
              <h1 className="font-display text-2xl font-bold text-[#0B0B0F]">
                StudPal Admin
              </h1>
              <p className="text-sm text-[#525866]">
                Sign in with an authorized administrator account.
              </p>
            </div>
          </div>

          {displayError && (
            <div
              role="alert"
              className="rounded-xl bg-red-50 border border-red-200 p-3.5 flex items-start gap-2.5 text-xs text-red-800 leading-relaxed"
            >
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" aria-hidden="true" />
              <div className="space-y-2 flex-1">
                <p>{displayError}</p>
                {user && !isAuthorizedAdmin && (
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 pt-0.5">
                    {!user.emailVerified && (
                      <>
                        <button
                          type="button"
                          disabled={authBusy || verifyingCode}
                          onClick={() => void handleResendVerification()}
                          className="font-semibold underline text-red-900 hover:text-red-700 disabled:opacity-50 cursor-pointer"
                        >
                          Send verification email
                        </button>
                        <button
                          type="button"
                          disabled={authBusy || verifyingCode}
                          onClick={() => void handleRecheckVerification()}
                          className="font-semibold underline text-[#2D62FF] hover:text-[#1E50E8] disabled:opacity-50 cursor-pointer"
                        >
                          I&apos;ve verified — continue
                        </button>
                      </>
                    )}
                    <button
                      type="button"
                      disabled={authBusy || verifyingCode}
                      onClick={() => void logout()}
                      className="font-semibold underline text-red-900 hover:text-red-700 disabled:opacity-50 cursor-pointer"
                    >
                      Sign out ({user.email})
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {statusNotice && (
            <div
              role="status"
              className="rounded-xl bg-[#F5F8FF] border border-[#2D62FF]/25 p-3.5 flex items-start gap-2.5 text-xs text-[#0B0B0F] leading-relaxed"
            >
              <CheckCircle2 className="w-4 h-4 text-[#2D62FF] shrink-0 mt-0.5" aria-hidden="true" />
              <p>{statusNotice}</p>
            </div>
          )}

          {user && !isAuthorizedAdmin && !user.emailVerified && (
            <form
              onSubmit={handleVerifyFromLink}
              className="rounded-xl bg-[#F7F9FC] border border-[#E8ECF4] p-3.5 space-y-2.5"
            >
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#0B0B0F]">
                <Link2 className="w-3.5 h-3.5 text-[#2D62FF]" aria-hidden="true" />
                <span>Link won&apos;t open? Verify directly here</span>
              </div>
              <p className="text-[11px] text-[#525866] leading-relaxed">
                Right-click the verification link in your email, choose{' '}
                <span className="font-semibold text-[#0B0B0F]">Copy link address</span>, and paste
                it below:
              </p>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={verificationLinkInput}
                  onChange={(e) => setVerificationLinkInput(e.target.value)}
                  placeholder="Paste verification link or oobCode..."
                  aria-label="Verification link or code"
                  className="flex-1 min-w-0 px-3 py-2 rounded-lg border border-[#DCE3F0] bg-white text-xs text-[#0B0B0F] placeholder:text-[#8F95A5] focus:outline-none focus:border-[#2D62FF] focus:ring-2 focus:ring-[#2D62FF]/15"
                />
                <button
                  type="submit"
                  disabled={authBusy || verifyingCode || !verificationLinkInput.trim()}
                  className="shrink-0 inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#2D62FF] text-white text-xs font-semibold hover:bg-[#1E50E8] disabled:opacity-50 transition-colors cursor-pointer"
                >
                  {verifyingCode ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                  ) : (
                    <span>Verify</span>
                  )}
                </button>
              </div>
            </form>
          )}

          {!showResetMode && (
            <div className="space-y-4">
              <button
                type="button"
                disabled={authBusy}
                onClick={() => {
                  setLocalError(null);
                  setStatusNotice(null);
                  clearAuthError();
                  void signInWithGoogle();
                }}
                className="w-full inline-flex items-center justify-center gap-2.5 px-5 py-3 rounded-xl border border-[#DCE3F0] bg-white text-sm font-semibold text-[#0B0B0F] hover:border-[#2D62FF]/40 hover:bg-[#F5F8FF] disabled:opacity-60 transition-colors cursor-pointer"
              >
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#4285F4"
                    d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.37 24 12 24Z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.37 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                  />
                </svg>
                <span>Continue with Google</span>
              </button>

              <div className="relative flex items-center">
                <div className="flex-grow border-t border-[#E8ECF4]" />
                <span className="px-3 text-[11px] font-medium text-[#8F95A5]">
                  or sign in with email
                </span>
                <div className="flex-grow border-t border-[#E8ECF4]" />
              </div>
            </div>
          )}

          <form onSubmit={handleEmailSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="admin-login-email"
                className="block text-xs font-semibold text-[#0B0B0F]"
              >
                Administrator Email
              </label>
              <input
                id="admin-login-email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="studpalappofficial@gmail.com"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8ECF4] bg-[#FAFBFE] text-sm text-[#0B0B0F] focus:bg-white focus:outline-none focus:border-[#2D62FF] focus:ring-2 focus:ring-[#2D62FF]/15"
              />
            </div>

            {!showResetMode && (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="admin-login-password"
                    className="block text-xs font-semibold text-[#0B0B0F]"
                  >
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setShowResetMode(true);
                      setLocalError(null);
                      setStatusNotice(null);
                    }}
                    className="text-xs font-medium text-[#2D62FF] hover:underline cursor-pointer"
                  >
                    Forgot password?
                  </button>
                </div>
                <input
                  id="admin-login-password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8ECF4] bg-[#FAFBFE] text-sm text-[#0B0B0F] focus:bg-white focus:outline-none focus:border-[#2D62FF] focus:ring-2 focus:ring-[#2D62FF]/15"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={authBusy}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#2D62FF] text-white text-sm font-semibold hover:bg-[#1E50E8] disabled:opacity-60 transition-colors cursor-pointer shadow-sm"
            >
              {authBusy ? (
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              ) : showResetMode ? (
                <KeyRound className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Lock className="w-4 h-4" aria-hidden="true" />
              )}
              <span>{showResetMode ? 'Send Password Reset Email' : 'Sign In'}</span>
            </button>

            {showResetMode && (
              <button
                type="button"
                onClick={() => {
                  setShowResetMode(false);
                  setLocalError(null);
                  setStatusNotice(null);
                }}
                className="w-full text-center text-xs font-medium text-[#2D62FF] hover:underline cursor-pointer"
              >
                Back to password sign in
              </button>
            )}
          </form>

          <div className="pt-3 border-t border-[#E8ECF4] text-center">
            <p className="text-[11px] text-[#8F95A5] leading-relaxed">
              Protected by Firebase Authentication and Firestore Role-Based Access Control.
              Public sign-up is disabled.
            </p>
          </div>
        </div>
      </main>

      <footer className="text-center text-xs text-[#8F95A5] pb-2">
        StudPal Content &amp; Operations Platform
      </footer>
    </div>
  );
}

export default AdminLogin;
