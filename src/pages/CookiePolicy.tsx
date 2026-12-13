import React from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, SlidersHorizontal } from 'lucide-react';
import {
  COOKIE_POLICY_TOC,
  LEGAL_ENTITY_CONFIG,
  VERIFIED_COOKIE_INVENTORY,
  VERIFIED_WEBSITE_INTEGRATIONS,
} from '../config/legalData';
import {
  LegalConfigField,
  LegalDocumentLayout,
  LegalReviewCallout,
  LegalSection,
} from '../components/legal/LegalDocumentLayout';
import { usePageSeo } from '../utils/seo';
import { useCookieConsent } from '../utils/cookieConsent';

export function CookiePolicy() {
  usePageSeo('cookie-policy');
  const { consent, openPreferences, withdrawConsent } = useCookieConsent();

  const savedAtLabel = consent?.timestamp
    ? new Intl.DateTimeFormat('en-GB', {
        dateStyle: 'medium',
        timeStyle: 'short',
      }).format(new Date(consent.timestamp))
    : null;

  return (
    <LegalDocumentLayout
      pageId="cookie-policy"
      eyebrow="WEBSITE TRANSPARENCY"
      title="Cookie Policy"
      supportingText="Learn how StudPal uses cookies and similar technologies to support website functionality, understand usage and improve your experience."
      introNote="This Cookie Policy explains what cookies and browser storage technologies are used on the StudPal website, what each category does, and how you can accept, reject, or adjust your preferences at any time. For broader details on how StudPal handles personal data, see our Privacy Policy."
      tableOfContents={COOKIE_POLICY_TOC}
    >
      {/* Live Consent Summary Bar */}
      <div className="pb-8 border-b border-[#E8ECF4] pt-2">
        <div className="rounded-2xl bg-[#F5F8FF] border border-[#E8ECF4] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-semibold text-[#2D62FF]">
              Your Current Website Cookie Preferences
            </p>
            <p className="text-sm font-semibold text-[#0B0B0F]">
              {consent
                ? `Necessary: On · Functional: ${consent.functional ? 'On' : 'Off'} · Analytics: ${consent.analytics ? 'On' : 'Off'} · Marketing: ${consent.marketing ? 'On' : 'Off'}`
                : 'Essential only (optional analytics and functional cookies are currently off)'}
            </p>
            <p className="text-xs text-[#6B7280]">
              {savedAtLabel
                ? `Saved on ${savedAtLabel} (Consent version ${consent?.version}).`
                : 'No optional tracking scripts run until you provide consent.'}{' '}
              View our{' '}
              <Link to="/privacy-policy" className="font-semibold text-[#2D62FF] hover:underline">
                Privacy Policy
              </Link>
              .
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={openPreferences}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#2D62FF] text-white hover:bg-[#1E50E8] studpal-primary-shadow studpal-btn-hover studpal-btn-hover-primary text-xs font-semibold cursor-pointer whitespace-nowrap"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Manage Preferences</span>
            </button>
            {consent && (consent.analytics || consent.functional || consent.marketing) && (
              <button
                type="button"
                onClick={withdrawConsent}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#FFFFFF] border border-[#E8ECF4] hover:border-[#2D62FF]/45 hover:bg-[#F5F8FF] hover:text-[#2D62FF] studpal-btn-hover studpal-btn-hover-soft text-xs font-semibold text-[#0B0B0F] cursor-pointer whitespace-nowrap"
              >
                <span>Withdraw Optional Consent</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 1. What Are Cookies? */}
      <LegalSection id="what-are-cookies" number="01" title="What Are Cookies?">
        <p>
          Cookies are small text files stored in your web browser when you visit a website. Related browser storage technologies—such as <code className="text-xs text-[#0B0B0F]">localStorage</code>—similarly allow a website to save small pieces of state locally on your device between page views.
        </p>
        <p>
          These technologies can support essential site operation, remember your privacy choices, or—when permitted by you—help understand how visitors navigate pages.
        </p>
      </LegalSection>

      {/* 2. Why We Use Cookies */}
      <LegalSection id="why-we-use-cookies" number="02" title="Why We Use Cookies">
        <p>On the StudPal marketing website, cookies and local browser storage are used for:</p>
        <ul className="list-disc pl-5 space-y-2">
          <li>
            <strong>Essential website operation &amp; consent memory:</strong> Saving your cookie consent choices so the site respects whether optional tracking is enabled or blocked.
          </li>
          <li>
            <strong>Optional convenience preferences:</strong> Supporting optional interface convenience settings if you enable Functional cookies.
          </li>
          <li>
            <strong>Optional usage analytics &amp; performance measurement:</strong> Loading Google Analytics 4 solely when you consent to Analytics cookies, helping us understand which study guides, FAQ items, and product pages students find most helpful.
          </li>
        </ul>
      </LegalSection>

      {/* 3. Types of Cookies */}
      <LegalSection id="types-of-cookies" number="03" title="Types of Cookies">
        <ul className="list-disc pl-5 space-y-2">
          <li>
            <strong>Strictly Necessary:</strong> Required for core functionality, form security, and remembering your privacy preferences. These remain active and cannot be turned off through our preference panel.
          </li>
          <li>
            <strong>Functional (Optional):</strong> Remember optional user convenience choices where applicable.
          </li>
          <li>
            <strong>Analytics (Optional):</strong> Measure aggregated page visits and site interactions via Google Analytics 4. Kept strictly disabled until you opt in.
          </li>
          <li>
            <strong>Marketing / Advertising (Not currently deployed):</strong> StudPal does not currently deploy advertising, retargeting, or third-party ad-network tracking cookies on this website.
          </li>
        </ul>
      </LegalSection>

      {/* 4. Cookies Used by StudPal */}
      <LegalSection id="cookies-used-by-studpal" number="04" title="Cookies Used by StudPal">
        <p>
          Based on technical inspection of the StudPal website codebase, the following cookies and storage entries apply:
        </p>

        <div className="overflow-x-auto rounded-2xl border border-[#E8ECF4] bg-[#FFFFFF]">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="bg-[#F5F8FF] border-b border-[#E8ECF4] text-[#0B0B0F]">
                <th className="py-3 px-4 font-semibold">Name</th>
                <th className="py-3 px-4 font-semibold">Category</th>
                <th className="py-3 px-4 font-semibold">Provider</th>
                <th className="py-3 px-4 font-semibold">Purpose &amp; Duration</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8ECF4] text-[#374151]">
              {VERIFIED_COOKIE_INVENTORY.map((item) => (
                <tr key={item.id} className="align-top">
                  <td className="py-3.5 px-4 font-medium text-[#0B0B0F] whitespace-nowrap">
                    <code className="text-xs">{item.name}</code>
                    <div className="mt-1 text-[11px] font-normal text-[#6B7280]">
                      {item.storageMechanism}
                    </div>
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap font-medium text-[#2D62FF]">
                    {item.category}
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap">{item.provider}</td>
                  <td className="py-3.5 px-4 min-w-[240px] space-y-1">
                    <p className="leading-relaxed">{item.purpose}</p>
                    <p className="text-xs text-[#6B7280]">
                      <strong>Duration:</strong> {item.duration}
                    </p>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <LegalReviewCallout title="Additional Technical Notes & Pre-Launch Audit Flag">
          <ul className="list-disc pl-4 space-y-1.5 mt-1">
            <li>
              <strong>Google Consent Mode v2:</strong> Before any analytics tag initializes, default signals set{' '}
              <code className="text-[#0B0B0F]">analytics_storage</code>,{' '}
              <code className="text-[#0B0B0F]">ad_storage</code>,{' '}
              <code className="text-[#0B0B0F]">ad_user_data</code>, and{' '}
              <code className="text-[#0B0B0F]">ad_personalization</code> to{' '}
              <code className="text-[#0B0B0F]">denied</code>. Opting into Analytics updates only{' '}
              <code className="text-[#0B0B0F]">analytics_storage</code> to{' '}
              <code className="text-[#0B0B0F]">granted</code>; advertising signals stay denied.
            </li>
            <li>
              <strong>Google Fonts:</strong> The website loads its typography stylesheets from Google Fonts in{' '}
              <code className="text-[#0B0B0F]">index.html</code> (font stylesheet request only; no advertising cookies).
            </li>
            <li>
              <strong>Contact Form (/contact):</strong> Submitting the contact form posts through our server route{' '}
              <code className="text-[#0B0B0F]">/api/contact</code> (protected against automated spam) to{' '}
              <code className="text-[#0B0B0F]">formspree.io</code>. No form inputs or personal details are transmitted to Google Analytics.
            </li>
            <li>
              <strong>No Authentication or Marketing Cookies on Website:</strong> This marketing website does not currently set user session authentication cookies, Google Tag Manager containers, or ad pixels. If authentication or additional scripts are added later, update this inventory prior to deployment.
            </li>
          </ul>
        </LegalReviewCallout>
      </LegalSection>

      {/* 5. First-Party and Third-Party Cookies */}
      <LegalSection id="first-and-third-party" number="05" title="First-Party and Third-Party Cookies">
        <p>
          <strong>First-party storage</strong> is created directly by StudPal on our website domain—such as <code className="text-xs text-[#0B0B0F]">studpal_cookie_consent_v1</code>, which stores your privacy decision.
        </p>
        <p>
          <strong>Third-party cookies</strong> are set by external providers when enabled. On this website, the verified optional third-party analytics integration is{' '}
          <strong>Google Analytics 4</strong>{' '}
          ({VERIFIED_WEBSITE_INTEGRATIONS.googleAnalyticsMeasurementId
            ? `Measurement ID ${VERIFIED_WEBSITE_INTEGRATIONS.googleAnalyticsMeasurementId}`
            : 'configured via VITE_GA_MEASUREMENT_ID'}
          ), which is prevented from loading until you explicitly opt into Analytics cookies.
        </p>
      </LegalSection>

      {/* 6. Cookie Duration */}
      <LegalSection id="cookie-duration" number="06" title="Cookie Duration">
        <p>
          Technologies used on websites generally fall into two categories:
        </p>
        <ul className="list-disc pl-5 space-y-2">
          <li>
            <strong>Session storage / cookies:</strong> Expire automatically when you close your browser tab or window.
          </li>
          <li>
            <strong>Persistent storage / cookies:</strong> Remain on your device for a defined duration or until deleted, such as your saved consent preferences in <code className="text-xs text-[#0B0B0F]">localStorage</code> or Google Analytics measurement cookies (when consented).
          </li>
        </ul>
        <p>
          Exact third-party retention durations in your Google Analytics 4 property settings should be verified against your live analytics configuration prior to final publication.
        </p>
      </LegalSection>

      {/* 7. Managing Cookie Preferences */}
      <LegalSection id="managing-cookie-preferences" number="07" title="Managing Cookie Preferences">
        <p>
          You have full control over optional cookies on the StudPal website:
        </p>
        <ul className="list-disc pl-5 space-y-2">
          <li>
            Use the banner shown on your first visit to choose <strong>Accept All</strong>, <strong>Reject Non-Essential</strong>, or <strong>Manage Preferences</strong>.
          </li>
          <li>
            Change or withdraw consent at any time using the persistent <strong>Cookie Settings</strong> link in the website footer or the button below.
          </li>
          <li>
            Withdrawing Analytics consent disables measurement (<code className="text-xs text-[#0B0B0F]">ga-disable</code>), stops event tracking, updates Google Consent Mode to denied, and removes active analytics cookies where supported by your browser.
          </li>
        </ul>

        <div className="pt-1 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={openPreferences}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#2D62FF] text-white hover:bg-[#1E50E8] studpal-primary-shadow studpal-btn-hover studpal-btn-hover-primary text-xs font-semibold cursor-pointer"
          >
            <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Open Cookie Settings</span>
          </button>
          <Link
            to="/privacy-policy"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#F5F8FF] hover:bg-[#EBF0FF] border border-[#E8ECF4] hover:border-[#2D62FF]/45 text-xs font-semibold text-[#0B0B0F] hover:text-[#2D62FF] studpal-btn-hover studpal-btn-hover-soft"
          >
            <span>Read Privacy Policy</span>
          </Link>
        </div>
      </LegalSection>

      {/* 8. Browser Cookie Controls */}
      <LegalSection id="browser-cookie-controls" number="08" title="Browser Cookie Controls">
        <p>
          Most web browsers allow you to view, block, or delete cookies and site storage directly through browser privacy settings (for example in Chrome, Safari, Firefox, or Edge). Please note that clearing site storage will also clear your saved <code className="text-xs text-[#0B0B0F]">studpal_cookie_consent_v1</code> choice, so our consent banner will prompt you again on your next visit.
        </p>
      </LegalSection>

      {/* 9. Changes to This Policy */}
      <LegalSection id="changes-to-cookie-policy" number="09" title="Changes to This Policy">
        <p>
          If StudPal adds new cookies, changes analytics providers, or updates consent behaviour, we will update this Cookie Policy, revise the &ldquo;Last updated&rdquo; date above, and—where required—increment our consent version so visitors can review and confirm their choices again.
        </p>
      </LegalSection>

      {/* 10. Contact Us */}
      <LegalSection id="contact-us" number="10" title="Contact Us">
        <p>
          Questions about cookies, tracking preferences, or our privacy practices can be sent using the details below or via our{' '}
          <Link to="/contact" className="font-semibold text-[#2D62FF] hover:underline">
            Contact &amp; Support page
          </Link>
          .
        </p>

        <dl className="rounded-2xl bg-[#FAFBFE] border border-[#E8ECF4] px-5 py-2">
          <LegalConfigField
            label="Privacy Contact Email"
            value={LEGAL_ENTITY_CONFIG.privacyEmail}
          />
          <LegalConfigField
            label="General Support Email"
            value={LEGAL_ENTITY_CONFIG.supportEmail}
          />
          <LegalConfigField
            label="Related Policy"
            value="Privacy Policy (/privacy-policy)"
          />
        </dl>
      </LegalSection>
    </LegalDocumentLayout>
  );
}

export default CookiePolicy;
