import React, { Suspense, lazy } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { FirebaseAuthProvider } from '../../firebase/authContext';
import { FirebaseErrorBoundary } from '../../components/admin/FirebaseErrorBoundary';
import { AdminGuard } from '../../components/admin/AdminGuard';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { AdminLogin } from './AdminLogin';

const AdminOverview = lazy(() => import('./AdminOverview'));
const AdminBlogs = lazy(() => import('./AdminBlogs'));
const AdminSeo = lazy(() => import('./AdminSeo'));
const AdminStructuredData = lazy(() => import('./AdminStructuredData'));
const AdminEnquiries = lazy(() => import('./AdminEnquiries'));
const AdminMedia = lazy(() => import('./AdminMedia'));
const AdminAnalytics = lazy(() => import('./AdminAnalytics'));
const AdminSettings = lazy(() => import('./AdminSettings'));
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
              <Route index element={<AdminOverview />} />
              <Route
                path="blogs"
                element={
                  <AdminGuard allowedRoles={['super_admin', 'content_manager']}>
                    <AdminBlogs />
                  </AdminGuard>
                }
              />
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
              <Route
                path="media"
                element={
                  <AdminGuard allowedRoles={['super_admin', 'content_manager']}>
                    <AdminMedia />
                  </AdminGuard>
                }
              />
              <Route
                path="enquiries"
                element={
                  <AdminGuard allowedRoles={['super_admin', 'support_manager']}>
                    <AdminEnquiries />
                  </AdminGuard>
                }
              />
              <Route path="analytics" element={<AdminAnalytics />} />
              <Route
                path="settings"
                element={
                  <AdminGuard allowedRoles={['super_admin']}>
                    <AdminSettings />
                  </AdminGuard>
                }
              />
              <Route path="activity-logs" element={<AdminActivityLogs />} />
              <Route path="profile" element={<AdminProfile />} />
              <Route path="*" element={<Navigate to="/adminoffice" replace />} />
            </Route>
          </Routes>
        </Suspense>
      </FirebaseAuthProvider>
    </FirebaseErrorBoundary>
  );
}

export default AdminRoutes;
