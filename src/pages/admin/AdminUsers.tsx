import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  Pencil,
  RefreshCw,
  Shield,
  Trash2,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { useFirebaseAuth } from '../../firebase/authContext';
import {
  deleteAdminUser,
  listAdminUsers,
  upsertAdminUser,
} from '../../firebase/services';
import {
  ROLE_LABELS,
  type AdminRole,
  type AdminStatus,
  type AdminUserRecord,
} from '../../firebase/types';
import { firebaseProjectMeta } from '../../firebase/config';
import { formatFirebaseError } from '../../firebase/errorHandling';
import { useAdminNoIndexMeta } from '../../components/admin/AdminGuard';

function formatDate(iso: string | null): string {
  if (!iso) return 'Never';
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return '—';
  return parsed.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function AdminUsers() {
  useAdminNoIndexMeta('Administrators');
  const { adminProfile } = useFirebaseAuth();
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

  const [users, setUsers] = useState<AdminUserRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [busyUid, setBusyUid] = useState<string | null>(null);
  const [confirmDeleteUid, setConfirmDeleteUid] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [editingUid, setEditingUid] = useState<string | null>(null);
  const [uid, setUid] = useState('');
  const [email, setEmail] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [role, setRole] = useState<AdminRole>('content_manager');
  const [status, setStatus] = useState<AdminStatus>('active');

  const loadUsers = async () => {
    setLoading(true);
    setError(null);
    try {
      const list = await listAdminUsers();
      setUsers(list);
    } catch (err) {
      setError(formatFirebaseError(err, 'Failed to load administrators from Firestore.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadUsers();
  }, []);

  const resetForm = () => {
    setEditingUid(null);
    setUid('');
    setEmail('');
    setDisplayName('');
    setRole('content_manager');
    setStatus('active');
  };

  const handleStartEdit = (member: AdminUserRecord) => {
    setEditingUid(member.uid);
    setUid(member.uid);
    setEmail(member.email);
    setDisplayName(member.displayName);
    setRole(member.role);
    setStatus(member.status);
    setError(null);
    setNotice(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!actor) return;
    setError(null);
    setNotice(null);

    const targetUid = uid.trim();
    if (targetUid === actor.uid) {
      if (role !== 'super_admin' || status !== 'active') {
        setError('You cannot suspend or demote your own active Super Admin session.');
        return;
      }
      if (email.trim().toLowerCase() !== actor.email.toLowerCase()) {
        setError('You cannot change the email address of your own active Super Admin session.');
        return;
      }
    }

    setSaving(true);
    try {
      await upsertAdminUser(
        {
          uid: targetUid,
          email: email.trim(),
          displayName: displayName.trim(),
          role,
          status,
        },
        actor
      );
      await loadUsers();
      setNotice(
        editingUid
          ? `Updated administrator access for ${email.trim()} (${ROLE_LABELS[role]}, ${status}).`
          : `Authorized ${email.trim()} as ${ROLE_LABELS[role]}.`
      );
      resetForm();
    } catch (err) {
      setError(formatFirebaseError(err, 'Failed to save administrator record.'));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (member: AdminUserRecord) => {
    if (!actor || busyUid) return;
    if (member.uid === actor.uid) {
      setError('You cannot revoke your own active Super Admin account.');
      return;
    }
    setBusyUid(member.uid);
    setError(null);
    setNotice(null);
    try {
      await deleteAdminUser(member.uid, member.email, actor);
      setUsers((prev) => prev.filter((item) => item.uid !== member.uid));
      if (editingUid === member.uid) resetForm();
      setConfirmDeleteUid(null);
      setNotice(`Removed administrator record for ${member.email}.`);
    } catch (err) {
      setError(formatFirebaseError(err, 'Failed to remove administrator record.'));
    } finally {
      setBusyUid(null);
    }
  };

  const bootstrapOwnerEmail = firebaseProjectMeta.bootstrapSuperAdminEmail.toLowerCase();
  const isEditingSelf = Boolean(editingUid && editingUid === actor?.uid);
  const isEditingPrimaryOwner = Boolean(
    editingUid && email.trim().toLowerCase() === bootstrapOwnerEmail
  );
  const lockRoleAndStatus = isEditingSelf || isEditingPrimaryOwner;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-display text-2xl font-bold text-[#0B0B0F] tracking-tight">
            Administrator Management
          </h1>
          <p className="text-sm text-[#8F95A5]">
            Super Admin directory controlling role-based access in Firestore{' '}
            <code className="font-mono text-xs">/admins</code>.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void loadUsers()}
          disabled={loading}
          className="min-h-[40px] inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[#E8ECF4] bg-white text-xs font-semibold text-[#0B0B0F] hover:border-[#2D62FF]/40 hover:text-[#2D62FF] disabled:opacity-60 cursor-pointer self-start sm:self-auto"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
          <span>Refresh Directory</span>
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

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Add / Edit Administrator Form */}
        <form
          onSubmit={handleSubmit}
          className="rounded-xl bg-white border border-[#E8ECF4] p-6 space-y-4 self-start"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <UserPlus className="w-4 h-4 text-[#2D62FF]" aria-hidden="true" />
              <h2 className="font-display text-base font-bold text-[#0B0B0F]">
                {editingUid ? 'Edit Administrator' : 'Authorize Administrator'}
              </h2>
            </div>
            {editingUid && (
              <button
                type="button"
                onClick={resetForm}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#525866] hover:text-[#0B0B0F] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                <span>Cancel</span>
              </button>
            )}
          </div>

          <p className="text-xs text-[#525866] leading-relaxed">
            Create the user in Firebase Authentication first (with a verified email address), then
            copy their Auth UID below to grant role permissions.
          </p>

          <div className="space-y-1.5">
            <label htmlFor="admin-uid" className="block text-xs font-semibold text-[#0B0B0F]">
              Firebase Auth UID *
            </label>
            <input
              id="admin-uid"
              type="text"
              required
              disabled={Boolean(editingUid)}
              value={uid}
              onChange={(e) => setUid(e.target.value)}
              placeholder="Paste exact Firebase Auth UID"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8ECF4] text-xs font-mono disabled:bg-[#F7F9FC] disabled:text-[#8F95A5]"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="admin-email" className="block text-xs font-semibold text-[#0B0B0F]">
              Email Address *
            </label>
            <input
              id="admin-email"
              type="email"
              required
              disabled={isEditingSelf}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="editor@yourdomain.com"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8ECF4] text-sm disabled:bg-[#F7F9FC] disabled:text-[#8F95A5]"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="admin-name" className="block text-xs font-semibold text-[#0B0B0F]">
              Display Name *
            </label>
            <input
              id="admin-name"
              type="text"
              required
              maxLength={120}
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="Alex Morgan"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8ECF4] text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="admin-role" className="block text-xs font-semibold text-[#0B0B0F]">
                Role *
              </label>
              <select
                id="admin-role"
                value={role}
                disabled={lockRoleAndStatus}
                onChange={(e) => setRole(e.target.value as AdminRole)}
                className="w-full px-3 py-2.5 rounded-xl border border-[#E8ECF4] bg-white text-xs font-semibold text-[#0B0B0F] disabled:bg-[#F7F9FC] disabled:text-[#8F95A5]"
              >
                <option value="super_admin">Super Admin</option>
                <option value="content_manager">Content Manager</option>
                <option value="support_manager">Support Manager</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="admin-status" className="block text-xs font-semibold text-[#0B0B0F]">
                Status *
              </label>
              <select
                id="admin-status"
                value={status}
                disabled={lockRoleAndStatus}
                onChange={(e) => setStatus(e.target.value as AdminStatus)}
                className="w-full px-3 py-2.5 rounded-xl border border-[#E8ECF4] bg-white text-xs font-semibold text-[#0B0B0F] disabled:bg-[#F7F9FC] disabled:text-[#8F95A5]"
              >
                <option value="active">Active</option>
                <option value="suspended">Suspended</option>
              </select>
            </div>
          </div>

          {lockRoleAndStatus && (
            <p className="text-[11px] text-[#8F95A5]">
              {isEditingSelf
                ? 'Email, role, and status are locked on your own active session to prevent accidental lockout.'
                : `Role and active status are locked for primary Super Admin (${firebaseProjectMeta.bootstrapSuperAdminEmail}).`}
            </p>
          )}

          <button
            type="submit"
            disabled={saving}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#2D62FF] text-white text-xs font-semibold hover:bg-[#1E50E8] disabled:opacity-60 cursor-pointer"
          >
            {saving ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
            ) : (
              <Shield className="w-3.5 h-3.5" aria-hidden="true" />
            )}
            <span>{editingUid ? 'Update Administrator' : 'Grant Access'}</span>
          </button>
        </form>

        {/* Administrators Directory */}
        <div className="lg:col-span-2 rounded-xl bg-white border border-[#E8ECF4] overflow-hidden">
          <div className="px-5 py-4 border-b border-[#E8ECF4] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-[#2D62FF]" aria-hidden="true" />
              <h2 className="font-display text-sm font-bold text-[#0B0B0F]">
                Authorized Administrators ({users.length})
              </h2>
            </div>
          </div>

          {loading ? (
            <div className="p-12 flex justify-center">
              <Loader2 className="w-6 h-6 text-[#2D62FF] animate-spin" aria-hidden="true" />
            </div>
          ) : users.length === 0 ? (
            <div className="p-10 text-center space-y-1.5">
              <p className="text-sm font-semibold text-[#0B0B0F]">No administrator records found</p>
              <p className="text-xs text-[#8F95A5]">
                Add an administrator using the form on the left.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#F7F9FC] border-b border-[#E8ECF4] text-xs text-[#8F95A5]">
                  <tr>
                    <th className="px-5 py-3 font-semibold">Administrator</th>
                    <th className="px-4 py-3 font-semibold">Role</th>
                    <th className="px-4 py-3 font-semibold">Status</th>
                    <th className="px-4 py-3 font-semibold">Last Login</th>
                    <th className="px-5 py-3 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E8ECF4]">
                  {users.map((member) => {
                    const isSelf = member.uid === actor?.uid;
                    const isPrimaryOwner =
                      member.email.trim().toLowerCase() === bootstrapOwnerEmail;
                    const confirming = confirmDeleteUid === member.uid;
                    return (
                      <tr key={member.uid} className="hover:bg-[#FAFBFE]">
                        <td className="px-5 py-3.5">
                          <p className="font-semibold text-[#0B0B0F]">
                            {member.displayName}{' '}
                            {isSelf && (
                              <span className="text-xs font-medium text-[#2D62FF]">(You)</span>
                            )}
                            {isPrimaryOwner && (
                              <span className="text-xs font-medium text-[#16A34A]">
                                {isSelf ? ' · Primary Owner' : '(Primary Owner)'}
                              </span>
                            )}
                          </p>
                          <p className="text-xs text-[#525866]">{member.email}</p>
                        </td>
                        <td className="px-4 py-3.5 text-xs font-semibold text-[#0B0B0F] whitespace-nowrap">
                          {ROLE_LABELS[member.role]}
                        </td>
                        <td className="px-4 py-3.5 whitespace-nowrap">
                          <span
                            className={`text-xs font-semibold ${
                              member.status === 'active' ? 'text-[#16A34A]' : 'text-[#DC2626]'
                            }`}
                          >
                            {member.status === 'active' ? 'Active' : 'Suspended'}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 text-xs font-mono text-[#8F95A5] whitespace-nowrap tabular-nums">
                          {formatDate(member.lastLoginAt)}
                        </td>
                        <td className="px-5 py-3.5 whitespace-nowrap text-right">
                          {confirming ? (
                            <div className="inline-flex items-center gap-2">
                              <button
                                type="button"
                                disabled={busyUid === member.uid}
                                onClick={() => void handleDelete(member)}
                                className="px-2.5 py-1 rounded-lg bg-red-600 text-white text-xs font-semibold hover:bg-red-700 cursor-pointer"
                              >
                                Remove
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteUid(null)}
                                className="px-2.5 py-1 rounded-lg border border-[#E8ECF4] text-xs font-semibold text-[#525866] cursor-pointer"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <div className="inline-flex items-center justify-end gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleStartEdit(member)}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#E8ECF4] text-xs font-semibold text-[#0B0B0F] hover:border-[#2D62FF]/40 hover:text-[#2D62FF] cursor-pointer"
                              >
                                <Pencil className="w-3 h-3" aria-hidden="true" />
                                <span>Edit</span>
                              </button>
                              {!isSelf && !isPrimaryOwner && (
                                <button
                                  type="button"
                                  disabled={busyUid === member.uid}
                                  onClick={() => setConfirmDeleteUid(member.uid)}
                                  title="Revoke administrator access"
                                  className="p-1.5 rounded-lg border border-[#E8ECF4] text-[#8F95A5] hover:text-red-600 hover:border-red-200 cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                                </button>
                              )}
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default AdminUsers;
