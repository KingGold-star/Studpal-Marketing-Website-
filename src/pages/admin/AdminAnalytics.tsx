import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  BarChart3,
  CheckCircle2,
  Loader2,
  RefreshCw,
  SlidersHorizontal,
} from 'lucide-react';
import { listAnalyticsSnapshots } from '../../firebase/services';
import type { AnalyticsRange, AnalyticsSnapshotRecord } from '../../firebase/types';
import { formatFirebaseError } from '../../firebase/errorHandling';
import { useAdminNoIndexMeta } from '../../components/admin/AdminGuard';
import {
  DEFAULT_GTM_CONTAINER_ID as GTM_CONTAINER_ID,
  DEFAULT_GA_MEASUREMENT_ID as GA4_MEASUREMENT_ID,
} from '../../analytics/analytics';

export function AdminAnalytics() {
  useAdminNoIndexMeta('GA4 Analytics');
  const [range, setRange] = useState<AnalyticsRange>('28d');
  const [snapshots, setSnapshots] = useState<AnalyticsSnapshotRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadSnapshots = async (selectedRange: AnalyticsRange) => {
    setLoading(true);
    setError(null);
    try {
      const data = await listAnalyticsSnapshots(selectedRange);
      setSnapshots(data);
    } catch (err) {
      setError(formatFirebaseError(err, 'Failed to query analytics snapshots.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadSnapshots(range);
  }, [range]);

  const latest = snapshots[0] || null;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#0B0B0F]">
            Google Analytics 4 Reporting
          </h1>
          <p className="text-sm text-[#525866]">
            Server-side GA4 Data API reporting snapshots stored in Firestore. Never displays
            fabricated metrics.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(['7d', '28d', '90d'] as const).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRange(r)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${
                range === r
                  ? 'bg-[#2D62FF] text-white'
                  : 'bg-white border border-[#E8ECF4] text-[#525866]'
              }`}
            >
              Last {r}
            </button>
          ))}
          <button
            type="button"
            onClick={() => void loadSnapshots(range)}
            disabled={loading}
            className="p-2 rounded-xl bg-white border border-[#E8ECF4] text-[#525866] hover:text-[#2D62FF] cursor-pointer"
            title="Refresh"
            aria-label="Refresh GA4 report"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Frontend Tracking Status */}
      <div className="rounded-2xl bg-white border border-[#E8ECF4] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
          <div className="space-y-0.5">
            <p className="text-sm font-semibold text-[#0B0B0F]">
              Public Website Tracking Preserved
            </p>
            <p className="text-xs text-[#525866]">
              GTM container <span className="font-mono font-semibold">{GTM_CONTAINER_ID}</span>{' '}
              manages GA4 property{' '}
              <span className="font-mono font-semibold">{GA4_MEASUREMENT_ID}</span> without
              duplicate tags.
            </p>
          </div>
        </div>
      </div>

      {error && (
        <div role="alert" className="rounded-xl bg-red-50 border border-red-200 p-4 flex items-start gap-2.5 text-sm text-red-800">
          <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="rounded-2xl bg-white border border-[#E8ECF4] p-12 flex justify-center">
          <Loader2 className="w-6 h-6 text-[#2D62FF] animate-spin" />
        </div>
      ) : !latest ? (
        <div className="rounded-2xl bg-white border border-[#E8ECF4] p-8 space-y-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#F5F8FF] border border-[#2D62FF]/20 flex items-center justify-center text-[#2D62FF] shrink-0">
              <SlidersHorizontal className="w-5 h-5" />
            </div>
            <div className="space-y-1.5">
              <h2 className="font-display text-lg font-bold text-[#0B0B0F]">
                GA4 Data API Connection Required
              </h2>
              <p className="text-sm text-[#525866] leading-relaxed max-w-2xl">
                No server-side GA4 reporting snapshots exist in Firestore for the selected{' '}
                <strong>{range}</strong> window yet. To keep GA4 service account credentials secure
                off the frontend, analytics reports are synced via the server-side{' '}
                <code className="font-mono text-xs bg-[#F5F8FF] px-1.5 py-0.5 rounded">
                  fetchGa4Report
                </code>{' '}
                Cloud Function.
              </p>
            </div>
          </div>

          <ol className="list-decimal pl-5 space-y-1.5 text-xs text-[#525866] leading-relaxed">
            <li>
              Grant your Firebase project&apos;s Cloud Functions service account{' '}
              <strong>Viewer</strong> access on the StudPal GA4 property (
              <span className="font-mono">{GA4_MEASUREMENT_ID}</span>).
            </li>
            <li>
              Store your numeric GA4 Property ID in Firebase Secret Manager as{' '}
              <code className="font-mono">GA4_PROPERTY_ID</code>.
            </li>
            <li>
              Deploy <code className="font-mono">functions/</code> using Firebase CLI and trigger{' '}
              <code className="font-mono">fetchGa4Report</code> to write live snapshots into{' '}
              <code className="font-mono">analyticsSnapshots</code>.
            </li>
          </ol>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-2xl bg-white border border-[#E8ECF4] p-5 space-y-1">
              <p className="text-xs font-semibold text-[#525866]">Users ({range})</p>
              <p className="font-display text-3xl font-bold text-[#0B0B0F] tabular-nums">
                {latest.users.toLocaleString()}
              </p>
            </div>
            <div className="rounded-2xl bg-white border border-[#E8ECF4] p-5 space-y-1">
              <p className="text-xs font-semibold text-[#525866]">Sessions ({range})</p>
              <p className="font-display text-3xl font-bold text-[#0B0B0F] tabular-nums">
                {latest.sessions.toLocaleString()}
              </p>
            </div>
            <div className="rounded-2xl bg-white border border-[#E8ECF4] p-5 space-y-1">
              <p className="text-xs font-semibold text-[#525866]">Page Views ({range})</p>
              <p className="font-display text-3xl font-bold text-[#0B0B0F] tabular-nums">
                {latest.pageViews.toLocaleString()}
              </p>
            </div>
            <div className="rounded-2xl bg-white border border-[#E8ECF4] p-5 space-y-1">
              <p className="text-xs font-semibold text-[#525866]">Engagement Rate</p>
              <p className="font-display text-3xl font-bold text-[#0B0B0F] tabular-nums">
                {(latest.engagementRate * 100).toFixed(1)}%
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="rounded-2xl bg-white border border-[#E8ECF4] p-5 space-y-3">
              <div className="flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-[#2D62FF]" />
                <h2 className="font-display text-sm font-bold text-[#0B0B0F]">Top Landing Pages</h2>
              </div>
              <ul className="divide-y divide-[#E8ECF4] text-xs">
                {latest.topPages.map((p) => (
                  <li key={p.path} className="py-2 flex justify-between gap-2">
                    <span className="font-mono text-[#0B0B0F] truncate">{p.path}</span>
                    <span className="font-semibold text-[#525866] tabular-nums">
                      {p.views.toLocaleString()}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl bg-white border border-[#E8ECF4] p-5 space-y-3">
              <h2 className="font-display text-sm font-bold text-[#0B0B0F]">Top Traffic Sources</h2>
              <ul className="divide-y divide-[#E8ECF4] text-xs">
                {latest.trafficSources.map((src) => (
                  <li key={src.source} className="py-2 flex justify-between gap-2">
                    <span className="text-[#0B0B0F] truncate">{src.source}</span>
                    <span className="font-semibold text-[#525866] tabular-nums">
                      {src.sessions.toLocaleString()}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl bg-white border border-[#E8ECF4] p-5 space-y-3">
              <h2 className="font-display text-sm font-bold text-[#0B0B0F]">Device Categories</h2>
              <ul className="divide-y divide-[#E8ECF4] text-xs">
                {latest.deviceCategories.map((dev) => (
                  <li key={dev.device} className="py-2 flex justify-between gap-2">
                    <span className="capitalize text-[#0B0B0F]">{dev.device}</span>
                    <span className="font-semibold text-[#525866] tabular-nums">
                      {dev.sessions.toLocaleString()}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <p className="text-xs font-mono text-[#8F95A5]">
            Snapshot date: {latest.date}
            {latest.updatedAt ? ` · Synced ${new Date(latest.updatedAt).toLocaleString()}` : ''}
          </p>
        </div>
      )}
    </div>
  );
}

export default AdminAnalytics;
