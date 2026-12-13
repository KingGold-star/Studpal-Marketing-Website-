import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  KeyRound,
  Lock,
  LogOut,
  Save,
  Shield,
  Users,
} from 'lucide-react';
import { useFirebaseAuth } from '../../firebase/authContext';
import { listAdminUsers, updateOwnDisplayName } from '../../firebase/services';
import { ROLE_LABELS, type AdminUserRecord } from '../../firebase/types';
import { formatFirebaseError } from '../../firebase/errorHandling';
import { useAdminNoIndexMeta } from '../../components/admin/AdminGuard';

function formatTimestamp(iso: string | null | undefined): string {
  if (!iso) return 'Current session';
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return 'Current session';
  return parsed.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function AdminProfile() {
  useAdminNoIndexMeta('Administrator Profile');
  const navigate = useNavigate();
  const { adminProfile, role, refreshAdminProfile, sendAdminPasswordReset, logout } =
    useFirebaseAuth();

  const actor = useMemo(
    () =>
      adminProfile
        ? {
            uid: adminProfile.uid,
            email: adminProfile.email,
            displayName: adminProfile.displayName,
          }
        : null,
    [adminProfile]
  );

  const [displayName, setDisplayName] = useState(adminProfile?.displayName || '');
  const [team, setTeam] = useState<AdminUserRecord[]>([]);
  const [loadingTeam, setLoadingTeam] = useState(role === 'super_admin');
  const [teamError, setTeamError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    setDisplayName(adminProfile?.displayName || '');
  }, [adminProfile?.displayName]);

  useEffect(() => {
    if (role !== 'super_admin') {
      setLoadingTeam(false);
      return;
    }
    let active = true;
    setLoadingTeam(true);
    setTeamError(null);
    listAdminUsers()
      .then((users) => {
        if (active) setTeam(users);
      })
      .catch((err) => {
        if (active) {
          setTeamError(formatFirebaseError(err, 'Failed to load administrator directory.'));
        }
      })
      .finally(() => {
        if (active) setLoadingTeam(false);
      });
    return () => {
      active = false;
    };
  }, [role]);

  const handleUpdateOwnProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminProfile || !actor) return;
    const trimmed = displayName.trim();
    if (!trimmed) {
      setError('Display name cannot be empty.');
      return;
    }
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      await updateOwnDisplayName(adminProfile.uid, trimmed, actor);
      await refreshAdminProfile();
      setNotice('Updated your administrator display name.');
    } catch (err) {
      setError(formatFirebaseError(err, 'Failed to update display name.'));
    } finally {
      setBusy(false);
    }
  };

  const handlePasswordReset = async () => {
    if (!adminProfile?.email) return;
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      await sendAdminPasswordReset(adminProfile.email);
      setNotice(
        `Sent password reset instructions to ${adminProfile.email} (if Email/Password sign-in is enabled).`
      );
    } catch (err) {
      setError(formatFirebaseError(err, 'Unable to send password reset email.'));
    } finally {
      setBusy(false);
    }
  };

  const handleSignOut = async () => {
    await logout();
    navigate('/adminoffice/login', { replace: true });
  };

  const accountStatusLabel = adminProfile?.status === 'suspended' ? 'Suspended' : 'Active';
  const accountStatusTone =
    adminProfile?.status === 'suspended' ? 'text-[#DC2626]' : 'text-[#16A34A]';

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-display text-2xl font-bold text-[#0B0B0F] tracking-tight">
            Administrator Profile
          </h1>
          <p className="text-sm text-[#8F95A5]">
            Authenticated account details and access scope for StudPal Admin.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void handleSignOut()}
          className="min-h-[40px] inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl border border-[#E8ECF4] bg-white text-xs font-semibold text-[#0B0B0F] hover:border-[#2D62FF]/40 hover:bg-[#F5F8FF] hover:text-[#2D62FF] transition-colors cursor-pointer self-start sm:self-auto"
        >
          <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Sign Out</span>
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl bg-red-50 border border-red-200 p-4 flex items-start gap-2.5 text-sm text-red-800"
        >
          <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {notice && (
        <div
          role="status"
          className="rounded-xl bg-[#F5F8FF] border border-[#2D62FF]/25 p-4 flex items-start gap-2.5 text-sm text-[#0B0B0F]"
        >
          <CheckCircle2 className="w-4 h-4 text-[#2D62FF] shrink-0 mt-0.5" aria-hidden="true" />
          <span>{notice}</span>
        </div>
      )}

      {/* Authenticated Account Details */}
      <section
        aria-label="Account summary"
        className="rounded-xl bg-white border border-[#E8ECF4] p-6 space-y-6"
      >
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-2.5">
            <Shield className="w-4 h-4 text-[#2D62FF]" aria-hidden="true" />
            <h2 className="font-display text-base font-bold text-[#0B0B0F]">Account Details</h2>
          </div>
          {role && (
            <span className="text-xs font-semibold text-[#2D62FF]">{ROLE_LABELS[role]}</span>
          )}
        </div>

        <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 text-xs bg-[#F7F9FC] rounded-xl p-4 border border-[#E8ECF4]">
          <div className="min-w-0">
            <dt className="text-[#8F95A5]">Name</dt>
            <dd className="font-semibold text-[#0B0B0F] mt-1 truncate">
              {adminProfile?.displayName || '—'}
            </dd>
          </div>
          <div className="min-w-0 sm:col-span-2 lg:col-span-1">
            <dt className="text-[#8F95A5]">Email</dt>
            <dd className="font-medium text-[#0B0B0F] mt-1 break-all">
              {adminProfile?.email || '—'}
            </dd>
          </div>
          <div className="min-w-0">
            <dt className="text-[#8F95A5]">Administrator Role</dt>
            <dd className="font-semibold text-[#2D62FF] mt-1">
              {role ? ROLE_LABELS[role] : 'Unauthorized'}
            </dd>
          </div>
          <div className="min-w-0">
            <dt className="text-[#8F95A5]">Account Status</dt>
            <dd className={`font-semibold mt-1 inline-flex items-center gap-1.5 ${accountStatusTone}`}>
              <span
                aria-hidden="true"
                className={`w-1.5 h-1.5 rounded-full ${
                  adminProfile?.status === 'suspended' ? 'bg-[#DC2626]' : 'bg-[#16A34A]'
                }`}
              />
              <span>{accountStatusLabel}</span>
            </dd>
          </div>
          <div className="min-w-0">
            <dt className="text-[#8F95A5]">Last Login</dt>
            <dd className="font-mono text-[#0B0B0F] mt-1 tabular-nums">
              {formatTimestamp(adminProfile?.lastLoginAt)}
            </dd>
          </div>
        </dl>

        <form onSubmit={handleUpdateOwnProfile} className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-end">
          <div className="flex-1 w-full space-y-1.5">
            <label
              htmlFor="admin-display-name"
              className="block text-xs font-semibold text-[#0B0B0F]"
            >
              Display Name
            </label>
            <input
              id="admin-display-name"
              type="text"
              required
              maxLength={120}
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8ECF4] bg-white text-sm text-[#0B0B0F] focus:outline-none focus:border-[#2D62FF] focus:ring-2 focus:ring-[#2D62FF]/15"
            />
          </div>
          <button
            type="submit"
            disabled={busy}
            className="min-h-[42px] inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#2D62FF] text-white text-xs font-semibold hover:bg-[#1E50E8] disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Save className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Update Name</span>
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => void handlePasswordReset()}
            className="min-h-[42px] inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#E8ECF4] bg-white text-xs font-semibold text-[#525866] hover:text-[#0B0B0F] hover:border-[#D5DCE8] disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap"
          >
            <KeyRound className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Reset Password</span>
          </button>
        </form>

        <div className="rounded-xl bg-[#F7F9FC] border border-[#E8ECF4] p-4 flex items-start gap-2.5 text-xs text-[#525866]">
          <Lock className="w-4 h-4 text-[#8F95A5] shrink-0 mt-0.5" aria-hidden="true" />
          <p className="leading-relaxed">
            Administrator roles, custom claims, and account access controls are enforced by
            Firestore Security Rules and cannot be modified from frontend profile settings.
          </p>
        </div>
      </section>

      {/* Read-Only Authorized Administrators Directory (Super Admin Only) */}
      {role === 'super_admin' && (
        <section
          aria-label="Authorized administrators directory"
          className="rounded-xl bg-white border border-[#E8ECF4] p-6 space-y-4"
        >
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-2.5">
              <Users className="w-4 h-4 text-[#2D62FF]" aria-hidden="true" />
              <h2 className="font-display text-base font-bold text-[#0B0B0F]">
                Authorized Administrators ({team.length})
              </h2>
            </div>
            <span className="text-xs text-[#8F95A5]">Read-only directory</span>
          </div>

          {teamError ? (
            <div
              role="alert"
              className="rounded-xl bg-red-50 border border-red-200 p-3.5 text-xs text-red-800"
            >
              {teamError}
            </div>
          ) : loadingTeam ? (
            <div className="space-y-3" aria-busy="true">
              {[0, 1].map((i) => (
                <div key={i} className="h-12 rounded-lg bg-[#F5F7FB] animate-pulse" />
              ))}
            </div>
          ) : team.length === 0 ? (
            <p className="text-sm text-[#8F95A5] py-4">
              No administrator records found in Firestore.
            </p>
          ) : (
            <ul className="divide-y divide-[#E8ECF4]">
              {team.map((member) => {
                const isSelf = member.uid === adminProfile?.uid;
                return (
                  <li
                    key={member.uid}
                    className="py-3.5 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                  >
                    <div className="min-w-0 space-y-0.5">
                      <p className="text-sm font-semibold text-[#0B0B0F] truncate">
                        {member.displayName}{' '}
                        {isSelf && (
                          <span className="text-xs font-medium text-[#2D62FF]">(Current session)</span>
                        )}
                      </p>
                      <p className="text-xs text-[#8F95A5] truncate">{member.email}</p>
                    </div>
                    <div className="flex items-center gap-4 text-xs shrink-0">
                      <span className="font-semibold text-[#0B0B0F]">
                        {ROLE_LABELS[member.role]}
                      </span>
                      <span
                        className={`font-semibold ${
                          member.status === 'active' ? 'text-[#16A34A]' : 'text-[#DC2626]'
                        }`}
                      >
                        {member.status === 'active' ? 'Active' : 'Suspended'}
                      </span>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      )}
    </div>
  );
}

export default AdminProfile;
