import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Briefcase,
  Check,
  CheckCircle2,
  Copy,
  Loader2,
  Mail,
  MessageSquarePlus,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { useFirebaseAuth } from '../../firebase/authContext';
import {
  addLeadNote,
  createLead,
  deleteLead,
  listAdminLeads,
  listLeadNotes,
  updateLead,
} from '../../firebase/services';
import {
  ALLOWED_LEAD_SOURCES,
  ALLOWED_LEAD_STATUSES,
} from '../../firebase/validators';
import type {
  LeadNoteRecord,
  LeadRecord,
  LeadSource,
  LeadStatus,
} from '../../firebase/types';
import { formatFirebaseError } from '../../firebase/errorHandling';
import { useAdminNoIndexMeta } from '../../components/admin/AdminGuard';

interface LeadFormState {
  name: string;
  email: string;
  organisation: string;
  leadSource: LeadSource;
  enquiryType: string;
  notes: string;
  status: LeadStatus;
  assignedTo: string;
}

function emptyLeadForm(defaultAssignee = ''): LeadFormState {
  return {
    name: '',
    email: '',
    organisation: '',
    leadSource: 'Manual',
    enquiryType: '',
    notes: '',
    status: 'New',
    assignedTo: defaultAssignee,
  };
}

function statusBadgeStyle(status: LeadStatus): string {
  switch (status) {
    case 'New':
      return 'bg-[#F5F8FF] text-[#2D62FF] border border-[#2D62FF]/25';
    case 'Contacted':
      return 'bg-sky-50 text-sky-700 border border-sky-200';
    case 'Qualified':
      return 'bg-indigo-50 text-indigo-700 border border-indigo-200';
    case 'In discussion':
      return 'bg-amber-50 text-amber-800 border border-amber-200';
    case 'Converted':
      return 'bg-emerald-50 text-emerald-700 border border-emerald-200';
    case 'Closed':
      return 'bg-slate-100 text-slate-600 border border-slate-200';
  }
}

export function AdminLeads() {
  useAdminNoIndexMeta('Leads Management');
  const { adminProfile, role } = useFirebaseAuth();
  const actor = useMemo(
    () =>
      adminProfile
        ? { uid: adminProfile.uid, email: adminProfile.email, displayName: adminProfile.displayName }
        : null,
    [adminProfile]
  );

  const [leads, setLeads] = useState<LeadRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | LeadStatus>('ALL');
  const [sourceFilter, setSourceFilter] = useState<'ALL' | LeadSource>('ALL');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Create / Edit Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editingLead, setEditingLead] = useState<LeadRecord | null>(null);
  const [form, setForm] = useState<LeadFormState>(() => emptyLeadForm());

  // Detail & Follow-up Notes Drawer
  const [detailLead, setDetailLead] = useState<LeadRecord | null>(null);
  const [leadNotes, setLeadNotes] = useState<LeadNoteRecord[]>([]);
  const [notesLoading, setNotesLoading] = useState(false);
  const [newNoteText, setNewNoteText] = useState('');
  const [savingNote, setSavingNote] = useState(false);

  // Delete confirmation (Super Admin only)
  const [confirmDelete, setConfirmDelete] = useState<LeadRecord | null>(null);

  const loadLeads = async () => {
    setLoading(true);
    setError(null);
    try {
      const items = await listAdminLeads(200);
      setLeads(items);
    } catch (err) {
      setError(formatFirebaseError(err, 'Failed to load leads from Firestore.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadLeads();
  }, []);

  useEffect(() => {
    if (!modalOpen && !detailLead && !confirmDelete) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (confirmDelete) setConfirmDelete(null);
        else if (modalOpen) setModalOpen(false);
        else if (detailLead) setDetailLead(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [modalOpen, detailLead, confirmDelete]);

  const metrics = useMemo(() => {
    let newCount = 0;
    let activeCount = 0;
    let convertedCount = 0;
    for (const lead of leads) {
      if (lead.status === 'New') newCount += 1;
      if (
        lead.status === 'Contacted' ||
        lead.status === 'Qualified' ||
        lead.status === 'In discussion'
      ) {
        activeCount += 1;
      }
      if (lead.status === 'Converted') convertedCount += 1;
    }
    return {
      total: leads.length,
      newCount,
      activeCount,
      convertedCount,
    };
  }, [leads]);

  const filteredLeads = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return leads.filter((lead) => {
      if (statusFilter !== 'ALL' && lead.status !== statusFilter) return false;
      if (sourceFilter !== 'ALL' && lead.leadSource !== sourceFilter) return false;
      if (!q) return true;
      return (
        lead.name.toLowerCase().includes(q) ||
        lead.email.toLowerCase().includes(q) ||
        lead.organisation.toLowerCase().includes(q) ||
        lead.enquiryType.toLowerCase().includes(q) ||
        lead.notes.toLowerCase().includes(q)
      );
    });
  }, [leads, searchQuery, statusFilter, sourceFilter]);

  const openCreateModal = () => {
    setEditingLead(null);
    setForm(emptyLeadForm(adminProfile?.email || ''));
    setError(null);
    setNotice(null);
    setModalOpen(true);
  };

  const openEditModal = (lead: LeadRecord) => {
    setEditingLead(lead);
    setForm({
      name: lead.name,
      email: lead.email,
      organisation: lead.organisation,
      leadSource: lead.leadSource,
      enquiryType: lead.enquiryType,
      notes: lead.notes,
      status: lead.status,
      assignedTo: lead.assignedTo,
    });
    setError(null);
    setNotice(null);
    setModalOpen(true);
  };

  const openDetailDrawer = async (lead: LeadRecord) => {
    setDetailLead(lead);
    setNewNoteText('');
    setNotesLoading(true);
    try {
      const notes = await listLeadNotes(lead.id);
      setLeadNotes(notes);
    } catch (err) {
      setError(formatFirebaseError(err, 'Unable to load follow-up notes.'));
      setLeadNotes([]);
    } finally {
      setNotesLoading(false);
    }
  };

  const handleSaveLead = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!actor || busy) return;
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      if (editingLead) {
        const updated = await updateLead(editingLead.id, editingLead, form, actor);
        setLeads((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
        if (detailLead?.id === updated.id) setDetailLead(updated);
        setNotice(`Updated lead "${updated.name}".`);
      } else {
        const created = await createLead(form, actor);
        setLeads((prev) => [created, ...prev]);
        setNotice(`Created new lead "${created.name}" (${created.status}).`);
      }
      setModalOpen(false);
    } catch (err) {
      setError(formatFirebaseError(err, 'Failed to save lead.'));
    } finally {
      setBusy(false);
    }
  };

  const handleQuickStatusChange = async (lead: LeadRecord, nextStatus: LeadStatus) => {
    if (!actor || busy || lead.status === nextStatus) return;
    setBusy(true);
    setError(null);
    try {
      const updated = await updateLead(
        lead.id,
        lead,
        {
          name: lead.name,
          email: lead.email,
          organisation: lead.organisation,
          leadSource: lead.leadSource,
          enquiryType: lead.enquiryType,
          notes: lead.notes,
          status: nextStatus,
          assignedTo: lead.assignedTo,
        },
        actor
      );
      setLeads((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
      if (detailLead?.id === updated.id) setDetailLead(updated);
      setNotice(`Moved "${lead.name}" to "${nextStatus}".`);
    } catch (err) {
      setError(formatFirebaseError(err, 'Failed to update lead status.'));
    } finally {
      setBusy(false);
    }
  };

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!actor || !detailLead || !newNoteText.trim() || savingNote) return;
    setSavingNote(true);
    setError(null);
    try {
      const createdNote = await addLeadNote(detailLead.id, newNoteText, actor);
      setLeadNotes((prev) => [createdNote, ...prev]);
      setNewNoteText('');
    } catch (err) {
      setError(formatFirebaseError(err, 'Failed to add follow-up note.'));
    } finally {
      setSavingNote(false);
    }
  };

  const handleDeleteLead = async () => {
    if (!actor || !confirmDelete || busy) return;
    setBusy(true);
    setError(null);
    try {
      await deleteLead(confirmDelete.id, confirmDelete.name, actor);
      setLeads((prev) => prev.filter((item) => item.id !== confirmDelete.id));
      if (detailLead?.id === confirmDelete.id) setDetailLead(null);
      setNotice(`Deleted lead "${confirmDelete.name}".`);
      setConfirmDelete(null);
    } catch (err) {
      setError(formatFirebaseError(err, 'Failed to delete lead.'));
    } finally {
      setBusy(false);
    }
  };

  const handleCopyEmail = async (lead: LeadRecord) => {
    if (typeof navigator === 'undefined' || !navigator.clipboard) return;
    try {
      await navigator.clipboard.writeText(lead.email);
      setCopiedId(lead.id);
      window.setTimeout(() => setCopiedId((prev) => (prev === lead.id ? null : prev)), 1800);
    } catch {
      // Clipboard restricted
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-display text-2xl font-bold text-[#0B0B0F] tracking-tight">
            Leads CRM Pipeline
          </h1>
          <p className="text-sm text-[#525866]">
            Track partnership, school, and product outreach leads from discovery through conversion.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void loadLeads()}
            disabled={loading}
            className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#E8ECF4] bg-white text-xs font-semibold text-[#525866] hover:text-[#2D62FF] disabled:opacity-60 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
            <span>Refresh</span>
          </button>

          <button
            type="button"
            onClick={openCreateModal}
            className="min-h-[40px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#2D62FF] text-white text-xs font-semibold hover:bg-[#1E50E8] transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Add Lead</span>
          </button>
        </div>
      </div>

      {/* KPI Summary Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4" aria-label="Leads summary">
        {[
          { label: 'Total Leads', value: metrics.total, tone: 'text-[#0B0B0F]' },
          { label: 'New', value: metrics.newCount, tone: 'text-[#2D62FF]' },
          { label: 'Active Pipeline', value: metrics.activeCount, tone: 'text-[#D97706]' },
          { label: 'Converted', value: metrics.convertedCount, tone: 'text-[#16A34A]' },
        ].map((item) => (
          <div key={item.label} className="rounded-xl bg-white border border-[#E8ECF4] p-4">
            <p className="text-xs font-medium text-[#8F95A5]">{item.label}</p>
            <p className={`font-display text-2xl font-bold mt-1 tabular-nums ${item.tone}`}>
              {loading ? '—' : item.value}
            </p>
          </div>
        ))}
      </section>

      {error && (
        <div
          role="alert"
          className="rounded-xl bg-red-50 border border-red-200 p-4 flex items-start gap-2.5 text-sm text-red-800"
        >
          <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" aria-hidden="true" />
          <div className="space-y-1">
            <p>{error}</p>
            {error.includes('firestore.rules') && (
              <p className="text-xs text-red-700">
                Publish <code className="px-1 py-0.5 rounded bg-red-100 font-mono text-[11px]">firestore.rules</code>{' '}
                in Firebase Console (Firestore Database → Rules) or run{' '}
                <code className="px-1.5 py-0.5 rounded bg-red-100 font-mono text-[11px]">
                  firebase deploy --only firestore:rules,firestore:indexes
                </code>{' '}
                from a Firebase project owner account to activate the Leads collection.
              </p>
            )}
          </div>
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

      {/* Search & Filters */}
      <div className="rounded-2xl bg-white border border-[#E8ECF4] p-4 flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search
            className="w-4 h-4 text-[#8F95A5] absolute left-3.5 top-1/2 -translate-y-1/2"
            aria-hidden="true"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by contact name, email, organisation, or notes..."
            className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-[#E8ECF4] text-sm text-[#0B0B0F] focus:outline-none focus:border-[#2D62FF]"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          <select
            aria-label="Filter leads by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'ALL' | LeadStatus)}
            className="px-3.5 py-2 rounded-xl border border-[#E8ECF4] bg-white text-xs font-semibold text-[#0B0B0F]"
          >
            <option value="ALL">All Statuses</option>
            {ALLOWED_LEAD_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter leads by source"
            value={sourceFilter}
            onChange={(e) => setSourceFilter(e.target.value as 'ALL' | LeadSource)}
            className="px-3.5 py-2 rounded-xl border border-[#E8ECF4] bg-white text-xs font-semibold text-[#0B0B0F]"
          >
            <option value="ALL">All Sources</option>
            {ALLOWED_LEAD_SOURCES.map((src) => (
              <option key={src} value={src}>
                {src}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Leads Table */}
      <div className="rounded-2xl bg-white border border-[#E8ECF4] overflow-hidden">
        {loading ? (
          <div className="p-12 flex justify-center">
            <Loader2 className="w-6 h-6 text-[#2D62FF] animate-spin" aria-hidden="true" />
          </div>
        ) : filteredLeads.length === 0 ? (
          <div className="p-12 text-center space-y-2.5">
            <Briefcase className="w-8 h-8 text-[#8F95A5] mx-auto" aria-hidden="true" />
            <p className="text-sm font-semibold text-[#0B0B0F]">
              {leads.length === 0 ? 'No leads recorded yet' : 'No matching leads'}
            </p>
            <p className="text-xs text-[#8F95A5] max-w-md mx-auto">
              {leads.length === 0
                ? 'Add a lead manually or promote a contact enquiry from Enquiries into your pipeline.'
                : 'Try clearing your search term or status filter.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#F7F9FC] border-b border-[#E8ECF4] text-xs uppercase tracking-wider text-[#8F95A5]">
                <tr>
                  <th className="px-5 py-3 font-semibold">Contact</th>
                  <th className="px-4 py-3 font-semibold">Organisation / Source</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold">Updated</th>
                  <th className="px-5 py-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8ECF4]">
                {filteredLeads.map((lead) => (
                  <tr key={lead.id} className="hover:bg-[#FAFBFE]">
                    <td className="px-5 py-3.5">
                      <button
                        type="button"
                        onClick={() => void openDetailDrawer(lead)}
                        className="font-semibold text-[#0B0B0F] hover:text-[#2D62FF] text-left cursor-pointer"
                      >
                        {lead.name}
                      </button>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <span className="text-xs text-[#8F95A5]">{lead.email}</span>
                        <button
                          type="button"
                          onClick={() => void handleCopyEmail(lead)}
                          title="Copy email"
                          className="text-[#8F95A5] hover:text-[#2D62FF] cursor-pointer"
                        >
                          {copiedId === lead.id ? (
                            <Check className="w-3 h-3 text-[#16A34A]" aria-hidden="true" />
                          ) : (
                            <Copy className="w-3 h-3" aria-hidden="true" />
                          )}
                        </button>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-[#525866]">
                      <p className="font-medium text-[#0B0B0F]">
                        {lead.organisation || 'Individual / Unspecified'}
                      </p>
                      <p className="text-[#8F95A5]">
                        {lead.leadSource}
                        {lead.enquiryType ? ` · ${lead.enquiryType}` : ''}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <select
                        aria-label={`Change status for ${lead.name}`}
                        value={lead.status}
                        disabled={busy}
                        onChange={(e) =>
                          void handleQuickStatusChange(lead, e.target.value as LeadStatus)
                        }
                        className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer ${statusBadgeStyle(
                          lead.status
                        )}`}
                      >
                        {ALLOWED_LEAD_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3.5 text-xs font-mono text-[#8F95A5] whitespace-nowrap">
                      {lead.updatedAt ? new Date(lead.updatedAt).toLocaleDateString() : '—'}
                    </td>
                    <td className="px-5 py-3.5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => void openDetailDrawer(lead)}
                          className="px-2.5 py-1.5 rounded-lg border border-[#E8ECF4] text-xs font-semibold text-[#0B0B0F] hover:border-[#2D62FF] hover:text-[#2D62FF] cursor-pointer"
                        >
                          Notes
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditModal(lead)}
                          title="Edit lead"
                          className="p-1.5 rounded-lg border border-[#E8ECF4] text-[#525866] hover:text-[#2D62FF] cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                        {role === 'super_admin' && (
                          <button
                            type="button"
                            onClick={() => setConfirmDelete(lead)}
                            title="Delete lead"
                            className="p-1.5 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create / Edit Lead Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#0B0B0F]/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="lead-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setModalOpen(false);
          }}
        >
          <div className="bg-white rounded-2xl max-w-lg w-full max-h-[88vh] overflow-y-auto p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#E8ECF4] pb-3">
              <h2 id="lead-modal-title" className="font-display text-lg font-bold text-[#0B0B0F]">
                {editingLead ? 'Edit Lead' : 'Add New Lead'}
              </h2>
              <button
                type="button"
                aria-label="Close lead form"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg text-[#525866] hover:bg-[#F7F9FC] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveLead} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="lead-name" className="block text-xs font-semibold text-[#0B0B0F]">
                    Contact Name *
                  </label>
                  <input
                    id="lead-name"
                    type="text"
                    required
                    maxLength={120}
                    value={form.name}
                    onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl border border-[#E8ECF4] text-sm"
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="lead-email" className="block text-xs font-semibold text-[#0B0B0F]">
                    Email *
                  </label>
                  <input
                    id="lead-email"
                    type="email"
                    required
                    maxLength={254}
                    value={form.email}
                    onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl border border-[#E8ECF4] text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="lead-org" className="block text-xs font-semibold text-[#0B0B0F]">
                    Organisation / School
                  </label>
                  <input
                    id="lead-org"
                    type="text"
                    maxLength={160}
                    value={form.organisation}
                    onChange={(e) => setForm((p) => ({ ...p, organisation: e.target.value }))}
                    placeholder="University or partner name"
                    className="w-full px-3 py-2 rounded-xl border border-[#E8ECF4] text-sm"
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="lead-source" className="block text-xs font-semibold text-[#0B0B0F]">
                    Lead Source
                  </label>
                  <select
                    id="lead-source"
                    value={form.leadSource}
                    onChange={(e) => setForm((p) => ({ ...p, leadSource: e.target.value as LeadSource }))}
                    className="w-full px-3 py-2 rounded-xl border border-[#E8ECF4] text-sm bg-white"
                  >
                    {ALLOWED_LEAD_SOURCES.map((src) => (
                      <option key={src} value={src}>
                        {src}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="lead-status" className="block text-xs font-semibold text-[#0B0B0F]">
                    Status
                  </label>
                  <select
                    id="lead-status"
                    value={form.status}
                    onChange={(e) => setForm((p) => ({ ...p, status: e.target.value as LeadStatus }))}
                    className="w-full px-3 py-2 rounded-xl border border-[#E8ECF4] text-sm bg-white"
                  >
                    {ALLOWED_LEAD_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="lead-assigned" className="block text-xs font-semibold text-[#0B0B0F]">
                    Assigned To
                  </label>
                  <input
                    id="lead-assigned"
                    type="text"
                    maxLength={128}
                    value={form.assignedTo}
                    onChange={(e) => setForm((p) => ({ ...p, assignedTo: e.target.value }))}
                    placeholder="Owner email or UID"
                    className="w-full px-3 py-2 rounded-xl border border-[#E8ECF4] text-sm"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="lead-type" className="block text-xs font-semibold text-[#0B0B0F]">
                  Topic / Enquiry Type
                </label>
                <input
                  id="lead-type"
                  type="text"
                  maxLength={80}
                  value={form.enquiryType}
                  onChange={(e) => setForm((p) => ({ ...p, enquiryType: e.target.value }))}
                  placeholder="Campus Partnership, Pilot Program, Press, etc."
                  className="w-full px-3 py-2 rounded-xl border border-[#E8ECF4] text-sm"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="lead-notes" className="block text-xs font-semibold text-[#0B0B0F]">
                  Summary Notes
                </label>
                <textarea
                  id="lead-notes"
                  rows={4}
                  maxLength={5000}
                  value={form.notes}
                  onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))}
                  className="w-full px-3 py-2 rounded-xl border border-[#E8ECF4] text-sm"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-[#E8ECF4]">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-[#E8ECF4] text-xs font-semibold text-[#525866] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={busy}
                  className="px-4 py-2 rounded-xl bg-[#2D62FF] text-white text-xs font-semibold hover:bg-[#1E50E8] disabled:opacity-60 cursor-pointer"
                >
                  {busy ? 'Saving...' : editingLead ? 'Save Changes' : 'Create Lead'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Lead Detail & Follow-up Notes Drawer Modal */}
      {detailLead && (
        <div
          className="fixed inset-0 z-50 bg-[#0B0B0F]/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="lead-detail-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setDetailLead(null);
          }}
        >
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[88vh] flex flex-col overflow-hidden shadow-2xl">
            <div className="px-6 py-4 border-b border-[#E8ECF4] flex items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className={`px-2 py-0.5 rounded-md text-[11px] font-semibold ${statusBadgeStyle(detailLead.status)}`}>
                    {detailLead.status}
                  </span>
                  <span className="text-xs text-[#8F95A5]">{detailLead.leadSource}</span>
                </div>
                <h2 id="lead-detail-title" className="font-display text-lg font-bold text-[#0B0B0F] mt-1">
                  {detailLead.name}
                </h2>
                <p className="text-xs text-[#525866]">
                  {detailLead.email}
                  {detailLead.organisation ? ` · ${detailLead.organisation}` : ''}
                </p>
              </div>
              <button
                type="button"
                aria-label="Close lead details"
                onClick={() => setDetailLead(null)}
                className="p-1.5 rounded-lg text-[#525866] hover:bg-[#F7F9FC] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-5 flex-1">
              {detailLead.notes && (
                <div className="rounded-xl bg-[#F7F9FC] border border-[#E8ECF4] p-4 space-y-1">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#8F95A5]">
                    Lead Summary
                  </p>
                  <p className="text-sm text-[#0B0B0F] whitespace-pre-wrap leading-relaxed">
                    {detailLead.notes}
                  </p>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-3">
                <a
                  href={`mailto:${detailLead.email}?subject=${encodeURIComponent(`StudPal — Following up`)}`}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E8ECF4] text-xs font-semibold text-[#2D62FF] hover:bg-[#F5F8FF]"
                >
                  <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Send Email</span>
                </a>
                <button
                  type="button"
                  onClick={() => openEditModal(detailLead)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E8ECF4] text-xs font-semibold text-[#0B0B0F] hover:border-[#2D62FF] cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Edit Details</span>
                </button>
              </div>

              {/* Follow-Up Notes Form */}
              <form onSubmit={handleAddNote} className="space-y-2.5 pt-2 border-t border-[#E8ECF4]">
                <label htmlFor="lead-new-note" className="block text-xs font-semibold text-[#0B0B0F]">
                  Add Follow-Up Note
                </label>
                <textarea
                  id="lead-new-note"
                  rows={2}
                  maxLength={2000}
                  value={newNoteText}
                  onChange={(e) => setNewNoteText(e.target.value)}
                  placeholder="Log outreach call, next follow-up date, or decision maker notes..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8ECF4] text-sm focus:outline-none focus:border-[#2D62FF]"
                />
                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={savingNote || !newNoteText.trim()}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#2D62FF] text-white text-xs font-semibold hover:bg-[#1E50E8] disabled:opacity-50 cursor-pointer"
                  >
                    {savingNote ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                    ) : (
                      <MessageSquarePlus className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                    <span>Save Note</span>
                  </button>
                </div>
              </form>

              {/* Notes Timeline */}
              <div className="space-y-3">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#8F95A5]">
                  Follow-Up History
                </p>
                {notesLoading ? (
                  <div className="py-6 flex justify-center">
                    <Loader2 className="w-5 h-5 text-[#2D62FF] animate-spin" aria-hidden="true" />
                  </div>
                ) : leadNotes.length === 0 ? (
                  <p className="text-xs text-[#8F95A5]">No follow-up notes logged yet.</p>
                ) : (
                  <ul className="space-y-2.5">
                    {leadNotes.map((note) => (
                      <li
                        key={note.id}
                        className="rounded-xl border border-[#E8ECF4] bg-white p-3.5 space-y-1"
                      >
                        <div className="flex items-center justify-between gap-2 text-[11px] text-[#8F95A5]">
                          <span className="font-semibold text-[#0B0B0F]">{note.authorName}</span>
                          <time className="font-mono">
                            {note.createdAt ? new Date(note.createdAt).toLocaleString() : 'Just now'}
                          </time>
                        </div>
                        <p className="text-sm text-[#525866] whitespace-pre-wrap">{note.note}</p>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {confirmDelete && (
        <div
          className="fixed inset-0 z-50 bg-[#0B0B0F]/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="lead-delete-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setConfirmDelete(null);
          }}
        >
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4">
            <h3 id="lead-delete-title" className="font-display text-lg font-bold text-[#0B0B0F]">
              Delete Lead?
            </h3>
            <p className="text-sm text-[#525866]">
              Permanently remove <span className="font-semibold text-[#0B0B0F]">{confirmDelete.name}</span>{' '}
              from the Leads pipeline?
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
                onClick={() => void handleDeleteLead()}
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

export default AdminLeads;
