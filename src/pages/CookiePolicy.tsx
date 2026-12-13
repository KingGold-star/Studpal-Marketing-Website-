import React from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, SlidersHorizontal } from 'lucide-react';
import {
  COOKIE_POLICY_TOC,
  LEGAL_ENTITY_CONFIG,
  VERIFIED_COOKIE_INVENTORY,
} from '../config/legalData';
import {
  LegalConfigField,
  LegalDocumentLayout,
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
      introNote="This Cookie Policy explains what cookies are, why StudPal uses them on our website, and how you can accept, reject, or adjust your preferences at any time. For broader details on how StudPal handles personal data, see our Privacy Policy."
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
                ? `Preferences saved on ${savedAtLabel}.`
                : 'No optional analytics cookies run until you provide consent.'}{' '}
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
          Cookies are small text files stored in your web browser when you visit a website. Similar browser storage technologies also allow a website to save small pieces of information locally on your device between page views.
        </p>
        <p>
          These technologies keep the site working reliably, remember your privacy choices, and—when you allow it—help us understand which pages and resources students find most useful.
        </p>
      </LegalSection>

      {/* 2. Why We Use Cookies */}
      <LegalSection id="why-we-use-cookies" number="02" title="Why We Use Cookies">
        <p>On the StudPal website, cookies and browser storage are used for:</p>
        <ul className="list-disc pl-5 space-y-2">
          <li>
            <strong>Essential website operation &amp; consent memory:</strong> Saving your cookie choices so the site respects whether optional cookies are enabled or turned off.
          </li>
          <li>
            <strong>Optional convenience preferences:</strong> Supporting interface convenience settings if you choose to enable Functional cookies.
          </li>
          <li>
            <strong>Optional usage analytics:</strong> Understanding which study guides, FAQs, and product pages are most helpful so we can improve the website experience.
          </li>
        </ul>
      </LegalSection>

      {/* 3. Types of Cookies */}
      <LegalSection id="types-of-cookies" number="03" title="Types of Cookies">
        <ul className="list-disc pl-5 space-y-2">
          <li>
            <strong>Strictly Necessary:</strong> Required for core website functionality, security, and remembering your privacy preferences. These stay active and cannot be turned off.
          </li>
          <li>
            <strong>Functional (Optional):</strong> Remember optional convenience settings during your visit.
          </li>
          <li>
            <strong>Analytics (Optional):</strong> Help us measure aggregated page visits and site interactions so we can improve content and navigation.
          </li>
          <li>
            <strong>Marketing / Advertising (Not currently used):</strong> StudPal does not currently run third-party advertising or retargeting cookies on this website.
          </li>
        </ul>
      </LegalSection>

      {/* 4. Cookies Used by StudPal */}
      <LegalSection id="cookies-used-by-studpal" number="04" title="Cookies Used by StudPal">
        <p>
          Below is a clear summary of the cookies and browser storage categories used on the StudPal website and why each one is needed:
        </p>

        <div className="overflow-x-auto rounded-2xl border border-[#E8ECF4] bg-[#FFFFFF]">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="bg-[#F5F8FF] border-b border-[#E8ECF4] text-[#0B0B0F]">
                <th className="py-3 px-4 font-semibold">Cookie / Storage</th>
                <th className="py-3 px-4 font-semibold">Category</th>
                <th className="py-3 px-4 font-semibold">Provider</th>
                <th className="py-3 px-4 font-semibold">Purpose &amp; Duration</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8ECF4] text-[#374151]">
              {VERIFIED_COOKIE_INVENTORY.map((item) => (
                <tr key={item.id} className="align-top">
                  <td className="py-3.5 px-4 font-medium text-[#0B0B0F] whitespace-nowrap">
                    <span>{item.name}</span>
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
      </LegalSection>

      {/* 5. First-Party and Third-Party Cookies */}
      <LegalSection id="first-and-third-party" number="05" title="First-Party and Third-Party Cookies">
        <p>
          <strong>First-party cookies and storage</strong> are set directly by StudPal to support core website operation and remember your privacy preferences.
        </p>
        <p>
          <strong>Third-party cookies</strong> may be set by trusted external services such as Google Analytics when Analytics cookies are enabled, helping us measure general website traffic and improve our study resources. We do not use advertising or cross-site ad tracking cookies.
        </p>
      </LegalSection>

      {/* 6. Cookie Duration */}
      <LegalSection id="cookie-duration" number="06" title="Cookie Duration">
        <p>
          Cookies and browser storage fall into two general categories based on how long they last:
        </p>
        <ul className="list-disc pl-5 space-y-2">
          <li>
            <strong>Session storage and cookies:</strong> Expire automatically when you close your browser tab or window.
          </li>
          <li>
            <strong>Persistent storage and cookies:</strong> Remain on your device for a set period or until you delete them, such as remembering your cookie preferences between visits.
          </li>
        </ul>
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
            Change or withdraw your consent at any time using the <strong>Cookie Settings</strong> link in the website footer or the button below.
          </li>
          <li>
            Withdrawing Analytics consent stops optional usage measurement and clears active analytics cookies where supported by your browser.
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
          Most web browsers allow you to view, block, or delete cookies and site storage directly through browser privacy settings (for example in Chrome, Safari, Firefox, or Edge). Clearing your browser storage will also reset your saved cookie preferences, so our notice will appear again on your next visit.
        </p>
      </LegalSection>

      {/* 9. Changes to This Policy */}
      <LegalSection id="changes-to-cookie-policy" number="09" title="Changes to This Policy">
        <p>
          If StudPal updates how cookies are used on the website, we will revise this Cookie Policy and update the &ldquo;Last updated&rdquo; date above so you can review your preferences again.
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
            value="Privacy Policy"
          />
        </dl>
      </LegalSection>
    </LegalDocumentLayout>
  );
}

export default CookiePolicy;
