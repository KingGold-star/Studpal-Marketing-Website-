import React, { useEffect, useMemo, useState } from 'react';
import type { DocumentData, QueryDocumentSnapshot } from 'firebase/firestore';
import { AlertCircle, History, Loader2, RefreshCw, Search } from 'lucide-react';
import { listActivityLogs } from '../../firebase/services';
import type { ActivityLogRecord } from '../../firebase/types';
import { formatFirebaseError } from '../../firebase/errorHandling';
import { useAdminNoIndexMeta } from '../../components/admin/AdminGuard';

export function AdminActivityLogs() {
  useAdminNoIndexMeta('Activity Logs');
  const [logs, setLogs] = useState<ActivityLogRecord[]>([]);
  const [cursor, setCursor] = useState<QueryDocumentSnapshot<DocumentData> | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [resourceFilter, setResourceFilter] = useState<string>('ALL');
  const [actionFilter, setActionFilter] = useState<string>('ALL');

  const loadInitial = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await listActivityLogs({ pageSize: 25 });
      setLogs(res.items);
      setCursor(res.lastDoc);
      setHasMore(res.hasMore);
    } catch (err) {
      setError(formatFirebaseError(err, 'Failed to load audit activity logs.'));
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
      const res = await listActivityLogs({ pageSize: 25, cursor });
      setLogs((prev) => [...prev, ...res.items]);
      setCursor(res.lastDoc);
      setHasMore(res.hasMore);
    } catch (err) {
      setError(formatFirebaseError(err, 'Failed to load older logs.'));
    } finally {
      setLoadingMore(false);
    }
  };

  const resourceTypes = useMemo(() => {
    const set = new Set<string>();
    for (const log of logs) {
      if (log.resourceType) set.add(log.resourceType);
    }
    return Array.from(set).sort();
  }, [logs]);

  const actionTypes = useMemo(() => {
    const set = new Set<string>();
    for (const log of logs) {
      if (log.action) set.add(log.action);
    }
    return Array.from(set).sort();
  }, [logs]);

  const filteredLogs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return logs.filter((log) => {
      if (resourceFilter !== 'ALL' && log.resourceType !== resourceFilter) return false;
      if (actionFilter !== 'ALL' && log.action !== actionFilter) return false;
      if (!q) return true;
      return (
        log.action.toLowerCase().includes(q) ||
        log.description.toLowerCase().includes(q) ||
        log.adminEmail.toLowerCase().includes(q) ||
        log.resourceId.toLowerCase().includes(q) ||
        log.resourceType.toLowerCase().includes(q)
      );
    });
  }, [logs, searchQuery, resourceFilter, actionFilter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-display text-2xl font-bold text-[#0B0B0F] tracking-tight">
            Audit Activity Logs
          </h1>
          <p className="text-sm text-[#8F95A5]">
            Append-only Firestore record of genuine administrative actions. Logs cannot be modified
            or deleted from the client.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void loadInitial()}
          disabled={loading}
          className="min-h-[40px] inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-[#E8ECF4] text-xs font-semibold text-[#0B0B0F] hover:border-[#2D62FF]/40 hover:text-[#2D62FF] cursor-pointer self-start sm:self-auto"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
          <span>Refresh</span>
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

      {/* Search & Resource/Action Filters */}
      {logs.length > 0 && (
        <div className="rounded-xl bg-white border border-[#E8ECF4] p-4 flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search
              className="w-4 h-4 text-[#8F95A5] absolute left-3.5 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter logs by action, administrator email, resource, or description..."
              className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-[#E8ECF4] text-sm text-[#0B0B0F] focus:outline-none focus:border-[#2D62FF]"
            />
          </div>
          <select
            aria-label="Filter by action"
            value={actionFilter}
            onChange={(e) => setActionFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-[#E8ECF4] bg-white text-xs font-semibold text-[#0B0B0F]"
          >
            <option value="ALL">All Actions</option>
            {actionTypes.map((action) => (
              <option key={action} value={action}>
                {action}
              </option>
            ))}
          </select>
          <select
            aria-label="Filter by resource type"
            value={resourceFilter}
            onChange={(e) => setResourceFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-[#E8ECF4] bg-white text-xs font-semibold text-[#0B0B0F]"
          >
            <option value="ALL">All Resources</option>
            {resourceTypes.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </div>
      )}

      <div className="rounded-xl bg-white border border-[#E8ECF4] overflow-hidden">
        {loading ? (
          <div className="p-12 flex justify-center">
            <Loader2 className="w-6 h-6 text-[#2D62FF] animate-spin" aria-hidden="true" />
          </div>
        ) : filteredLogs.length === 0 ? (
          <div className="p-12 text-center space-y-2">
            <History className="w-8 h-8 text-[#8F95A5] mx-auto" aria-hidden="true" />
            <p className="text-sm font-semibold text-[#0B0B0F]">
              {logs.length === 0 ? 'No audit logs recorded yet' : 'No matching activity records'}
            </p>
            <p className="text-xs text-[#8F95A5]">
              {logs.length === 0
                ? 'Publishing articles, updating SEO or JSON-LD, managing settings, and triaging enquiries are logged automatically.'
                : 'Try clearing your search filter.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#F7F9FC] border-b border-[#E8ECF4] text-xs text-[#8F95A5]">
                <tr>
                  <th className="px-5 py-3 font-semibold">Action</th>
                  <th className="px-4 py-3 font-semibold">Description</th>
                  <th className="px-4 py-3 font-semibold">Administrator</th>
                  <th className="px-5 py-3 font-semibold text-right">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8ECF4]">
                {filteredLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-[#FAFBFE]">
                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <span className="font-mono text-xs font-semibold text-[#2D62FF]">
                        {log.action}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-sm text-[#0B0B0F]">
                      <p>{log.description}</p>
                      <p className="text-[11px] font-mono text-[#8F95A5]">
                        {log.resourceType}/{log.resourceId}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-[#525866]">{log.adminEmail}</td>
                    <td className="px-5 py-3.5 text-xs font-mono text-[#8F95A5] text-right whitespace-nowrap tabular-nums">
                      {log.timestamp ? new Date(log.timestamp).toLocaleString() : '—'}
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
              {loadingMore ? 'Loading...' : 'Load Older Activity'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminActivityLogs;
