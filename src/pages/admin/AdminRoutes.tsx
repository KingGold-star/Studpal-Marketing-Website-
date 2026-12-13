import React, { Suspense, lazy } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { FirebaseAuthProvider } from '../../firebase/authContext';
import { FirebaseErrorBoundary } from '../../components/admin/FirebaseErrorBoundary';
import { AdminGuard } from '../../components/admin/AdminGuard';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { ADMIN_BASE_PATH, ADMIN_DASHBOARD_PATH } from '../../components/admin/adminNavigation';
import { AdminLogin } from './AdminLogin';

const AdminOverview = lazy(() => import('./AdminOverview'));
const AdminBlogs = lazy(() => import('./AdminBlogs'));
const AdminBlogEditor = lazy(() => import('./AdminBlogEditor'));
const AdminCategories = lazy(() => import('./AdminCategories'));
const AdminSeo = lazy(() => import('./AdminSeo'));
const AdminStructuredData = lazy(() => import('./AdminStructuredData'));
const AdminEnquiries = lazy(() => import('./AdminEnquiries'));
const AdminLeads = lazy(() => import('./AdminLeads'));
const AdminMedia = lazy(() => import('./AdminMedia'));
const AdminAnalytics = lazy(() => import('./AdminAnalytics'));
const AdminSettings = lazy(() => import('./AdminSettings'));
const AdminUsers = lazy(() => import('./AdminUsers'));
const AdminProfile = lazy(() => import('./AdminProfile'));
const AdminActivityLogs = lazy(() => import('./AdminActivityLogs'));

function AdminModuleFallback() {
  return (
    <div className="py-16 flex items-center justify-center">
      <Loader2 className="w-6 h-6 text-[#2D62FF] animate-spin" aria-hidden="true" />
    </div>
  );
}

export function AdminRoutes() {
  return (
    <FirebaseErrorBoundary>
      <FirebaseAuthProvider>
        <Suspense fallback={<AdminModuleFallback />}>
          <Routes>
            <Route path="login" element={<AdminLogin />} />
            <Route
              element={
                <AdminGuard>
                  <AdminLayout />
                </AdminGuard>
              }
            >
              {/* /adminoffice entry redirects authenticated admins to /adminoffice/dashboard */}
              <Route index element={<Navigate to={ADMIN_DASHBOARD_PATH} replace />} />
              <Route path="dashboard" element={<AdminOverview />} />

              {/* Blog CMS & Categories */}
              <Route
                path="blog"
                element={
                  <AdminGuard allowedRoles={['super_admin', 'content_manager']}>
                    <AdminBlogs />
                  </AdminGuard>
                }
              />
              <Route
                path="blog/new"
                element={
                  <AdminGuard allowedRoles={['super_admin', 'content_manager']}>
                    <AdminBlogEditor />
                  </AdminGuard>
                }
              />
              <Route
                path="blog/edit/:id"
                element={
                  <AdminGuard allowedRoles={['super_admin', 'content_manager']}>
                    <AdminBlogEditor />
                  </AdminGuard>
                }
              />
              <Route
                path="categories"
                element={
                  <AdminGuard allowedRoles={['super_admin', 'content_manager']}>
                    <AdminCategories />
                  </AdminGuard>
                }
              />

              {/* SEO & Structured Data */}
              <Route
                path="seo"
                element={
                  <AdminGuard allowedRoles={['super_admin', 'content_manager']}>
                    <AdminSeo />
                  </AdminGuard>
                }
              />
              <Route
                path="structured-data"
                element={
                  <AdminGuard allowedRoles={['super_admin', 'content_manager']}>
                    <AdminStructuredData />
                  </AdminGuard>
                }
              />

              {/* Enquiries, Analytics & Media */}
              <Route
                path="enquiries"
                element={
                  <AdminGuard allowedRoles={['super_admin', 'support_manager']}>
                    <AdminEnquiries />
                  </AdminGuard>
                }
              />
              <Route
                path="leads"
                element={
                  <AdminGuard allowedRoles={['super_admin', 'support_manager']}>
                    <AdminLeads />
                  </AdminGuard>
                }
              />
              <Route path="analytics" element={<AdminAnalytics />} />
              <Route
                path="media"
                element={
                  <AdminGuard allowedRoles={['super_admin', 'content_manager']}>
                    <AdminMedia />
                  </AdminGuard>
                }
              />

              {/* Website Settings & Administrator Management (Super Admin only) */}
              <Route
                path="settings"
                element={
                  <AdminGuard allowedRoles={['super_admin']}>
                    <AdminSettings />
                  </AdminGuard>
                }
              />
              <Route
                path="users"
                element={
                  <AdminGuard allowedRoles={['super_admin']}>
                    <AdminUsers />
                  </AdminGuard>
                }
              />

              {/* Activity Logs & Profile */}
              <Route path="activity" element={<AdminActivityLogs />} />
              <Route path="profile" element={<AdminProfile />} />

              {/* Compatibility aliases for older /adminoffice bookmarks */}
              <Route path="blogs" element={<Navigate to={`${ADMIN_BASE_PATH}/blog`} replace />} />
              <Route
                path="activity-logs"
                element={<Navigate to={`${ADMIN_BASE_PATH}/activity`} replace />}
              />

              <Route path="*" element={<Navigate to={ADMIN_DASHBOARD_PATH} replace />} />
            </Route>
          </Routes>
        </Suspense>
      </FirebaseAuthProvider>
    </FirebaseErrorBoundary>
  );
}

export default AdminRoutes;
