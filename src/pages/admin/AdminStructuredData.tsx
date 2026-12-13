import React, { useEffect, useMemo, useState } from 'react';
import { AlertCircle, CheckCircle2, Code2, Loader2, Save, Trash2 } from 'lucide-react';
import { useFirebaseAuth } from '../../firebase/authContext';
import { listAdminPageSeo, savePageSeo } from '../../firebase/services';
import type { PageSeoRecord } from '../../firebase/types';
import { validateJsonLdInput } from '../../firebase/validators';
import { formatFirebaseError } from '../../firebase/errorHandling';
import { useAdminNoIndexMeta } from '../../components/admin/AdminGuard';
import { getProductionBaseUrl, siteConfig } from '../../config/seo';
import { MANAGED_SEO_PAGES } from './AdminSeo';

const JSONLD_TEMPLATES: Record<string, Record<string, unknown>> = {
  Organization: {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'StudPal',
    description: 'AI study companion helping students organise timetables, notes, and active recall.',
  },
  WebSite: {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'StudPal',
    inLanguage: 'en',
    description: 'Study smarter with Mylo AI Coach, structured study planners, and active recall quizzes.',
  },
  WebPage: {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: 'StudPal Page',
    description: 'Learn how StudPal helps students plan revision and prepare for exams.',
  },
  SoftwareApplication: {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'StudPal',
    applicationCategory: 'EducationalApplication',
    operatingSystem: 'Android, iOS',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
  },
  FAQPage: {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: 'What is StudPal?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'StudPal is an AI study companion designed for students to organise timetables, learn with Mylo, and test recall.',
        },
      },
    ],
  },
  BreadcrumbList: {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: getProductionBaseUrl(siteConfig)
          ? `${getProductionBaseUrl(siteConfig)}/`
          : 'https://yourdomain.com/',
      },
    ],
  },
  BlogPosting: {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: 'How to Build a Consistent Revision Timetable',
    description: 'A practical framework for organising exam preparation without burnout.',
    author: { '@type': 'Organization', name: 'StudPal' },
  },
};

export function AdminStructuredData() {
  useAdminNoIndexMeta('Structured Data');
  const { adminProfile } = useFirebaseAuth();
  const actor = useMemo(
    () =>
      adminProfile
        ? { uid: adminProfile.uid, email: adminProfile.email, displayName: adminProfile.displayName }
        : null,
    [adminProfile]
  );

  const [recordsByPageId, setRecordsByPageId] = useState<Record<string, PageSeoRecord>>({});
  const [selectedPageId, setSelectedPageId] = useState<string>('home');
  const [jsonText, setJsonText] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    listAdminPageSeo()
      .then((list) => {
        if (!active) return;
        const map: Record<string, PageSeoRecord> = {};
        for (const item of list) map[item.pageId] = item;
        setRecordsByPageId(map);
        const initial = map[selectedPageId]?.structuredData;
        setJsonText(initial ? JSON.stringify(initial, null, 2) : '');
      })
      .catch((err) => {
        if (active) setError(formatFirebaseError(err, 'Failed to load structured data records.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const selectedDef =
    MANAGED_SEO_PAGES.find((p) => p.pageId === selectedPageId) || MANAGED_SEO_PAGES[0];

  const validation = useMemo(() => validateJsonLdInput(jsonText), [jsonText]);

  const handleSelectPage = (pageId: string) => {
    setSelectedPageId(pageId);
    setError(null);
    setNotice(null);
    const saved = recordsByPageId[pageId]?.structuredData;
    setJsonText(saved ? JSON.stringify(saved, null, 2) : '');
  };

  const handleApplyTemplate = (templateKey: string) => {
    const template = JSONLD_TEMPLATES[templateKey];
    if (!template) return;
    setJsonText(JSON.stringify(template, null, 2));
    setError(null);
    setNotice(null);
  };

  const handleSave = async (clearOverride = false) => {
    if (!actor) return;
    setError(null);
    setNotice(null);

    let dataToSave: Record<string, unknown> | null = null;
    if (!clearOverride && jsonText.trim()) {
      const check = validateJsonLdInput(jsonText);
      if (!check.valid) {
        setError(check.error);
        return;
      }
      dataToSave = check.data;
    }

    setSaving(true);
    try {
      const existing = recordsByPageId[selectedDef.pageId];
      const saved = await savePageSeo(
        {
          pageId: selectedDef.pageId,
          pageName: selectedDef.pageName,
          route: selectedDef.route,
          title: existing?.title || selectedDef.defaultTitle,
          metaDescription: existing?.metaDescription || selectedDef.defaultDescription,
          canonicalUrl: existing?.canonicalUrl || '',
          robots: existing?.robots || 'index,follow',
          ogTitle: existing?.ogTitle || '',
          ogDescription: existing?.ogDescription || '',
          ogImage: existing?.ogImage || '',
          twitterTitle: existing?.twitterTitle || '',
          twitterDescription: existing?.twitterDescription || '',
          twitterImage: existing?.twitterImage || '',
          structuredData: dataToSave,
        },
        actor
      );
      setRecordsByPageId((prev) => ({ ...prev, [saved.pageId]: saved }));
      if (clearOverride) setJsonText('');
      setNotice(
        clearOverride
          ? `Cleared custom JSON-LD override for ${selectedDef.pageName}. Default structured data will render.`
          : `Saved validated JSON-LD structured data for ${selectedDef.pageName}.`
      );
    } catch (err) {
      setError(formatFirebaseError(err, 'Failed to save structured data.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#0B0B0F]">
          JSON-LD Structured Data Manager
        </h1>
        <p className="text-sm text-[#525866]">
          Validate and publish schema.org JSON-LD per route. Invalid JSON or executable scripts are
          blocked automatically before saving.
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

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <aside className="lg:col-span-4 rounded-2xl bg-white border border-[#E8ECF4] p-4 space-y-1.5 self-start">
          <p className="px-2 pb-2 text-xs font-semibold uppercase tracking-wider text-[#8F95A5]">
            Select Route
          </p>
          {MANAGED_SEO_PAGES.map((page) => {
            const hasSchema = Boolean(recordsByPageId[page.pageId]?.structuredData);
            const active = page.pageId === selectedPageId;
            return (
              <button
                key={page.pageId}
                type="button"
                onClick={() => handleSelectPage(page.pageId)}
                className={`w-full text-left px-3 py-2.5 rounded-xl flex items-center justify-between gap-2 cursor-pointer ${
                  active
                    ? 'bg-[#F5F8FF] text-[#2D62FF] font-semibold'
                    : 'text-[#0B0B0F] hover:bg-[#F7F9FC]'
                }`}
              >
                <div>
                  <p className="text-sm">{page.pageName}</p>
                  <p className="text-[11px] font-mono text-[#8F95A5]">{page.route}</p>
                </div>
                {hasSchema && (
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-[#F5F8FF] text-[#2D62FF] border border-[#2D62FF]/20">
                    Custom
                  </span>
                )}
              </button>
            );
          })}
        </aside>

        <div className="lg:col-span-8 space-y-5">
          {loading ? (
            <div className="rounded-2xl bg-white border border-[#E8ECF4] p-12 flex justify-center">
              <Loader2 className="w-6 h-6 text-[#2D62FF] animate-spin" />
            </div>
          ) : (
            <div className="rounded-2xl bg-white border border-[#E8ECF4] p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Code2 className="w-4 h-4 text-[#2D62FF]" />
                  <h2 className="font-display text-base font-bold text-[#0B0B0F]">
                    {selectedDef.pageName} ({selectedDef.route})
                  </h2>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {Object.keys(JSONLD_TEMPLATES).map((tpl) => (
                    <button
                      key={tpl}
                      type="button"
                      onClick={() => handleApplyTemplate(tpl)}
                      className="px-2.5 py-1 rounded-lg border border-[#E8ECF4] text-[11px] font-semibold text-[#525866] hover:border-[#2D62FF] hover:text-[#2D62FF] cursor-pointer"
                    >
                      + {tpl}
                    </button>
                  ))}
                </div>
              </div>

              <label htmlFor="structured-data-json" className="sr-only">
                JSON-LD Structured Data Payload
              </label>
              <textarea
                id="structured-data-json"
                aria-label="JSON-LD structured data JSON editor"
                rows={14}
                value={jsonText}
                onChange={(e) => setJsonText(e.target.value)}
                placeholder="Paste schema.org JSON-LD or select a template above. Leave empty to use StudPal's built-in structured data for this route."
                className="w-full px-4 py-3 rounded-xl border border-[#E8ECF4] bg-[#FAFBFE] text-xs font-mono leading-relaxed focus:bg-white focus:outline-none focus:border-[#2D62FF]"
              />

              {/* Live Validation Status */}
              {jsonText.trim() && (
                <div
                  className={`rounded-xl p-3.5 text-xs flex items-start gap-2 ${
                    validation.valid
                      ? 'bg-emerald-50 border border-emerald-200 text-emerald-800'
                      : 'bg-red-50 border border-red-200 text-red-800'
                  }`}
                >
                  {validation.valid ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>Valid schema.org JSON-LD. Safe for script injection.</span>
                    </>
                  ) : (
                    <>
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>{validation.error}</span>
                    </>
                  )}
                </div>
              )}

              {/* Escaped Output Preview */}
              {jsonText.trim() && validation.valid && validation.serialized && (
                <div className="space-y-1.5">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#8F95A5]">
                    Escaped Output Preview
                  </p>
                  <pre className="p-3.5 rounded-xl bg-[#0B0B0F] text-[#E8ECF4] text-[11px] font-mono overflow-x-auto">
                    {`<script type="application/ld+json">${validation.serialized}</script>`}
                  </pre>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#E8ECF4]">
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => void handleSave(true)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#E8ECF4] text-xs font-semibold text-[#525866] hover:text-red-600 hover:border-red-200 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Reset to Built-in Schema</span>
                </button>
                <button
                  type="button"
                  disabled={saving || (Boolean(jsonText.trim()) && !validation.valid)}
                  onClick={() => void handleSave(false)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#2D62FF] text-white text-xs font-semibold hover:bg-[#1E50E8] disabled:opacity-50 cursor-pointer"
                >
                  {saving ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Save className="w-3.5 h-3.5" />
                  )}
                  <span>Save Structured Data</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default AdminStructuredData;
