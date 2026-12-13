import React, { useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  KeyRound,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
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
    signInWithGoogleRedirect,
    signInWithEmailPassword,
    sendAdminPasswordReset,
    resendVerificationEmail,
    refreshAdminProfile,
    logout,
  } = useFirebaseAuth();

  const location = useLocation();
  const redirectTarget = sanitizeAdminRedirect(
    (location.state as { from?: string } | null)?.from
  );

  const [showEmailForm, setShowEmailForm] = useState(false);
  const [showResetMode, setShowResetMode] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const [localError, setLocalError] = useState<string | null>(null);

  if (authReady && !verifyingAccess && isAuthorizedAdmin) {
    return <Navigate to={redirectTarget} replace />;
  }

  const handleGoogleSignIn = async () => {
    setLocalError(null);
    setStatusNotice(null);
    await signInWithGoogle();
  };

  const handleGoogleRedirectSignIn = async () => {
    setLocalError(null);
    setStatusNotice(null);
    await signInWithGoogleRedirect();
  };

  const handleResendVerification = async () => {
    setLocalError(null);
    setStatusNotice(null);
    try {
      await resendVerificationEmail();
      setStatusNotice(
        `Verification email sent to ${user?.email || 'your account'}. Open the link in your inbox, then click "I've verified — continue".`
      );
    } catch {
      // Error surfaced in authError
    }
  };

  const handleRecheckVerification = async () => {
    setLocalError(null);
    setStatusNotice(null);
    await refreshAdminProfile();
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
                          disabled={authBusy}
                          onClick={() => void handleResendVerification()}
                          className="font-semibold underline text-red-900 hover:text-red-700 disabled:opacity-50 cursor-pointer"
                        >
                          Send verification email
                        </button>
                        <button
                          type="button"
                          disabled={authBusy}
                          onClick={() => void handleRecheckVerification()}
                          className="font-semibold underline text-[#2D62FF] hover:text-[#1E50E8] disabled:opacity-50 cursor-pointer"
                        >
                          I&apos;ve verified — continue
                        </button>
                      </>
                    )}
                    <button
                      type="button"
                      disabled={authBusy}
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

          <div className="space-y-3">
            <button
              type="button"
              disabled={authBusy}
              onClick={handleGoogleSignIn}
              className="w-full inline-flex items-center justify-center gap-2.5 px-5 py-3 rounded-xl bg-[#2D62FF] text-white text-sm font-semibold hover:bg-[#1E50E8] disabled:opacity-60 transition-colors cursor-pointer shadow-sm"
            >
              {authBusy ? (
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              ) : (
                <ShieldCheck className="w-4 h-4" aria-hidden="true" />
              )}
              <span>Sign in with Google</span>
            </button>

            <button
              type="button"
              onClick={() => void handleGoogleRedirectSignIn()}
              className="w-full text-center text-xs font-medium text-[#525866] hover:text-[#2D62FF] transition-colors cursor-pointer py-1"
            >
              Popup blank or blocked? Continue with full-page Google sign-in
            </button>

            <button
              type="button"
              onClick={() => {
                setShowEmailForm((prev) => !prev);
                setShowResetMode(false);
                setLocalError(null);
                setStatusNotice(null);
              }}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-[#E8ECF4] bg-white text-xs font-semibold text-[#525866] hover:text-[#0B0B0F] hover:bg-[#F5F8FF] transition-colors cursor-pointer"
            >
              <Mail className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{showEmailForm ? 'Hide Email & Password' : 'Sign in with Email & Password'}</span>
            </button>
          </div>

          {showEmailForm && (
            <form onSubmit={handleEmailSubmit} className="space-y-4 pt-3 border-t border-[#E8ECF4]">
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
                  placeholder="admin@studpal.app"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8ECF4] bg-[#FAFBFE] text-sm text-[#0B0B0F] focus:bg-white focus:outline-none focus:border-[#2D62FF] focus:ring-2 focus:ring-[#2D62FF]/15"
                />
              </div>

              {!showResetMode && (
                <div className="space-y-1.5">
                  <label
                    htmlFor="admin-login-password"
                    className="block text-xs font-semibold text-[#0B0B0F]"
                  >
                    Password
                  </label>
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
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#0B0B0F] text-white text-sm font-semibold hover:bg-[#1D202A] disabled:opacity-60 transition-colors cursor-pointer"
              >
                {authBusy ? (
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                ) : showResetMode ? (
                  <KeyRound className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <Lock className="w-4 h-4" aria-hidden="true" />
                )}
                <span>{showResetMode ? 'Send Password Reset Email' : 'Continue with Email'}</span>
              </button>

              <div className="flex items-center justify-between text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setShowResetMode((prev) => !prev);
                    setLocalError(null);
                    setStatusNotice(null);
                  }}
                  className="font-medium text-[#2D62FF] hover:underline cursor-pointer"
                >
                  {showResetMode ? 'Back to sign in' : 'Forgot password?'}
                </button>
                <span className="text-[#8F95A5]">Requires Email/Password enabled in Firebase</span>
              </div>
            </form>
          )}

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
