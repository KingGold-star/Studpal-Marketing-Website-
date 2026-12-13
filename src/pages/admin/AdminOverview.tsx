import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  FileEdit,
  FileText,
  FolderOpen,
  Globe,
  History,
  Inbox,
  Lock,
  MailOpen,
  Plus,
  RefreshCw,
} from 'lucide-react';
import { useFirebaseAuth } from '../../firebase/authContext';
import {
  fetchDashboardSummary,
  type DashboardSummaryCounts,
} from '../../firebase/services';
import {
  ROLE_LABELS,
  canManageBlogs,
  canManageEnquiries,
  canManageSeo,
  type BlogPostStatus,
  type EnquiryStatus,
} from '../../firebase/types';
import { useAdminNoIndexMeta } from '../../components/admin/AdminGuard';
import { formatFirebaseError } from '../../firebase/errorHandling';

function formatShortDate(iso: string | null): string {
  if (!iso) return 'Just now';
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return 'Recently';
  return parsed.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function formatDateTime(iso: string | null): string {
  if (!iso) return 'Just now';
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return 'Recently';
  return parsed.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function blogStatusTone(status: BlogPostStatus): string {
  if (status === 'Published') return 'text-[#16A34A]';
  if (status === 'Draft') return 'text-[#D97706]';
  return 'text-[#8F95A5]';
}

function enquiryStatusTone(status: EnquiryStatus): string {
  if (status === 'New') return 'text-[#2D62FF]';
  if (status === 'In Progress') return 'text-[#D97706]';
  if (status === 'Resolved') return 'text-[#16A34A]';
  return 'text-[#8F95A5]';
}

interface SummaryCardConfig {
  id: string;
  label: string;
  value: number | null;
  emptySublabel: string;
  populatedSublabel: (count: number) => string;
  to: string;
  icon: React.ComponentType<{ className?: string }>;
  permitted: boolean;
  error?: string;
}

export function AdminOverview() {
  useAdminNoIndexMeta('Dashboard');
  const { adminProfile, role } = useFirebaseAuth();
  const [summary, setSummary] = useState<DashboardSummaryCounts | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadSummary = useCallback(async () => {
    if (!role) return;
    setLoading(true);
    setError(null);
    try {
      const data = await fetchDashboardSummary(role);
      setSummary(data);
    } catch (err) {
      setError(formatFirebaseError(err, 'Failed to load dashboard overview from Firestore.'));
    } finally {
      setLoading(false);
    }
  }, [role]);

  useEffect(() => {
    void loadSummary();
  }, [loadSummary]);

  const blogsAllowed = canManageBlogs(role);
  const enquiriesAllowed = canManageEnquiries(role);
  const seoAllowed = canManageSeo(role);

  const summaryCards: SummaryCardConfig[] = [
    {
      id: 'published-blogs',
      label: 'Published Blog Posts',
      value: summary?.publishedBlogs ?? null,
      emptySublabel: 'No published posts in Firestore yet',
      populatedSublabel: (count) =>
        count === 1 ? '1 article live on StudPal' : `${count} articles live on StudPal`,
      to: '/adminoffice/blog',
      icon: FileText,
      permitted: blogsAllowed,
      error: summary?.errors.blogs,
    },
    {
      id: 'draft-blogs',
      label: 'Draft Blog Posts',
      value: summary?.draftBlogs ?? null,
      emptySublabel: 'No drafts awaiting review',
      populatedSublabel: (count) =>
        count === 1 ? '1 draft in progress' : `${count} drafts in progress`,
      to: '/adminoffice/blog',
      icon: FileEdit,
      permitted: blogsAllowed,
      error: summary?.errors.blogs,
    },
    {
      id: 'total-enquiries',
      label: 'Total Contact Enquiries',
      value: summary?.totalEnquiries ?? null,
      emptySublabel: 'No enquiries submitted yet',
      populatedSublabel: (count) =>
        count === 1 ? '1 recorded contact enquiry' : `${count} recorded contact enquiries`,
      to: '/adminoffice/enquiries',
      icon: Inbox,
      permitted: enquiriesAllowed,
      error: summary?.errors.enquiries,
    },
    {
      id: 'new-enquiries',
      label: 'New Contact Enquiries',
      value: summary?.newEnquiries ?? null,
      emptySublabel: 'Inbox cleared — 0 unread',
      populatedSublabel: (count) =>
        count === 1 ? '1 new enquiry awaiting response' : `${count} new enquiries awaiting response`,
      to: '/adminoffice/enquiries',
      icon: MailOpen,
      permitted: enquiriesAllowed,
      error: summary?.errors.enquiries,
    },
    {
      id: 'blog-categories',
      label: 'Available Blog Categories',
      value: summary?.totalCategories ?? null,
      emptySublabel: 'No Firestore categories added yet',
      populatedSublabel: (count) =>
        count === 1 ? '1 category configured' : `${count} categories configured`,
      to: '/adminoffice/categories',
      icon: FolderOpen,
      permitted: blogsAllowed,
      error: summary?.errors.categories,
    },
    {
      id: 'recent-activity',
      label: 'Recent Admin Activity',
      value: summary ? summary.recentLogs.length : null,
      emptySublabel: 'No audit events recorded yet',
      populatedSublabel: (count) =>
        count === 1 ? '1 recent audit entry loaded' : `${count} recent audit entries loaded`,
      to: '/adminoffice/activity',
      icon: History,
      permitted: true,
      error: summary?.errors.logs,
    },
  ];

  const quickActions = [
    {
      id: 'create-blog',
      label: 'Create blog post',
      description: 'Draft or publish a new StudPal article',
      to: '/adminoffice/blog/new',
      icon: Plus,
      permitted: blogsAllowed,
      primary: true,
    },
    {
      id: 'view-blogs',
      label: 'View blog posts',
      description: 'Review published articles and drafts',
      to: '/adminoffice/blog',
      icon: FileText,
      permitted: blogsAllowed,
      primary: false,
    },
    {
      id: 'manage-seo',
      label: 'Manage SEO',
      description: 'Update page titles, meta, and canonicals',
      to: '/adminoffice/seo',
      icon: Globe,
      permitted: seoAllowed,
      primary: false,
    },
    {
      id: 'view-enquiries',
      label: 'View enquiries',
      description: 'Respond to contact form submissions',
      to: '/adminoffice/enquiries',
      icon: Inbox,
      permitted: enquiriesAllowed,
      primary: false,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Page Greeting & Refresh */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1 min-w-0">
          <h1 className="font-display text-2xl font-bold text-[#0B0B0F] tracking-tight">
            Welcome back, {adminProfile?.displayName || 'Administrator'}
          </h1>
          <p className="text-sm text-[#8F95A5]">
            Live Firestore overview for StudPal
            {role ? ` · ${ROLE_LABELS[role]}` : ''}.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void loadSummary()}
          disabled={loading}
          className="min-h-[40px] inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl border border-[#E8ECF4] bg-white text-xs font-semibold text-[#0B0B0F] hover:border-[#2D62FF]/40 hover:bg-[#F5F8FF] hover:text-[#2D62FF] disabled:opacity-60 transition-colors duration-150 cursor-pointer self-start sm:self-auto whitespace-nowrap shrink-0"
        >
          <RefreshCw
            className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`}
            aria-hidden="true"
          />
          <span>Refresh Data</span>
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

      {/* A. Summary Cards */}
      <section aria-label="Dashboard summary metrics">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {summaryCards.map((card) => {
            const Icon = card.icon;
            const hasError = Boolean(card.error);
            const isRestricted = !card.permitted;
            const count = card.value;

            const cardContent = (
              <div className="flex flex-col justify-between h-full gap-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-[#525866]">{card.label}</span>
                  <div className="w-8 h-8 rounded-xl bg-[#F5F8FF] text-[#2D62FF] flex items-center justify-center shrink-0">
                    {isRestricted ? (
                      <Lock className="w-4 h-4 text-[#8F95A5]" aria-hidden="true" />
                    ) : (
                      <Icon className="w-4 h-4" aria-hidden="true" />
                    )}
                  </div>
                </div>

                {loading ? (
                  <div className="space-y-2 py-1" aria-busy="true">
                    <div className="h-8 w-16 rounded-lg bg-[#EEF1F7] animate-pulse" />
                    <div className="h-3.5 w-36 rounded bg-[#F3F5FA] animate-pulse" />
                  </div>
                ) : isRestricted ? (
                  <div className="space-y-1">
                    <p className="text-sm font-semibold text-[#8F95A5]">Role restricted</p>
                    <p className="text-xs text-[#8F95A5]">
                      Not available for {role ? ROLE_LABELS[role] : 'current role'}
                    </p>
                  </div>
                ) : hasError ? (
                  <div className="space-y-1">
                    <p className="text-sm font-semibold text-[#DC2626]">Unavailable</p>
                    <p className="text-xs text-[#DC2626] line-clamp-2">{card.error}</p>
                  </div>
                ) : (
                  <div className="space-y-1">
                    <p className="font-display text-3xl font-bold text-[#0B0B0F] tabular-nums leading-none">
                      {count ?? 0}
                    </p>
                    <div className="flex items-center justify-between gap-2 pt-1">
                      <span className="text-xs text-[#8F95A5] truncate">
                        {count && count > 0 ? card.populatedSublabel(count) : card.emptySublabel}
                      </span>
                      <ArrowRight
                        className="w-3.5 h-3.5 text-[#2D62FF] opacity-0 group-hover:opacity-100 transition-opacity shrink-0"
                        aria-hidden="true"
                      />
                    </div>
                  </div>
                )}
              </div>
            );

            if (isRestricted) {
              return (
                <div
                  key={card.id}
                  className="rounded-xl bg-white/80 border border-[#E8ECF4] p-5"
                >
                  {cardContent}
                </div>
              );
            }

            return (
              <Link
                key={card.id}
                to={card.to}
                className="group rounded-xl bg-white border border-[#E8ECF4] p-5 hover:border-[#2D62FF]/40 hover:shadow-[0_6px_20px_-14px_rgba(45,98,255,0.35)] transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2D62FF]/40"
              >
                {cardContent}
              </Link>
            );
          })}
        </div>
      </section>

      {/* E. Quick Actions */}
      <section
        aria-label="Quick actions"
        className="rounded-xl bg-white border border-[#E8ECF4] p-5 space-y-4"
      >
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-sm font-bold text-[#0B0B0F]">Quick Actions</h2>
            <p className="text-xs text-[#8F95A5]">
              Direct shortcuts to authorized management views
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {quickActions.map((action) => {
            const Icon = action.icon;
            if (!action.permitted) {
              return (
                <div
                  key={action.id}
                  aria-disabled="true"
                  className="rounded-xl border border-[#E8ECF4] bg-[#FAFBFE] p-3.5 flex items-start gap-3 opacity-65 cursor-not-allowed"
                >
                  <div className="w-8 h-8 rounded-lg bg-[#EEF1F7] text-[#8F95A5] flex items-center justify-center shrink-0">
                    <Lock className="w-4 h-4" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#525866]">{action.label}</p>
                    <p className="text-[11px] text-[#8F95A5] mt-0.5">Requires role access</p>
                  </div>
                </div>
              );
            }

            return (
              <Link
                key={action.id}
                to={action.to}
                className={[
                  'group rounded-xl border p-3.5 flex items-start gap-3 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2D62FF]/40',
                  action.primary
                    ? 'border-[#2D62FF] bg-[#2D62FF] text-white hover:bg-[#1E50E8]'
                    : 'border-[#E8ECF4] bg-white text-[#0B0B0F] hover:border-[#2D62FF]/40 hover:bg-[#F5F8FF]',
                ].join(' ')}
              >
                <div
                  className={[
                    'w-8 h-8 rounded-lg flex items-center justify-center shrink-0',
                    action.primary
                      ? 'bg-white/15 text-white'
                      : 'bg-[#F5F8FF] text-[#2D62FF]',
                  ].join(' ')}
                >
                  <Icon className="w-4 h-4" aria-hidden="true" />
                </div>
                <div className="min-w-0 flex-1">
                  <p
                    className={`text-xs font-semibold ${
                      action.primary ? 'text-white' : 'text-[#0B0B0F] group-hover:text-[#2D62FF]'
                    }`}
                  >
                    {action.label}
                  </p>
                  <p
                    className={`text-[11px] mt-0.5 line-clamp-1 ${
                      action.primary ? 'text-white/80' : 'text-[#8F95A5]'
                    }`}
                  >
                    {action.description}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* B. Recent Blog Activity & C. Recent Contact Enquiries */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* B. Recent Blog Activity */}
        <section
          aria-label="Recent blog activity"
          className="rounded-xl bg-white border border-[#E8ECF4] flex flex-col min-w-0"
        >
          <div className="px-5 py-4 border-b border-[#E8ECF4] flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <FileText className="w-4 h-4 text-[#2D62FF] shrink-0" aria-hidden="true" />
              <h2 className="font-display text-sm font-bold text-[#0B0B0F] truncate">
                Recent Blog Activity
              </h2>
            </div>
            {blogsAllowed && (
              <Link
                to="/adminoffice/blog"
                className="text-xs font-semibold text-[#2D62FF] hover:underline whitespace-nowrap shrink-0"
              >
                Manage blogs
              </Link>
            )}
          </div>

          <div className="p-5 flex-1">
            {!blogsAllowed ? (
              <div className="py-8 text-center space-y-1">
                <Lock className="w-5 h-5 text-[#8F95A5] mx-auto" aria-hidden="true" />
                <p className="text-sm font-medium text-[#525866]">Blog access restricted</p>
                <p className="text-xs text-[#8F95A5]">
                  Available to Content Managers and Super Admins.
                </p>
              </div>
            ) : loading ? (
              <div className="space-y-3" aria-busy="true">
                {[0, 1, 2].map((i) => (
                  <div key={i} className="h-11 rounded-lg bg-[#F5F7FB] animate-pulse" />
                ))}
              </div>
            ) : summary?.errors.blogs ? (
              <div role="alert" className="rounded-xl bg-red-50 border border-red-200 p-3.5 text-xs text-red-800">
                {summary.errors.blogs}
              </div>
            ) : summary && summary.recentBlogs.length > 0 ? (
              <ul className="divide-y divide-[#E8ECF4]">
                {summary.recentBlogs.map((post) => (
                  <li
                    key={post.id}
                    className="py-3 first:pt-0 last:pb-0 flex items-start justify-between gap-3"
                  >
                    <div className="min-w-0 space-y-0.5">
                      <Link
                        to={`/adminoffice/blog/edit/${post.id}`}
                        className="text-sm font-medium text-[#0B0B0F] hover:text-[#2D62FF] transition-colors block truncate"
                      >
                        {post.title}
                      </Link>
                      <p className="text-xs text-[#8F95A5] truncate">
                        {post.category || 'Uncategorized'} ·{' '}
                        <span className={`font-semibold ${blogStatusTone(post.status)}`}>
                          {post.status}
                        </span>
                      </p>
                    </div>
                    <time className="text-xs font-mono text-[#8F95A5] tabular-nums shrink-0">
                      {formatShortDate(post.updatedAt || post.createdAt)}
                    </time>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="py-8 text-center space-y-2">
                <p className="text-sm font-medium text-[#0B0B0F]">No Firestore blog posts yet</p>
                <p className="text-xs text-[#8F95A5]">
                  Published and draft articles created in Blog Management will appear here.
                </p>
                <Link
                  to="/adminoffice/blog/new"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2D62FF] hover:underline pt-1"
                >
                  <span>Create First Article</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </Link>
              </div>
            )}
          </div>
        </section>

        {/* C. Recent Contact Enquiries */}
        <section
          aria-label="Recent contact enquiries"
          className="rounded-xl bg-white border border-[#E8ECF4] flex flex-col min-w-0"
        >
          <div className="px-5 py-4 border-b border-[#E8ECF4] flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <Inbox className="w-4 h-4 text-[#2D62FF] shrink-0" aria-hidden="true" />
              <h2 className="font-display text-sm font-bold text-[#0B0B0F] truncate">
                Recent Contact Enquiries
              </h2>
            </div>
            {enquiriesAllowed && (
              <Link
                to="/adminoffice/enquiries"
                className="text-xs font-semibold text-[#2D62FF] hover:underline whitespace-nowrap shrink-0"
              >
                Open inbox
              </Link>
            )}
          </div>

          <div className="p-5 flex-1">
            {!enquiriesAllowed ? (
              <div className="py-8 text-center space-y-1">
                <Lock className="w-5 h-5 text-[#8F95A5] mx-auto" aria-hidden="true" />
                <p className="text-sm font-medium text-[#525866]">Enquiry inbox restricted</p>
                <p className="text-xs text-[#8F95A5]">
                  Available to Support Managers and Super Admins.
                </p>
              </div>
            ) : loading ? (
              <div className="space-y-3" aria-busy="true">
                {[0, 1, 2].map((i) => (
                  <div key={i} className="h-11 rounded-lg bg-[#F5F7FB] animate-pulse" />
                ))}
              </div>
            ) : summary?.errors.enquiries ? (
              <div role="alert" className="rounded-xl bg-red-50 border border-red-200 p-3.5 text-xs text-red-800">
                {summary.errors.enquiries}
              </div>
            ) : summary && summary.recentEnquiries.length > 0 ? (
              <ul className="divide-y divide-[#E8ECF4]">
                {summary.recentEnquiries.map((enquiry) => (
                  <li
                    key={enquiry.id}
                    className="py-3 first:pt-0 last:pb-0 flex items-start justify-between gap-3"
                  >
                    <div className="min-w-0 space-y-0.5">
                      <Link
                        to="/adminoffice/enquiries"
                        className="text-sm font-medium text-[#0B0B0F] hover:text-[#2D62FF] transition-colors block truncate"
                      >
                        {enquiry.subject}
                      </Link>
                      <p className="text-xs text-[#8F95A5] truncate">
                        {enquiry.name} ({enquiry.email}) ·{' '}
                        <span className={`font-semibold ${enquiryStatusTone(enquiry.status)}`}>
                          {enquiry.status}
                        </span>
                      </p>
                    </div>
                    <time className="text-xs font-mono text-[#8F95A5] tabular-nums shrink-0">
                      {formatShortDate(enquiry.createdAt)}
                    </time>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="py-8 text-center space-y-2">
                <p className="text-sm font-medium text-[#0B0B0F]">No contact enquiries yet</p>
                <p className="text-xs text-[#8F95A5]">
                  Messages sent via the StudPal contact form will appear here automatically.
                </p>
              </div>
            )}
          </div>
        </section>
      </div>

      {/* D. Recent Administrative Activity */}
      <section
        aria-label="Recent administrative activity"
        className="rounded-xl bg-white border border-[#E8ECF4]"
      >
        <div className="px-5 py-4 border-b border-[#E8ECF4] flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <History className="w-4 h-4 text-[#2D62FF] shrink-0" aria-hidden="true" />
            <h2 className="font-display text-sm font-bold text-[#0B0B0F] truncate">
              Recent Administrative Activity
            </h2>
          </div>
          <Link
            to="/adminoffice/activity"
            className="text-xs font-semibold text-[#2D62FF] hover:underline whitespace-nowrap shrink-0"
          >
            View all logs
          </Link>
        </div>

        <div className="p-5">
          {loading ? (
            <div className="space-y-3" aria-busy="true">
              {[0, 1, 2].map((i) => (
                <div key={i} className="h-10 rounded-lg bg-[#F5F7FB] animate-pulse" />
              ))}
            </div>
          ) : summary?.errors.logs ? (
            <div role="alert" className="rounded-xl bg-red-50 border border-red-200 p-3.5 text-xs text-red-800">
              {summary.errors.logs}
            </div>
          ) : summary && summary.recentLogs.length > 0 ? (
            <ul className="divide-y divide-[#E8ECF4]">
              {summary.recentLogs.map((log) => (
                <li
                  key={log.id}
                  className="py-3 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-baseline justify-between gap-1.5"
                >
                  <div className="space-y-0.5 min-w-0">
                    <p className="text-sm font-medium text-[#0B0B0F]">{log.description}</p>
                    <p className="text-xs text-[#8F95A5] truncate">
                      {log.adminEmail} · <span className="font-mono">{log.action}</span>
                    </p>
                  </div>
                  <time className="text-xs font-mono text-[#8F95A5] tabular-nums shrink-0">
                    {formatDateTime(log.timestamp)}
                  </time>
                </li>
              ))}
            </ul>
          ) : (
            <div className="py-8 text-center space-y-1">
              <p className="text-sm font-medium text-[#0B0B0F]">
                No administrative activity logged yet
              </p>
              <p className="text-xs text-[#8F95A5]">
                Audit records created by signed-in administrators will appear here.
              </p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

export default AdminOverview;
