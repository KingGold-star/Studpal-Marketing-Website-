import React, { useEffect, useMemo, useState } from 'react';
import type { DocumentData, QueryDocumentSnapshot } from 'firebase/firestore';
import {
  AlertCircle,
  CheckCircle2,
  Inbox,
  Loader2,
  Mail,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { useFirebaseAuth } from '../../firebase/authContext';
import {
  deleteEnquiry,
  listAdminEnquiries,
  updateEnquiryStatus,
} from '../../firebase/services';
import type { ContactEnquiryRecord, EnquiryStatus } from '../../firebase/types';
import { formatFirebaseError } from '../../firebase/errorHandling';
import { useAdminNoIndexMeta } from '../../components/admin/AdminGuard';

const STATUS_OPTIONS: readonly EnquiryStatus[] = [
  'New',
  'In Progress',
  'Resolved',
  'Archived',
];

export function AdminEnquiries() {
  useAdminNoIndexMeta('Contact Enquiries');
  const { adminProfile, role } = useFirebaseAuth();
  const actor = useMemo(
    () =>
      adminProfile
        ? { uid: adminProfile.uid, email: adminProfile.email, displayName: adminProfile.displayName }
        : null,
    [adminProfile]
  );

  const [enquiries, setEnquiries] = useState<ContactEnquiryRecord[]>([]);
  const [cursor, setCursor] = useState<QueryDocumentSnapshot<DocumentData> | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | EnquiryStatus>('All');
  const [selected, setSelected] = useState<ContactEnquiryRecord | null>(null);
  const [editStatus, setEditStatus] = useState<EnquiryStatus>('New');
  const [editAssignee, setEditAssignee] = useState('');
  const [confirmDelete, setConfirmDelete] = useState<ContactEnquiryRecord | null>(null);

  const loadInitial = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await listAdminEnquiries({ pageSize: 25 });
      setEnquiries(res.items);
      setCursor(res.lastDoc);
      setHasMore(res.hasMore);
    } catch (err) {
      setError(formatFirebaseError(err, 'Failed to load contact enquiries.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadInitial();
  }, []);

  const handleLoadMore = async () => {
    if (!cursor || loadingMore) return;
    setLoadingMore(true);
    try {
      const res = await listAdminEnquiries({ pageSize: 25, cursor });
      setEnquiries((prev) => [...prev, ...res.items]);
      setCursor(res.lastDoc);
      setHasMore(res.hasMore);
    } catch (err) {
      setError(formatFirebaseError(err, 'Failed to load more enquiries.'));
    } finally {
      setLoadingMore(false);
    }
  };

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return enquiries.filter((item) => {
      if (statusFilter !== 'All' && item.status !== statusFilter) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.email.toLowerCase().includes(q) ||
        item.subject.toLowerCase().includes(q) ||
        item.helpTopic.toLowerCase().includes(q) ||
        item.message.toLowerCase().includes(q)
      );
    });
  }, [enquiries, searchQuery, statusFilter]);

  const openDetail = (item: ContactEnquiryRecord) => {
    setSelected(item);
    setEditStatus(item.status);
    setEditAssignee(item.assignedTo || adminProfile?.email || '');
    setError(null);
    setNotice(null);
  };

  const handleUpdateEnquiry = async () => {
    if (!selected || !actor) return;
    setBusy(true);
    setError(null);
    try {
      await updateEnquiryStatus(selected.id, editStatus, editAssignee, actor);
      setEnquiries((prev) =>
        prev.map((item) =>
          item.id === selected.id
            ? {
                ...item,
                status: editStatus,
                assignedTo: editAssignee.trim(),
                updatedAt: new Date().toISOString(),
              }
            : item
        )
      );
      setSelected((prev) =>
        prev ? { ...prev, status: editStatus, assignedTo: editAssignee.trim() } : null
      );
      setNotice(`Updated enquiry from ${selected.name} to "${editStatus}".`);
    } catch (err) {
      setError(formatFirebaseError(err, 'Failed to update enquiry.'));
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteEnquiry = async () => {
    if (!confirmDelete || !actor) return;
    setBusy(true);
    setError(null);
    try {
      await deleteEnquiry(confirmDelete.id, actor);
      setEnquiries((prev) => prev.filter((item) => item.id !== confirmDelete.id));
      if (selected?.id === confirmDelete.id) setSelected(null);
      setNotice(`Deleted enquiry from ${confirmDelete.name}.`);
      setConfirmDelete(null);
    } catch (err) {
      setError(formatFirebaseError(err, 'Failed to delete enquiry.'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#0B0B0F]">Contact Enquiries</h1>
        <p className="text-sm text-[#525866]">
          Review and manage student and support enquiries submitted through the StudPal Contact
          page.
        </p>
      </div>

      {error && (
        <div role="alert" className="rounded-xl bg-red-50 border border-red-200 p-4 flex items-start gap-2.5 text-sm text-red-800">
          <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {notice && (
        <div role="status" className="rounded-xl bg-[#F5F8FF] border border-[#2D62FF]/25 p-4 flex items-start gap-2.5 text-sm text-[#0B0B0F]">
          <CheckCircle2 className="w-4 h-4 text-[#2D62FF] shrink-0 mt-0.5" />
          <span>{notice}</span>
        </div>
      )}

      {/* Search & Status Filter */}
      <div className="rounded-2xl bg-white border border-[#E8ECF4] p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#8F95A5] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by sender name, email, subject, or message..."
            className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-[#E8ECF4] text-sm focus:outline-none focus:border-[#2D62FF]"
          />
        </div>
        <select
          aria-label="Filter enquiries by status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'All' | EnquiryStatus)}
          className="px-3.5 py-2 rounded-xl border border-[#E8ECF4] text-sm bg-white"
        >
          <option value="All">All Statuses</option>
          {STATUS_OPTIONS.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      <div className="rounded-2xl bg-white border border-[#E8ECF4] overflow-hidden">
        {loading ? (
          <div className="p-12 flex justify-center">
            <Loader2 className="w-6 h-6 text-[#2D62FF] animate-spin" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center space-y-2">
            <Inbox className="w-8 h-8 text-[#8F95A5] mx-auto" />
            <p className="text-sm font-semibold text-[#0B0B0F]">No enquiries match your filters</p>
            <p className="text-xs text-[#8F95A5]">
              New submissions from the public /contact form appear here automatically.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#F7F9FC] border-b border-[#E8ECF4] text-xs uppercase tracking-wider text-[#8F95A5]">
                <tr>
                  <th className="px-5 py-3 font-semibold">Sender</th>
                  <th className="px-4 py-3 font-semibold">Subject / Topic</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold">Submitted</th>
                  <th className="px-5 py-3 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8ECF4]">
                {filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-[#FAFBFE]">
                    <td className="px-5 py-4">
                      <p className="font-semibold text-[#0B0B0F]">{item.name}</p>
                      <p className="text-xs text-[#8F95A5]">{item.email}</p>
                    </td>
                    <td className="px-4 py-4 max-w-sm">
                      <p className="font-medium text-[#0B0B0F] truncate">{item.subject}</p>
                      <p className="text-xs text-[#525866] truncate">{item.helpTopic}</p>
                    </td>
                    <td className="px-4 py-4">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-md text-xs font-semibold ${
                          item.status === 'New'
                            ? 'bg-[#F5F8FF] text-[#2D62FF] border border-[#2D62FF]/25'
                            : item.status === 'In Progress'
                              ? 'bg-amber-50 text-amber-800 border border-amber-200'
                              : item.status === 'Resolved'
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                : 'bg-slate-100 text-slate-600 border border-slate-200'
                        }`}
                      >
                        {item.status}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-xs font-mono text-[#8F95A5] whitespace-nowrap">
                      {item.createdAt ? new Date(item.createdAt).toLocaleString() : '—'}
                    </td>
                    <td className="px-5 py-4 text-right whitespace-nowrap space-x-2">
                      <button
                        type="button"
                        onClick={() => openDetail(item)}
                        className="px-3 py-1.5 rounded-lg border border-[#E8ECF4] text-xs font-semibold text-[#0B0B0F] hover:border-[#2D62FF] hover:text-[#2D62FF] cursor-pointer"
                      >
                        View
                      </button>
                      {role === 'super_admin' && (
                        <button
                          type="button"
                          onClick={() => setConfirmDelete(item)}
                          title="Delete enquiry"
                          className="p-1.5 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {hasMore && (
          <div className="p-4 border-t border-[#E8ECF4] text-center">
            <button
              type="button"
              disabled={loadingMore}
              onClick={() => void handleLoadMore()}
              className="px-4 py-2 rounded-xl border border-[#E8ECF4] text-xs font-semibold text-[#0B0B0F] hover:bg-[#F5F8FF] cursor-pointer"
            >
              {loadingMore ? 'Loading...' : 'Load Older Enquiries'}
            </button>
          </div>
        )}
      </div>

      {/* Enquiry Detail Modal */}
      {selected && (
        <div className="fixed inset-0 z-50 bg-[#0B0B0F]/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-xl w-full max-h-[85vh] overflow-y-auto p-6 space-y-5">
            <div className="flex items-start justify-between gap-4 border-b border-[#E8ECF4] pb-3">
              <div>
                <p className="text-xs font-semibold text-[#2D62FF]">{selected.subject}</p>
                <h2 className="font-display text-lg font-bold text-[#0B0B0F]">
                  {selected.helpTopic}
                </h2>
                <p className="text-xs text-[#8F95A5]">
                  From {selected.name} ({selected.email})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="p-1.5 rounded-lg text-[#525866] hover:bg-[#F7F9FC] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="rounded-xl bg-[#F7F9FC] border border-[#E8ECF4] p-4 text-sm text-[#0B0B0F] whitespace-pre-wrap leading-relaxed">
              {selected.message}
            </div>

            {selected.status === 'Archived' ? (
              <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 text-xs text-slate-700">
                This enquiry is <strong>Archived</strong> and locked from further status edits by
                Firestore security rules.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-[#0B0B0F]">Status</label>
                  <select
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value as EnquiryStatus)}
                    className="w-full px-3 py-2 rounded-xl border border-[#E8ECF4] text-sm bg-white"
                  >
                    {STATUS_OPTIONS.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-[#0B0B0F]">Assigned To</label>
                  <input
                    type="text"
                    value={editAssignee}
                    onChange={(e) => setEditAssignee(e.target.value)}
                    placeholder="support@studpal.app"
                    className="w-full px-3 py-2 rounded-xl border border-[#E8ECF4] text-sm"
                  />
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#E8ECF4]">
              <a
                href={`mailto:${selected.email}?subject=${encodeURIComponent(`Re: ${selected.subject} — StudPal`)}`}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2D62FF] hover:underline"
              >
                <Mail className="w-3.5 h-3.5" />
                <span>Reply via Email</span>
              </a>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  className="px-4 py-2 rounded-xl border border-[#E8ECF4] text-xs font-semibold text-[#525866] cursor-pointer"
                >
                  Close
                </button>
                {selected.status !== 'Archived' && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void handleUpdateEnquiry()}
                    className="px-4 py-2 rounded-xl bg-[#2D62FF] text-white text-xs font-semibold hover:bg-[#1E50E8] disabled:opacity-60 cursor-pointer"
                  >
                    {busy ? 'Saving...' : 'Update Enquiry'}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {confirmDelete && (
        <div className="fixed inset-0 z-50 bg-[#0B0B0F]/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4">
            <h3 className="font-display text-lg font-bold text-[#0B0B0F]">Delete Enquiry?</h3>
            <p className="text-sm text-[#525866]">
              Permanently delete the enquiry from{' '}
              <span className="font-semibold text-[#0B0B0F]">{confirmDelete.name}</span>?
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmDelete(null)}
                className="px-4 py-2 rounded-xl border border-[#E8ECF4] text-xs font-semibold text-[#525866] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => void handleDeleteEnquiry()}
                className="px-4 py-2 rounded-xl bg-red-600 text-white text-xs font-semibold hover:bg-red-700 cursor-pointer"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminEnquiries;
