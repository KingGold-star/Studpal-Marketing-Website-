import {
  BarChart3,
  Briefcase,
  Code2,
  FileText,
  FolderTree,
  Globe,
  History,
  Image as ImageIcon,
  Inbox,
  LayoutDashboard,
  Settings,
  Users,
} from 'lucide-react';
import type React from 'react';
import {
  canManageAdmins,
  canManageBlogs,
  canManageEnquiries,
  canManageLeads,
  canManageMedia,
  canManageSeo,
  canManageSettings,
  type AdminRole,
} from '../../firebase/types';

export interface AdminNavItem {
  id: string;
  to: string;
  label: string;
  pageTitle: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  end?: boolean;
  allowed: (role: AdminRole | null) => boolean;
  statusNote?: string;
}

export const ADMIN_BASE_PATH = '/adminoffice';
export const ADMIN_DASHBOARD_PATH = `${ADMIN_BASE_PATH}/dashboard`;
export const ADMIN_LOGIN_PATH = `${ADMIN_BASE_PATH}/login`;

/**
 * Official StudPal Admin Portal navigation modules mounted under /adminoffice.
 * Administrator Profile (/adminoffice/profile) is accessible from the header & sidebar footer.
 */
export const ADMIN_NAV_ITEMS: readonly AdminNavItem[] = [
  {
    id: 'dashboard',
    to: ADMIN_DASHBOARD_PATH,
    label: 'Dashboard',
    pageTitle: 'Dashboard',
    description: 'Live Firestore metrics, recent activity, and quick actions',
    icon: LayoutDashboard,
    end: true,
    allowed: () => true,
  },
  {
    id: 'blog',
    to: `${ADMIN_BASE_PATH}/blog`,
    label: 'Blog',
    pageTitle: 'Blog Management',
    description: 'Published articles, drafts, and editorial workflow',
    icon: FileText,
    allowed: canManageBlogs,
  },
  {
    id: 'categories',
    to: `${ADMIN_BASE_PATH}/categories`,
    label: 'Categories',
    pageTitle: 'Blog Categories',
    description: 'Blog topic taxonomy and Firestore category management',
    icon: FolderTree,
    allowed: canManageBlogs,
  },
  {
    id: 'seo',
    to: `${ADMIN_BASE_PATH}/seo`,
    label: 'SEO',
    pageTitle: 'SEO Management',
    description: 'Page titles, meta descriptions, Open Graph, and canonical URLs',
    icon: Globe,
    allowed: canManageSeo,
  },
  {
    id: 'structured-data',
    to: `${ADMIN_BASE_PATH}/structured-data`,
    label: 'Structured Data',
    pageTitle: 'Structured Data',
    description: 'Validated Schema.org JSON-LD configuration',
    icon: Code2,
    allowed: canManageSeo,
  },
  {
    id: 'enquiries',
    to: `${ADMIN_BASE_PATH}/enquiries`,
    label: 'Enquiries',
    pageTitle: 'Contact Enquiries',
    description: 'Inbound contact enquiries and triage workflow',
    icon: Inbox,
    allowed: canManageEnquiries,
  },
  {
    id: 'leads',
    to: `${ADMIN_BASE_PATH}/leads`,
    label: 'Leads',
    pageTitle: 'Leads Management',
    description: 'Partnership & outreach CRM pipeline and follow-up notes',
    icon: Briefcase,
    allowed: canManageLeads,
  },
  {
    id: 'analytics',
    to: `${ADMIN_BASE_PATH}/analytics`,
    label: 'Analytics',
    pageTitle: 'Analytics',
    description: 'GA4 snapshot metrics and reporting status',
    icon: BarChart3,
    allowed: () => true,
  },
  {
    id: 'media',
    to: `${ADMIN_BASE_PATH}/media`,
    label: 'Media Library',
    pageTitle: 'Media Library',
    description: 'Asset metadata catalog (Firebase Storage deferred on Spark plan)',
    icon: ImageIcon,
    allowed: canManageMedia,
    statusNote: 'Storage unavailable',
  },
  {
    id: 'settings',
    to: `${ADMIN_BASE_PATH}/settings`,
    label: 'Website Settings',
    pageTitle: 'Website Settings',
    description: 'Global site metadata, contact addresses, and social links',
    icon: Settings,
    allowed: canManageSettings,
  },
  {
    id: 'users',
    to: `${ADMIN_BASE_PATH}/users`,
    label: 'Administrators',
    pageTitle: 'Administrators',
    description: 'Manage authorized administrator accounts and roles',
    icon: Users,
    allowed: canManageAdmins,
  },
  {
    id: 'activity',
    to: `${ADMIN_BASE_PATH}/activity`,
    label: 'Activity Logs',
    pageTitle: 'Activity Logs',
    description: 'Chronological append-only audit trail of administrative changes',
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

  if (normalized === ADMIN_BASE_PATH || normalized === ADMIN_DASHBOARD_PATH) {
    return {
      title: 'Dashboard',
      breadcrumbs: [{ label: 'Admin Office' }, { label: 'Dashboard' }],
    };
  }

  if (normalized === `${ADMIN_BASE_PATH}/blog/new`) {
    return {
      title: 'Create Article',
      breadcrumbs: [
        { label: 'Admin Office', to: ADMIN_DASHBOARD_PATH },
        { label: 'Blog Management', to: `${ADMIN_BASE_PATH}/blog` },
        { label: 'Create Article' },
      ],
    };
  }

  if (normalized.startsWith(`${ADMIN_BASE_PATH}/blog/edit/`)) {
    return {
      title: 'Edit Article',
      breadcrumbs: [
        { label: 'Admin Office', to: ADMIN_DASHBOARD_PATH },
        { label: 'Blog Management', to: `${ADMIN_BASE_PATH}/blog` },
        { label: 'Edit Article' },
      ],
    };
  }

  if (normalized === `${ADMIN_BASE_PATH}/profile`) {
    return {
      title: 'Administrator Profile',
      breadcrumbs: [
        { label: 'Admin Office', to: ADMIN_DASHBOARD_PATH },
        { label: 'Administrator Profile' },
      ],
    };
  }

  const matched = ADMIN_NAV_ITEMS.find(
    (item) => normalized === item.to || normalized.startsWith(`${item.to}/`)
  );

  if (matched) {
    return {
      title: matched.pageTitle,
      breadcrumbs: [
        { label: 'Admin Office', to: ADMIN_DASHBOARD_PATH },
        { label: matched.pageTitle },
      ],
    };
  }

  return {
    title: 'Admin Office',
    breadcrumbs: [{ label: 'Admin Office', to: ADMIN_DASHBOARD_PATH }],
  };
}

export function getAdminNavAccess(role: AdminRole | null) {
  return ADMIN_NAV_ITEMS.map((item) => ({
    ...item,
    permitted: role !== null && item.allowed(role),
  }));
}

/**
 * Maps legacy /admin or /admin/* paths to their official /adminoffice/* equivalents.
 */
export function resolveLegacyAdminRedirect(pathname: string, search = ''): string {
  const normalized = pathname.replace(/\/+$/, '') || '/';
  const suffix = normalized === '/admin' ? '' : normalized.replace(/^\/admin\//, '');

  const staticMap: Record<string, string> = {
    '': ADMIN_DASHBOARD_PATH,
    login: ADMIN_LOGIN_PATH,
    dashboard: ADMIN_DASHBOARD_PATH,
    blog: `${ADMIN_BASE_PATH}/blog`,
    blogs: `${ADMIN_BASE_PATH}/blog`,
    'blog/new': `${ADMIN_BASE_PATH}/blog/new`,
    categories: `${ADMIN_BASE_PATH}/categories`,
    seo: `${ADMIN_BASE_PATH}/seo`,
    'structured-data': `${ADMIN_BASE_PATH}/structured-data`,
    enquiries: `${ADMIN_BASE_PATH}/enquiries`,
    leads: `${ADMIN_BASE_PATH}/leads`,
    analytics: `${ADMIN_BASE_PATH}/analytics`,
    media: `${ADMIN_BASE_PATH}/media`,
    settings: `${ADMIN_BASE_PATH}/settings`,
    users: `${ADMIN_BASE_PATH}/users`,
    activity: `${ADMIN_BASE_PATH}/activity`,
    'activity-logs': `${ADMIN_BASE_PATH}/activity`,
    profile: `${ADMIN_BASE_PATH}/profile`,
  };

  if (suffix in staticMap) {
    return `${staticMap[suffix]}${search}`;
  }

  if (suffix.startsWith('blog/edit/')) {
    return `${ADMIN_BASE_PATH}/${suffix}${search}`;
  }

  return ADMIN_DASHBOARD_PATH;
}
