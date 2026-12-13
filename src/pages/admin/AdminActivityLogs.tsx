import React, { useEffect, useState } from 'react';
import type { DocumentData, QueryDocumentSnapshot } from 'firebase/firestore';
import { AlertCircle, History, Loader2, RefreshCw } from 'lucide-react';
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

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#0B0B0F]">Audit Activity Logs</h1>
          <p className="text-sm text-[#525866]">
            Append-only Firestore record of administrative actions. Logs cannot be modified or
            deleted from the client.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void loadInitial()}
          disabled={loading}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-[#E8ECF4] text-xs font-semibold text-[#0B0B0F] hover:bg-[#F5F8FF] cursor-pointer self-start"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </button>
      </div>

      {error && (
        <div role="alert" className="rounded-xl bg-red-50 border border-red-200 p-4 flex items-start gap-2.5 text-sm text-red-800">
          <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <div className="rounded-2xl bg-white border border-[#E8ECF4] overflow-hidden">
        {loading ? (
          <div className="p-12 flex justify-center">
            <Loader2 className="w-6 h-6 text-[#2D62FF] animate-spin" />
          </div>
        ) : logs.length === 0 ? (
          <div className="p-12 text-center space-y-2">
            <History className="w-8 h-8 text-[#8F95A5] mx-auto" />
            <p className="text-sm font-semibold text-[#0B0B0F]">No audit logs recorded yet</p>
            <p className="text-xs text-[#8F95A5]">
              Publishing posts, updating SEO metadata, uploading media, and triaging enquiries are
              logged automatically.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#F7F9FC] border-b border-[#E8ECF4] text-xs uppercase tracking-wider text-[#8F95A5]">
                <tr>
                  <th className="px-5 py-3 font-semibold">Action</th>
                  <th className="px-4 py-3 font-semibold">Description</th>
                  <th className="px-4 py-3 font-semibold">Administrator</th>
                  <th className="px-5 py-3 font-semibold text-right">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8ECF4]">
                {logs.map((log) => (
                  <tr key={log.id} className="hover:bg-[#FAFBFE]">
                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <span className="inline-block px-2 py-0.5 rounded-md bg-[#F5F8FF] text-[#2D62FF] font-mono text-xs font-semibold">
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
                    <td className="px-5 py-3.5 text-xs font-mono text-[#8F95A5] text-right whitespace-nowrap">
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
