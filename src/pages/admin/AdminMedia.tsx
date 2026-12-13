import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Check,
  CloudOff,
  Copy,
  Image as ImageIcon,
  Search,
} from 'lucide-react';
import { listAdminMedia } from '../../firebase/services';
import { firebaseProjectMeta } from '../../firebase/config';
import type { MediaAssetRecord } from '../../firebase/types';
import { formatFirebaseError } from '../../firebase/errorHandling';
import { useAdminNoIndexMeta } from '../../components/admin/AdminGuard';

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function AdminMedia() {
  useAdminNoIndexMeta('Media Library');

  const [assets, setAssets] = useState<MediaAssetRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    listAdminMedia(100)
      .then((list) => {
        if (active) setAssets(list);
      })
      .catch((err) => {
        if (active) setError(formatFirebaseError(err, 'Failed to read media metadata from Firestore.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return assets;
    return assets.filter(
      (a) =>
        a.originalName.toLowerCase().includes(q) ||
        a.altText.toLowerCase().includes(q) ||
        a.fileType.toLowerCase().includes(q)
    );
  }, [assets, searchQuery]);

  const handleCopyUrl = async (asset: MediaAssetRecord) => {
    try {
      await navigator.clipboard.writeText(asset.downloadURL);
      setCopiedId(asset.id);
      window.setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // Clipboard API unavailable
    }
  };

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="font-display text-2xl font-bold text-[#0B0B0F] tracking-tight">
          Media Library
        </h1>
        <p className="text-sm text-[#8F95A5]">
          Read-only catalog of Firestore media metadata records.
        </p>
      </div>

      {/* Explicit Firebase Storage Unavailable State */}
      <section
        role="status"
        aria-label="Firebase Storage status"
        className="rounded-xl bg-white border border-amber-200 p-5 flex items-start gap-3.5"
      >
        <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200 text-[#D97706] flex items-center justify-center shrink-0">
          <CloudOff className="w-5 h-5" aria-hidden="true" />
        </div>
        <div className="space-y-1.5 min-w-0">
          <h2 className="font-display text-sm font-bold text-[#0B0B0F]">
            Firebase Storage Unavailable — Uploads Disabled
          </h2>
          <p className="text-xs text-[#525866] leading-relaxed">
            This project runs on the Firebase Spark plan and Firebase Storage (
            <span className="font-mono text-[#0B0B0F]">{firebaseProjectMeta.storageBucket}</span>)
            is explicitly deferred without requiring a billing upgrade. Direct file uploads are
            disabled.
          </p>
          <p className="text-xs text-[#8F95A5]">
            Existing marketing imagery continues to serve from static web assets, and hosted HTTPS
            or <span className="font-mono">/assets/...</span> image URLs remain fully supported in
            Blog, SEO, and Website Settings.
          </p>
        </div>
      </section>

      {error && (
        <div
          role="alert"
          className="rounded-xl bg-red-50 border border-red-200 p-4 flex items-start gap-2.5 text-sm text-red-800"
        >
          <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {/* Search existing Firestore metadata records */}
      {assets.length > 0 && (
        <div className="relative">
          <Search
            className="w-4 h-4 text-[#8F95A5] absolute left-3.5 top-1/2 -translate-y-1/2"
            aria-hidden="true"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter media metadata by filename, alt text, or format..."
            className="w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-white border border-[#E8ECF4] text-sm text-[#0B0B0F] focus:outline-none focus:border-[#2D62FF] focus:ring-2 focus:ring-[#2D62FF]/15"
          />
        </div>
      )}

      {/* Media Records List */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4" aria-busy="true">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-44 rounded-xl bg-white border border-[#E8ECF4] animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-xl bg-white border border-[#E8ECF4] p-10 text-center space-y-2">
          <ImageIcon className="w-8 h-8 text-[#8F95A5] mx-auto" aria-hidden="true" />
          <p className="text-sm font-semibold text-[#0B0B0F]">
            {assets.length === 0 ? 'No media records stored in Firestore' : 'No matching media records'}
          </p>
          <p className="text-xs text-[#8F95A5] max-w-md mx-auto">
            {assets.length === 0
              ? 'Once Firebase Storage is enabled in a future phase, uploaded assets and their metadata will be listed here.'
              : 'Try clearing your search filter to view all recorded media metadata.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((asset) => (
            <article
              key={asset.id}
              className="rounded-xl bg-white border border-[#E8ECF4] overflow-hidden flex flex-col"
            >
              <div className="aspect-[16/10] bg-[#F7F9FC] border-b border-[#E8ECF4] overflow-hidden">
                <img
                  src={asset.downloadURL}
                  alt={asset.altText || asset.originalName}
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                <div className="space-y-1">
                  <p className="text-sm font-semibold text-[#0B0B0F] truncate">
                    {asset.originalName}
                  </p>
                  <p className="text-[11px] font-mono text-[#8F95A5] tabular-nums">
                    {asset.fileType.replace('image/', '').toUpperCase()} ·{' '}
                    {formatBytes(asset.fileSize)}
                  </p>
                  {asset.altText && (
                    <p className="text-xs text-[#525866] line-clamp-2">Alt: {asset.altText}</p>
                  )}
                </div>

                <div className="pt-2 border-t border-[#E8ECF4]">
                  <button
                    type="button"
                    onClick={() => void handleCopyUrl(asset)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#E8ECF4] text-xs font-semibold text-[#0B0B0F] hover:border-[#2D62FF]/40 hover:text-[#2D62FF] transition-colors cursor-pointer"
                  >
                    {copiedId === asset.id ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#2D62FF]" aria-hidden="true" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Copy URL</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

export default AdminMedia;
