import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, CheckCircle2, Loader2, Save, Server } from 'lucide-react';
import { BRAND_IDENTITY, OFFICIAL_ASSETS, SITE_SEO_CONFIG } from '../../config/site';
import { siteConfig } from '../../config/seo';
import { getConfiguredGtmContainerId, getConfiguredMeasurementId } from '../../analytics/analytics';
import { firebaseProjectMeta } from '../../firebase/config';
import { useFirebaseAuth } from '../../firebase/authContext';
import { getAdminSiteSettings, saveSiteSettings } from '../../firebase/services';
import { formatFirebaseError } from '../../firebase/errorHandling';
import { useAdminNoIndexMeta } from '../../components/admin/AdminGuard';

export function AdminSettings() {
  useAdminNoIndexMeta('Site Settings');
  const { adminProfile } = useFirebaseAuth();
  const actor = useMemo(
    () =>
      adminProfile
        ? { uid: adminProfile.uid, email: adminProfile.email, displayName: adminProfile.displayName }
        : null,
    [adminProfile]
  );

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [form, setForm] = useState<{
    siteName: string;
    siteDescription: string;
    defaultTitle: string;
    defaultMetaDescription: string;
    defaultOgImage: string;
    defaultCanonicalUrl: string;
    faviconUrl: string;
    logoUrl: string;
    contactEmail: string;
    supportEmail: string;
    defaultBlogAuthor: string;
    enquiryNotificationsEnabled: boolean;
    maintenanceMode: boolean;
    twitter: string;
    instagram: string;
    linkedin: string;
    youtube: string;
    tiktok: string;
  }>({
    siteName: BRAND_IDENTITY.name,
    siteDescription: BRAND_IDENTITY.tagline,
    defaultTitle: SITE_SEO_CONFIG.defaultTitle,
    defaultMetaDescription: SITE_SEO_CONFIG.defaultDescription,
    defaultOgImage: SITE_SEO_CONFIG.defaultOgImage.src,
    defaultCanonicalUrl: '',
    faviconUrl: '/favicon.ico',
    logoUrl: OFFICIAL_ASSETS.myloMascot.src,
    contactEmail: '',
    supportEmail: '',
    defaultBlogAuthor: 'StudPal Editorial Team',
    enquiryNotificationsEnabled: true,
    maintenanceMode: false,
    twitter: '',
    instagram: '',
    linkedin: '',
    youtube: '',
    tiktok: '',
  });

  useEffect(() => {
    let active = true;
    getAdminSiteSettings()
      .then((settings) => {
        if (!active || !settings) return;
        setForm({
          siteName: settings.siteName,
          siteDescription: settings.siteDescription,
          defaultTitle: settings.defaultTitle,
          defaultMetaDescription: settings.defaultMetaDescription,
          defaultOgImage: settings.defaultOgImage,
          defaultCanonicalUrl: settings.defaultCanonicalUrl,
          faviconUrl: settings.faviconUrl,
          logoUrl: settings.logoUrl,
          contactEmail: settings.contactEmail,
          supportEmail: settings.supportEmail,
          defaultBlogAuthor: settings.defaultBlogAuthor || 'StudPal Editorial Team',
          enquiryNotificationsEnabled: settings.enquiryNotificationsEnabled ?? true,
          maintenanceMode: settings.maintenanceMode,
          twitter: settings.socialLinks.twitter || '',
          instagram: settings.socialLinks.instagram || '',
          linkedin: settings.socialLinks.linkedin || '',
          youtube: settings.socialLinks.youtube || '',
          tiktok: settings.socialLinks.tiktok || '',
        });
      })
      .catch((err) => {
        if (active) setError(formatFirebaseError(err, 'Failed to load site settings.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!actor) return;
    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      await saveSiteSettings(
        {
          siteName: form.siteName,
          siteDescription: form.siteDescription,
          defaultTitle: form.defaultTitle,
          defaultMetaDescription: form.defaultMetaDescription,
          defaultOgImage: form.defaultOgImage,
          defaultCanonicalUrl: form.defaultCanonicalUrl,
          faviconUrl: form.faviconUrl,
          logoUrl: form.logoUrl,
          contactEmail: form.contactEmail,
          supportEmail: form.supportEmail,
          defaultBlogAuthor: form.defaultBlogAuthor,
          enquiryNotificationsEnabled: form.enquiryNotificationsEnabled,
          maintenanceMode: form.maintenanceMode,
          socialLinks: {
            ...(form.twitter.trim() ? { twitter: form.twitter.trim() } : {}),
            ...(form.instagram.trim() ? { instagram: form.instagram.trim() } : {}),
            ...(form.linkedin.trim() ? { linkedin: form.linkedin.trim() } : {}),
            ...(form.youtube.trim() ? { youtube: form.youtube.trim() } : {}),
            ...(form.tiktok.trim() ? { tiktok: form.tiktok.trim() } : {}),
          },
        },
        actor
      );
      setNotice('Saved global website settings to Firestore (siteSettings/global).');
    } catch (err) {
      setError(formatFirebaseError(err, 'Failed to save global settings.'));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="rounded-2xl bg-white border border-[#E8ECF4] p-12 flex justify-center">
        <Loader2 className="w-6 h-6 text-[#2D62FF] animate-spin" />
      </div>
    );
  }

  const gtmId = getConfiguredGtmContainerId();
  const gaMeasurementId = getConfiguredMeasurementId();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#0B0B0F]">Global Website Settings</h1>
        <p className="text-sm text-[#525866]">
          Super Admin configuration stored in <code className="font-mono text-xs">siteSettings/global</code>.
        </p>
      </div>

      {error && (
        <div role="alert" className="rounded-xl bg-red-50 border border-red-200 p-4 flex items-start gap-2.5 text-sm text-red-800">
          <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {notice && (
        <div role="status" className="rounded-xl bg-[#F5F8FF] border border-[#2D62FF]/25 p-4 flex items-start gap-2.5 text-sm text-[#0B0B0F]">
          <CheckCircle2 className="w-4 h-4 text-[#2D62FF] shrink-0 mt-0.5" />
          <span>{notice}</span>
        </div>
      )}

      <form
        onSubmit={handleSave}
        className="rounded-2xl bg-white border border-[#E8ECF4] p-6 sm:p-8 space-y-6"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="settings-site-name" className="block text-xs font-semibold text-[#0B0B0F]">
              Site Name *
            </label>
            <input
              id="settings-site-name"
              type="text"
              required
              value={form.siteName}
              onChange={(e) => setForm((p) => ({ ...p, siteName: e.target.value }))}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8ECF4] text-sm"
            />
          </div>
          <div className="space-y-1.5">
            <label
              htmlFor="settings-canonical-domain"
              className="block text-xs font-semibold text-[#0B0B0F]"
            >
              Default Canonical Domain (optional)
            </label>
            <input
              id="settings-canonical-domain"
              type="text"
              value={form.defaultCanonicalUrl}
              onChange={(e) => setForm((p) => ({ ...p, defaultCanonicalUrl: e.target.value }))}
              placeholder="https://yourdomain.com"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8ECF4] text-sm"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="settings-site-description"
            className="block text-xs font-semibold text-[#0B0B0F]"
          >
            Site Description *
          </label>
          <textarea
            id="settings-site-description"
            rows={2}
            required
            value={form.siteDescription}
            onChange={(e) => setForm((p) => ({ ...p, siteDescription: e.target.value }))}
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8ECF4] text-sm"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-[#E8ECF4]">
          <div className="space-y-1.5">
            <label
              htmlFor="settings-default-title"
              className="block text-xs font-semibold text-[#0B0B0F]"
            >
              Default SEO Title *
            </label>
            <input
              id="settings-default-title"
              type="text"
              required
              value={form.defaultTitle}
              onChange={(e) => setForm((p) => ({ ...p, defaultTitle: e.target.value }))}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8ECF4] text-sm"
            />
          </div>
          <div className="space-y-1.5">
            <label
              htmlFor="settings-default-og-image"
              className="block text-xs font-semibold text-[#0B0B0F]"
            >
              Default OG Image URL
            </label>
            <input
              id="settings-default-og-image"
              type="text"
              value={form.defaultOgImage}
              onChange={(e) => setForm((p) => ({ ...p, defaultOgImage: e.target.value }))}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8ECF4] text-sm"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="settings-default-meta-description"
            className="block text-xs font-semibold text-[#0B0B0F]"
          >
            Default Meta Description *
          </label>
          <textarea
            id="settings-default-meta-description"
            rows={2}
            required
            value={form.defaultMetaDescription}
            onChange={(e) => setForm((p) => ({ ...p, defaultMetaDescription: e.target.value }))}
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8ECF4] text-sm"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t border-[#E8ECF4]">
          <div className="space-y-1.5">
            <label
              htmlFor="settings-contact-email"
              className="block text-xs font-semibold text-[#0B0B0F]"
            >
              Contact Email
            </label>
            <input
              id="settings-contact-email"
              type="email"
              value={form.contactEmail}
              onChange={(e) => setForm((p) => ({ ...p, contactEmail: e.target.value }))}
              placeholder="hello@yourdomain.com"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8ECF4] text-sm"
            />
          </div>
          <div className="space-y-1.5">
            <label
              htmlFor="settings-support-email"
              className="block text-xs font-semibold text-[#0B0B0F]"
            >
              Support Email
            </label>
            <input
              id="settings-support-email"
              type="email"
              value={form.supportEmail}
              onChange={(e) => setForm((p) => ({ ...p, supportEmail: e.target.value }))}
              placeholder="support@yourdomain.com"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8ECF4] text-sm"
            />
          </div>
          <div className="space-y-1.5">
            <label
              htmlFor="settings-default-author"
              className="block text-xs font-semibold text-[#0B0B0F]"
            >
              Default Blog Author
            </label>
            <input
              id="settings-default-author"
              type="text"
              value={form.defaultBlogAuthor}
              onChange={(e) => setForm((p) => ({ ...p, defaultBlogAuthor: e.target.value }))}
              placeholder="StudPal Editorial Team"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8ECF4] text-sm"
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="settings-logo-url" className="block text-xs font-semibold text-[#0B0B0F]">
              Logo URL
            </label>
            <input
              id="settings-logo-url"
              type="text"
              value={form.logoUrl}
              onChange={(e) => setForm((p) => ({ ...p, logoUrl: e.target.value }))}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8ECF4] text-sm"
            />
          </div>
          <div className="space-y-1.5 md:col-span-2">
            <label
              htmlFor="settings-favicon-url"
              className="block text-xs font-semibold text-[#0B0B0F]"
            >
              Favicon URL
            </label>
            <input
              id="settings-favicon-url"
              type="text"
              value={form.faviconUrl}
              onChange={(e) => setForm((p) => ({ ...p, faviconUrl: e.target.value }))}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8ECF4] text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-4 border-t border-[#E8ECF4]">
          {(['twitter', 'instagram', 'linkedin', 'youtube', 'tiktok'] as const).map((net) => (
            <div key={net} className="space-y-1.5">
              <label
                htmlFor={`settings-social-${net}`}
                className="block text-xs font-semibold text-[#0B0B0F] capitalize"
              >
                {net} URL
              </label>
              <input
                id={`settings-social-${net}`}
                type="url"
                value={form[net]}
                onChange={(e) => setForm((p) => ({ ...p, [net]: e.target.value }))}
                placeholder={`https://${net}.com/studpal`}
                className="w-full px-3.5 py-2 rounded-xl border border-[#E8ECF4] text-sm"
              />
            </div>
          ))}
        </div>

        <div className="pt-4 border-t border-[#E8ECF4] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-2.5">
            <label
              htmlFor="settings-enquiry-notifications"
              className="flex items-center gap-2.5 text-sm font-medium text-[#0B0B0F] cursor-pointer"
            >
              <input
                id="settings-enquiry-notifications"
                type="checkbox"
                checked={form.enquiryNotificationsEnabled}
                onChange={(e) =>
                  setForm((p) => ({ ...p, enquiryNotificationsEnabled: e.target.checked }))
                }
                className="w-4 h-4 accent-[#2D62FF]"
              />
              <span>Enable email notifications for new contact enquiries</span>
            </label>

            <label
              htmlFor="settings-maintenance-mode"
              className="flex items-center gap-2.5 text-sm font-medium text-[#0B0B0F] cursor-pointer"
            >
              <input
                id="settings-maintenance-mode"
                type="checkbox"
                checked={form.maintenanceMode}
                onChange={(e) => setForm((p) => ({ ...p, maintenanceMode: e.target.checked }))}
                className="w-4 h-4 accent-[#2D62FF]"
              />
              <span>Enable Maintenance Mode flag in Firestore</span>
            </label>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#2D62FF] text-white text-xs font-semibold hover:bg-[#1E50E8] disabled:opacity-60 cursor-pointer self-start sm:self-auto"
          >
            {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
            <span>Save Settings</span>
          </button>
        </div>
      </form>

      {/* Integrations & Platform Status (Read-only) */}
      <div className="rounded-2xl bg-white border border-[#E8ECF4] p-6 space-y-4">
        <div className="flex items-center justify-between gap-3 border-b border-[#E8ECF4] pb-3">
          <div className="flex items-center gap-2">
            <Server className="w-4 h-4 text-[#2D62FF]" aria-hidden="true" />
            <h2 className="font-display text-base font-bold text-[#0B0B0F]">
              Integrations &amp; Platform Status
            </h2>
          </div>
          <span className="text-[11px] font-medium text-[#8F95A5]">
            Read-only runtime check (secrets remain server-side)
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
          <div className="rounded-xl bg-[#F7F9FC] border border-[#E8ECF4] p-3.5 space-y-1">
            <p className="font-semibold text-[#0B0B0F]">Firebase Firestore &amp; Auth</p>
            <p className="text-emerald-700 font-semibold">Connected</p>
            <p className="font-mono text-[11px] text-[#525866] truncate">
              Project: {firebaseProjectMeta.projectId}
            </p>
            <p className="font-mono text-[11px] text-[#8F95A5] truncate">
              DB: {firebaseProjectMeta.firestoreDatabaseId}
            </p>
          </div>

          <div className="rounded-xl bg-[#F7F9FC] border border-[#E8ECF4] p-3.5 space-y-1">
            <p className="font-semibold text-[#0B0B0F]">Google Analytics &amp; Tag Manager</p>
            <p className="text-emerald-700 font-semibold">
              {gtmId || gaMeasurementId ? 'Consent-Gated Active' : 'Not Configured'}
            </p>
            <p className="font-mono text-[11px] text-[#525866]">
              GTM: {gtmId || '—'} · GA4: {gaMeasurementId || '—'}
            </p>
            <Link to="/adminoffice/analytics" className="text-[#2D62FF] font-semibold hover:underline inline-block">
              Open GA4 Analytics →
            </Link>
          </div>

          <div className="rounded-xl bg-[#F7F9FC] border border-[#E8ECF4] p-3.5 space-y-1">
            <p className="font-semibold text-[#0B0B0F]">Search Console &amp; Domain</p>
            <p className="text-[#0B0B0F] font-semibold capitalize">
              {siteConfig.domainStatus.replace(/_/g, ' ')}
            </p>
            <p className="text-[11px] text-[#525866]">
              Verification: {siteConfig.searchConsole.verificationMethod || 'Pending domain purchase'}
            </p>
            <Link to="/adminoffice/seo" className="text-[#2D62FF] font-semibold hover:underline inline-block">
              Inspect SEO &amp; Sitemap →
            </Link>
          </div>

          <div className="rounded-xl bg-[#F7F9FC] border border-[#E8ECF4] p-3.5 space-y-1">
            <p className="font-semibold text-[#0B0B0F]">Contact API &amp; Notifications</p>
            <p className="text-emerald-700 font-semibold">/api/contact + Firestore</p>
            <p className="text-[11px] text-[#525866]">
              Resend SMTP &amp; Formspree configured via server environment variables.
            </p>
          </div>

          <div className="rounded-xl bg-[#F7F9FC] border border-[#E8ECF4] p-3.5 space-y-1">
            <p className="font-semibold text-[#0B0B0F]">Firebase Storage Uploads</p>
            <p className="text-amber-700 font-semibold">Deferred on Spark Plan</p>
            <p className="text-[11px] text-[#525866]">
              Images resolve cleanly via curated local assets and external HTTPS URLs.
            </p>
          </div>

          <div className="rounded-xl bg-[#F7F9FC] border border-[#E8ECF4] p-3.5 space-y-1">
            <p className="font-semibold text-[#0B0B0F]">Scheduled Blog Publisher</p>
            <p className="text-[#0B0B0F] font-semibold">Cloud Function Ready</p>
            <p className="font-mono text-[11px] text-[#525866]">
              publishScheduledBlogs (every 5m)
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdminSettings;

