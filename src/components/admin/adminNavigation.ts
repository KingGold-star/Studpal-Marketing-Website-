import {
  BarChart3,
  Code2,
  FileText,
  Globe,
  History,
  Image as ImageIcon,
  Inbox,
  LayoutDashboard,
  Settings,
} from 'lucide-react';
import type React from 'react';
import {
  canManageBlogs,
  canManageEnquiries,
  canManageMedia,
  canManageSeo,
  canManageSettings,
  type AdminRole,
} from '../../firebase/types';

export interface AdminNavItem {
  id: string;
  to: string;
  label: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  end?: boolean;
  allowed: (role: AdminRole | null) => boolean;
  statusNote?: string;
}

export const ADMIN_BASE_PATH = '/adminoffice';

/**
 * Exact 9 Phase 1 Admin Dashboard navigation modules.
 * Administrator Profile (/adminoffice/profile) is accessible from the header profile control.
 */
export const ADMIN_NAV_ITEMS: readonly AdminNavItem[] = [
  {
    id: 'overview',
    to: ADMIN_BASE_PATH,
    label: 'Overview',
    description: 'Live Firestore summary, recent activity, and quick actions',
    icon: LayoutDashboard,
    end: true,
    allowed: () => true,
  },
  {
    id: 'blogs',
    to: `${ADMIN_BASE_PATH}/blogs`,
    label: 'Blog Management',
    description: 'Published articles, drafts, and categories',
    icon: FileText,
    allowed: canManageBlogs,
  },
  {
    id: 'seo',
    to: `${ADMIN_BASE_PATH}/seo`,
    label: 'SEO Management',
    description: 'Page titles, meta descriptions, and canonical URLs',
    icon: Globe,
    allowed: canManageSeo,
  },
  {
    id: 'structured-data',
    to: `${ADMIN_BASE_PATH}/structured-data`,
    label: 'Structured Data',
    description: 'Schema.org JSON-LD configuration',
    icon: Code2,
    allowed: canManageSeo,
  },
  {
    id: 'enquiries',
    to: `${ADMIN_BASE_PATH}/enquiries`,
    label: 'Contact Enquiries',
    description: 'Inbound messages submitted via the contact form',
    icon: Inbox,
    allowed: canManageEnquiries,
  },
  {
    id: 'media',
    to: `${ADMIN_BASE_PATH}/media`,
    label: 'Media Library',
    description: 'Asset catalog (Firebase Storage pending setup)',
    icon: ImageIcon,
    allowed: canManageMedia,
    statusNote: 'Storage unavailable',
  },
  {
    id: 'analytics',
    to: `${ADMIN_BASE_PATH}/analytics`,
    label: 'Analytics',
    description: 'GA4 snapshot metrics and reporting status',
    icon: BarChart3,
    allowed: () => true,
  },
  {
    id: 'settings',
    to: `${ADMIN_BASE_PATH}/settings`,
    label: 'Website Settings',
    description: 'Global site metadata, contact addresses, and social links',
    icon: Settings,
    allowed: canManageSettings,
  },
  {
    id: 'activity-logs',
    to: `${ADMIN_BASE_PATH}/activity-logs`,
    label: 'Activity Logs',
    description: 'Chronological audit trail of administrative changes',
    icon: History,
    allowed: () => true,
  },
];

export interface AdminRouteBreadcrumb {
  label: string;
  to?: string;
}

export interface AdminRouteMeta {
  title: string;
  breadcrumbs: AdminRouteBreadcrumb[];
}

export function resolveAdminRouteMeta(pathname: string): AdminRouteMeta {
  const normalized = pathname.replace(/\/+$/, '') || ADMIN_BASE_PATH;

  if (normalized === ADMIN_BASE_PATH) {
    return {
      title: 'Overview',
      breadcrumbs: [{ label: 'Admin' }, { label: 'Overview' }],
    };
  }

  if (normalized === `${ADMIN_BASE_PATH}/profile`) {
    return {
      title: 'Administrator Profile',
      breadcrumbs: [
        { label: 'Admin', to: ADMIN_BASE_PATH },
        { label: 'Administrator Profile' },
      ],
    };
  }

  const matched = ADMIN_NAV_ITEMS.find(
    (item) =>
      item.to !== ADMIN_BASE_PATH &&
      (normalized === item.to || normalized.startsWith(`${item.to}/`))
  );

  if (matched) {
    return {
      title: matched.label,
      breadcrumbs: [
        { label: 'Admin', to: ADMIN_BASE_PATH },
        { label: matched.label },
      ],
    };
  }

  return {
    title: 'Admin Console',
    breadcrumbs: [{ label: 'Admin', to: ADMIN_BASE_PATH }],
  };
}

export function getAdminNavAccess(role: AdminRole | null) {
  return ADMIN_NAV_ITEMS.map((item) => ({
    ...item,
    permitted: role !== null && item.allowed(role),
  }));
}
