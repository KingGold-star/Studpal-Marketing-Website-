import React, { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  ChevronRight,
  ExternalLink,
  Inbox,
  Lock,
  LogOut,
  Menu,
  User,
  X,
} from 'lucide-react';
import { useFirebaseAuth } from '../../firebase/authContext';
import { fetchUnreadEnquiriesCount } from '../../firebase/services';
import { canManageEnquiries, ROLE_LABELS } from '../../firebase/types';
import { OFFICIAL_ASSETS } from '../../config/site';
import {
  ADMIN_DASHBOARD_PATH,
  ADMIN_LOGIN_PATH,
  getAdminNavAccess,
  resolveAdminRouteMeta,
} from './adminNavigation';

function getInitials(name?: string | null, email?: string | null): string {
  const source = (name || email || 'AD').trim();
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

export function AdminLayout() {
  const { adminProfile, role, logout } = useFirebaseAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState<number | null>(null);

  const navItems = getAdminNavAccess(role);
  const routeMeta = resolveAdminRouteMeta(location.pathname);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!canManageEnquiries(role)) {
      setUnreadCount(null);
      return;
    }
    let active = true;
    void fetchUnreadEnquiriesCount().then((count) => {
      if (active) setUnreadCount(count);
    });
    return () => {
      active = false;
    };
  }, [role, location.pathname]);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileMenuOpen]);

  const handleLogout = async () => {
    await logout();
    navigate(ADMIN_LOGIN_PATH, { replace: true });
  };

  const renderSidebarNav = (onSelect?: () => void) => (
    <nav aria-label="Admin navigation" className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
      {navItems.map((item) => {
        const Icon = item.icon;
        if (!item.permitted) {
          return (
            <div
              key={item.id}
              aria-disabled="true"
              title="Not included in your administrator role"
              className="flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-sm text-[#8F95A5]/75 select-none cursor-not-allowed"
            >
              <div className="flex items-center gap-3 min-w-0">
                <Icon className="w-4 h-4 shrink-0 opacity-60" aria-hidden="true" />
                <span className="truncate">{item.label}</span>
              </div>
              <Lock className="w-3.5 h-3.5 shrink-0 opacity-60" aria-hidden="true" />
            </div>
          );
        }

        return (
          <NavLink
            key={item.id}
            to={item.to}
            end={item.end}
            onClick={onSelect}
            className={({ isActive }) =>
              [
                'group relative flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2D62FF]/40',
                isActive
                  ? 'bg-[#F5F8FF] text-[#2D62FF] font-semibold'
                  : 'text-[#525866] font-medium hover:bg-[#F7F9FC] hover:text-[#0B0B0F]',
              ].join(' ')
            }
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute left-0 top-2 bottom-2 w-0.5 rounded-r bg-[#2D62FF]"
                  />
                )}
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    isActive ? 'text-[#2D62FF]' : 'text-[#8F95A5] group-hover:text-[#0B0B0F]'
                  }`}
                  aria-hidden="true"
                />
                <div className="min-w-0 flex-1">
                  <span className="block truncate leading-snug">{item.label}</span>
                  {item.statusNote && (
                    <span className="block text-[11px] font-normal text-[#8F95A5] truncate">
                      {item.statusNote}
                    </span>
                  )}
                </div>
              </>
            )}
          </NavLink>
        );
      })}
    </nav>
  );

  const renderSidebarFooter = (onSelect?: () => void) => (
    <div className="p-3 border-t border-[#E8ECF4] space-y-2">
      {adminProfile && (
        <NavLink
          to="/adminoffice/profile"
          onClick={onSelect}
          className={({ isActive }) =>
            [
              'flex items-center gap-3 p-2.5 rounded-xl transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2D62FF]/40',
              isActive
                ? 'bg-[#F5F8FF] text-[#2D62FF]'
                : 'hover:bg-[#F7F9FC] text-[#0B0B0F]',
            ].join(' ')
          }
        >
          <div className="w-8 h-8 rounded-xl bg-[#2D62FF]/10 text-[#2D62FF] text-xs font-semibold flex items-center justify-center shrink-0">
            {getInitials(adminProfile.displayName, adminProfile.email)}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-[#0B0B0F] truncate">
              {adminProfile.displayName}
            </p>
            <p className="text-[11px] text-[#8F95A5] truncate">{adminProfile.email}</p>
          </div>
        </NavLink>
      )}

      <Link
        to="/"
        onClick={onSelect}
        className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-[#E8ECF4] bg-white text-xs font-semibold text-[#525866] hover:text-[#0B0B0F] hover:border-[#D5DCE8] transition-colors duration-150"
      >
        <span>View Public Website</span>
        <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
      </Link>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F7F9FC] text-[#0B0B0F] flex overflow-x-hidden">
      {/* Persistent Desktop Sidebar (256px) */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-white border-r border-[#E8ECF4] z-30">
        <div className="h-16 px-5 flex items-center justify-between border-b border-[#E8ECF4] shrink-0">
          <Link
            to={ADMIN_DASHBOARD_PATH}
            className="flex items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2D62FF]/40 rounded-lg"
          >
            <img
              src={OFFICIAL_ASSETS.myloMascot.src}
              alt="StudPal"
              width={26}
              height={26}
              className="w-6 h-6 object-contain"
            />
            <div className="leading-tight">
              <span className="font-display text-sm font-bold text-[#0B0B0F] block">
                StudPal
              </span>
              <span className="text-[11px] font-medium text-[#8F95A5] block">
                Admin Console
              </span>
            </div>
          </Link>
        </div>

        {renderSidebarNav()}
        {renderSidebarFooter()}
      </aside>

      {/* Collapsible Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex" role="dialog" aria-modal="true" aria-label="Admin navigation menu">
          <div
            className="fixed inset-0 bg-[#0B0B0F]/40 transition-opacity"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-10 w-72 max-w-[85vw] bg-white h-full flex flex-col border-r border-[#E8ECF4] shadow-xl">
            <div className="h-16 px-4 flex items-center justify-between border-b border-[#E8ECF4] shrink-0">
              <Link
                to={ADMIN_DASHBOARD_PATH}
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-2.5"
              >
                <img
                  src={OFFICIAL_ASSETS.myloMascot.src}
                  alt="StudPal"
                  width={24}
                  height={24}
                  className="w-6 h-6 object-contain"
                />
                <span className="font-display text-sm font-bold text-[#0B0B0F]">
                  StudPal Admin
                </span>
              </Link>
              <button
                type="button"
                aria-label="Close navigation menu"
                onClick={() => setMobileMenuOpen(false)}
                className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-xl text-[#525866] hover:bg-[#F7F9FC] hover:text-[#0B0B0F] cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
            {renderSidebarNav(() => setMobileMenuOpen(false))}
            {renderSidebarFooter(() => setMobileMenuOpen(false))}
          </aside>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0 w-full">
        <header className="sticky top-0 z-20 min-h-16 bg-white/95 backdrop-blur-sm border-b border-[#E8ECF4] px-4 sm:px-6 lg:px-8 py-2.5 flex items-center justify-between gap-3">
          {/* Left: Mobile Drawer Toggle + Breadcrumbs + Page Title */}
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              aria-label="Open navigation menu"
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-xl border border-[#E8ECF4] bg-white text-[#0B0B0F] hover:bg-[#F7F9FC] cursor-pointer shrink-0"
            >
              <Menu className="w-5 h-5" aria-hidden="true" />
            </button>

            <div className="min-w-0">
              <nav aria-label="Breadcrumb" className="flex items-center gap-1 text-[11px] text-[#8F95A5]">
                {routeMeta.breadcrumbs.map((crumb, idx) => (
                  <React.Fragment key={`${crumb.label}-${idx}`}>
                    {idx > 0 && (
                      <ChevronRight className="w-3 h-3 text-[#C2C8D6] shrink-0" aria-hidden="true" />
                    )}
                    {crumb.to ? (
                      <Link
                        to={crumb.to}
                        className="hover:text-[#2D62FF] transition-colors truncate"
                      >
                        {crumb.label}
                      </Link>
                    ) : (
                      <span className="text-[#525866] font-medium truncate">{crumb.label}</span>
                    )}
                  </React.Fragment>
                ))}
              </nav>
              <p className="font-display text-sm sm:text-base font-bold text-[#0B0B0F] truncate leading-tight">
                {routeMeta.title}
              </p>
            </div>
          </div>

          {/* Right: Live Unread Inbox + Authenticated Admin Profile + Role + Logout */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {canManageEnquiries(role) && typeof unreadCount === 'number' && unreadCount > 0 && (
              <Link
                to="/adminoffice/enquiries"
                title={`${unreadCount} unread contact ${unreadCount === 1 ? 'enquiry' : 'enquiries'}`}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-[#2D62FF]/25 bg-[#F5F8FF] text-xs font-semibold text-[#2D62FF] hover:bg-[#2D62FF] hover:text-white transition-colors"
              >
                <Inbox className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="tabular-nums">{unreadCount}</span>
                <span className="hidden sm:inline">unread</span>
              </Link>
            )}
            {adminProfile && (
              <Link
                to="/adminoffice/profile"
                className="flex items-center gap-2.5 px-2.5 py-1.5 rounded-xl hover:bg-[#F7F9FC] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2D62FF]/40"
                title="View administrator profile"
              >
                <div className="w-8 h-8 rounded-xl bg-[#F5F8FF] border border-[#E8ECF4] text-[#2D62FF] flex items-center justify-center shrink-0">
                  <User className="w-4 h-4" aria-hidden="true" />
                </div>
                <div className="hidden md:block text-left leading-tight max-w-[200px]">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-[#0B0B0F] truncate">
                      {adminProfile.displayName}
                    </span>
                    {role && (
                      <span className="text-[11px] font-semibold text-[#2D62FF] shrink-0">
                        {ROLE_LABELS[role]}
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-[#8F95A5] truncate">{adminProfile.email}</p>
                </div>
              </Link>
            )}

            <button
              type="button"
              onClick={handleLogout}
              className="min-h-[40px] inline-flex items-center justify-center gap-1.5 px-3 sm:px-3.5 py-2 rounded-xl border border-[#E8ECF4] bg-white text-xs font-semibold text-[#0B0B0F] hover:border-[#2D62FF]/40 hover:bg-[#F5F8FF] hover:text-[#2D62FF] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Logout</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto min-w-0">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default AdminLayout;
