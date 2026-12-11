import React from 'react';
import { Link } from 'react-router-dom';
import { SlidersHorizontal } from 'lucide-react';
import {
  LEGAL_ENTITY_CONFIG,
  PRIVACY_POLICY_TOC,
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

export function PrivacyPolicy() {
  usePageSeo('privacy-policy');
  const { openPreferences } = useCookieConsent();

  return (
    <LegalDocumentLayout
      pageId="privacy-policy"
      eyebrow="YOUR PRIVACY MATTERS"
      title="Privacy Policy"
      supportingText="Your learning journey is personal. We're committed to handling your information responsibly and explaining clearly how StudPal collects, uses and protects your data."
      introNote="This draft Privacy Policy explains how StudPal collects, uses, shares, and safeguards personal information across the StudPal marketing website and the StudPal mobile study companion application (featuring Mylo, study planning, timetables, interactive quizzes, notes, and spaced repetition flashcards)."
      tableOfContents={PRIVACY_POLICY_TOC}
    >
      {/* 1. Introduction */}
      <LegalSection id="introduction" number="01" title="Introduction">
        <p>
          <strong>StudPal</strong> is an AI-powered personalised study planning and learning companion platform designed to help students organise their studies, understand difficult topics, practise active recall, and track their academic progress.
        </p>
        <p>
          This Privacy Policy describes how personal information is handled when you visit our website, submit a support enquiry, request launch updates, or use the StudPal mobile application and related services (&ldquo;Services&rdquo;). It applies to students, prospective users, website visitors, and—where Guardian features are enabled—parents or legal guardians.
        </p>

        <dl className="rounded-2xl bg-[#FAFBFE] border border-[#E8ECF4] px-5 py-2">
          <LegalConfigField
            label="Data Controller / Legal Entity"
            value={LEGAL_ENTITY_CONFIG.legalEntityName}
          />
          <LegalConfigField
            label="Registered Address"
            value={LEGAL_ENTITY_CONFIG.registeredAddress}
          />
          <LegalConfigField
            label="Operating Jurisdiction"
            value={LEGAL_ENTITY_CONFIG.operatingJurisdiction}
          />
          <LegalConfigField
            label="Privacy Contact Email"
            value={LEGAL_ENTITY_CONFIG.privacyEmail}
          />
        </dl>

        <p className="text-sm text-[#6B7280]">
          You can also reach us regarding privacy questions through our{' '}
          <Link to="/contact" className="font-semibold text-[#2D62FF] hover:underline">
            Contact &amp; Support page
          </Link>
          .
        </p>
      </LegalSection>

      {/* 2. Information We Collect */}
      <LegalSection id="information-we-collect" number="02" title="Information We Collect">
        <p>
          We distinguish clearly between information currently collected on the StudPal marketing website and information that may be collected when you create an account and use interactive features inside the StudPal mobile application.
        </p>

        <div className="space-y-3">
          <h3 className="text-base font-semibold text-[#0B0B0F]">
            A. Information Collected on the StudPal Website (Verified Active Scope)
          </h3>
          <ul className="list-disc pl-5 space-y-2">
            <li>
              <strong>Contact &amp; support enquiries:</strong> When you submit the form on{' '}
              <Link to="/contact" className="text-[#2D62FF] hover:underline font-medium">
                /contact
              </Link>
              , we collect your full name, email address, enquiry category, subject summary, and message, and deliver them through our configured form processor (Formspree).
            </li>
            <li>
              <strong>App launch notifications:</strong> If you use the &ldquo;Get the App&rdquo; dialog to register interest prior to store release, your selected device platform (Android or iOS) and email address are validated in your browser (launch-list server storage is not active in this website build unless connected).
            </li>
            <li>
              <strong>Cookie &amp; consent records:</strong> Your privacy choices are saved locally in your browser&apos;s <code className="text-xs text-[#0B0B0F]">localStorage</code> (<code className="text-xs text-[#0B0B0F]">studpal_cookie_consent_v1</code>) with a consent version and timestamp.
            </li>
            <li>
              <strong>Optional website analytics:</strong> Only if you grant Analytics consent, Google Analytics 4 collects aggregated usage, pageview, and interaction telemetry.
            </li>
          </ul>
        </div>

        <div className="space-y-3 pt-2">
          <h3 className="text-base font-semibold text-[#0B0B0F]">
            B. Information Collected in the StudPal Mobile Application (Feature-Dependent &amp; Optional)
          </h3>
          <p>
            Depending on which features you choose to use inside the StudPal mobile app, StudPal may collect or process:
          </p>
          <ul className="list-disc pl-5 space-y-2">
            <li>
              <strong>Account &amp; registration details:</strong> Name, email address, login credentials or authentication tokens, and account preferences.
            </li>
            <li>
              <strong>Student profile, academic goals &amp; schedules:</strong> Chosen subjects, academic goals, study timetables, calendar events, exam dates, deadlines, and Pomodoro study blocks.
            </li>
            <li>
              <strong>Learning activities &amp; study progress:</strong> Notes, flashcards, spaced repetition performance, interactive quiz attempts, session completions, and XP / Total Progress metrics.
            </li>
            <li>
              <strong>AI Coach &amp; Mylo interactions (feature-dependent):</strong> Text prompts, conversation history, uploaded photographs or handwritten study questions, and voice interaction audio or transcripts where voice features are used.
            </li>
            <li>
              <strong>Parent or guardian information (where enabled):</strong> Guardian contact details and authorisation records if guardian-linked access is activated.
            </li>
            <li>
              <strong>Device, technical &amp; payment context:</strong> Device operating system, app diagnostics, and subscription entitlement status provided via the Apple App Store or Google Play (StudPal does not directly handle full payment card numbers when billing is processed by mobile app stores).
            </li>
          </ul>
        </div>
      </LegalSection>

      {/* 3. How We Use Information */}
      <LegalSection id="how-we-use-information" number="03" title="How We Use Information">
        <p>StudPal processes personal information strictly to operate, support, and improve our educational services, including:</p>
        <ul className="list-disc pl-5 space-y-2">
          <li>Creating, authenticating, and managing user accounts.</li>
          <li>Personalising study routines, daily focus plans, timetables, and spaced repetition queues.</li>
          <li>Delivering AI Coach explanations, quiz feedback, and guided support through Mylo.</li>
          <li>Tracking your study sessions, quiz scores, and academic progress inside the app.</li>
          <li>Responding to technical support, account, billing, and feedback messages sent via our Contact page.</li>
          <li>Managing Free and Premium subscription entitlements once mobile app store plans are active.</li>
          <li>Protecting platform security, preventing spam or abuse, and complying with applicable legal obligations.</li>
          <li>Measuring website usability and performance (solely when you consent to Analytics cookies).</li>
        </ul>
      </LegalSection>

      {/* 4. AI Features and Information Processing */}
      <LegalSection id="ai-features-processing" number="04" title="AI Features and Information Processing">
        <p>
          Inside the StudPal application, features powered by <strong>Mylo</strong> and <strong>AI Coach</strong>—including text conversations, voice-assisted topic explanations, uploaded handwritten questions or study images, AI-assisted concept breakdowns, and study research assistance—rely on artificial intelligence processing.
        </p>
        <p>
          When you invoke an AI feature in the StudPal app, the relevant prompt, text, voice input, or uploaded study image must be transmitted to StudPal&apos;s backend and third-party AI model service providers strictly as necessary to generate your requested explanation or study aid. Note that this public marketing website does not execute live AI model calls or send user data to AI APIs.
        </p>

        <LegalReviewCallout title="AI Service Provider & Retention Verification Required">
          <p>
            Exact third-party AI model providers, API data-processing agreements (DPAs), zero-training commitments, and prompt/image retention windows for the StudPal mobile application are pending final backend verification and legal sign-off. StudPal does not claim that third-party AI providers never retain logs unless verified in executed provider agreements.
          </p>
          <p className="mt-2 font-medium text-[#0B0B0F]">
            Configured mobile AI provider details:{' '}
            <span className="font-normal text-[#6B7280]">
              {LEGAL_ENTITY_CONFIG.mobileAppAiProviderDetails ||
                'Pending configuration in LEGAL_ENTITY_CONFIG.mobileAppAiProviderDetails'}
            </span>
          </p>
        </LegalReviewCallout>
      </LegalSection>

      {/* 5. Student Information and Younger Users */}
      <LegalSection id="student-younger-users" number="05" title="Student Information and Younger Users">
        <p>
          StudPal is built for students and learners, which may include secondary-school or younger learners depending on the jurisdictions in which StudPal is offered. We recognise that children&apos;s and students&apos; personal information requires heightened care and appropriate safeguards.
        </p>
        <p>
          Depending on where a user resides, laws such as the <strong>Nigeria Data Protection Act 2023 (NDPA)</strong>, the <strong>UK GDPR</strong>, the <strong>EU GDPR</strong>, or other applicable youth-privacy laws may require verifiable parental or legal guardian consent below a statutory age threshold before creating an account or processing personal data.
        </p>

        <dl className="rounded-2xl bg-[#FAFBFE] border border-[#E8ECF4] px-5 py-2">
          <LegalConfigField
            label="Minimum Age Threshold"
            value={
              LEGAL_ENTITY_CONFIG.minimumUserAge !== null
                ? `${LEGAL_ENTITY_CONFIG.minimumUserAge} years`
                : null
            }
            pendingText="Pending legal confirmation by target jurisdiction"
          />
          <LegalConfigField
            label="Parental / Guardian Consent Workflow"
            value={LEGAL_ENTITY_CONFIG.parentalConsentSummary}
            pendingText="Pending legal & product verification before publication"
          />
        </dl>

        <LegalReviewCallout title="Children's Privacy — Legal Review Flag">
          Do not treat age eligibility as finalised until the minimum user age per target market and the technical parental/guardian consent flow are confirmed with qualified legal counsel. Parents or guardians who believe a child has submitted personal data without required authorisation may contact us immediately to request review or deletion.
        </LegalReviewCallout>
      </LegalSection>

      {/* 6. Parent and Guardian Information */}
      <LegalSection id="parent-guardian-information" number="06" title="Parent and Guardian Information">
        <p>
          Where parent or guardian accounts, supervision controls, or linked student-guardian progress views are offered in StudPal, guardian contact and authorisation records are used strictly to manage consent, account administration, or authorised progress visibility.
        </p>
        <p>
          Parents or guardians can only view student activity or progress metrics that are explicitly permitted and enabled by the active product permissions and account linking controls. StudPal does not grant third-party visibility into private student AI conversations or notes outside verified product sharing settings or lawful requests.
        </p>
      </LegalSection>

      {/* 7. How We Share Information */}
      <LegalSection id="how-we-share-information" number="07" title="How We Share Information">
        <p>
          <strong>StudPal does not sell your personal information.</strong> We only share information where necessary to operate the Services, comply with law, or fulfil actions you initiate, across these categories of service providers:
        </p>
        <ul className="list-disc pl-5 space-y-2">
          <li>
            <strong>Contact &amp; communications processing (Verified on website):</strong>{' '}
            <strong>Formspree</strong> processes enquiries submitted through our{' '}
            <Link to="/contact" className="text-[#2D62FF] hover:underline font-medium">
              /contact
            </Link>{' '}
            form.
          </li>
          <li>
            <strong>Website analytics (Verified on website, consent-gated):</strong>{' '}
            <strong>Google Analytics 4</strong> receives aggregated website usage telemetry only after you enable Analytics cookies.
          </li>
          <li>
            <strong>Typography delivery (Verified on website):</strong>{' '}
            <strong>Google Fonts</strong> serves the Inter font stylesheet and font files requested by your browser.
          </li>
          <li>
            <strong>Cloud hosting, authentication, database &amp; AI subprocessors (Mobile App &amp; Production Stack):</strong>{' '}
            Subprocessors for mobile authentication, database storage, cloud infrastructure, and AI inference will be listed explicitly in our central configuration once verified for production deployment.
          </li>
          <li>
            <strong>App-store payment processors (When subscriptions launch):</strong>{' '}
            Apple App Store and Google Play process mobile subscription billing under their own privacy policies and terms.
          </li>
          <li>
            <strong>Legal &amp; safety disclosures:</strong> Where reasonably required to comply with applicable law, enforceable regulatory orders, or to protect the safety and security of users and StudPal.
          </li>
        </ul>
      </LegalSection>

      {/* 8. Data Storage and Security */}
      <LegalSection id="data-storage-security" number="08" title="Data Storage and Security">
        <p>
          We use reasonable technical and organisational measures intended to protect personal information against accidental loss, unauthorised access, disclosure, or alteration—including HTTPS transport encryption on our website, strict separation between essential and optional tracking scripts, anti-spam protection on contact submissions, and principle-of-least-privilege access controls across operational tools.
        </p>
        <p>
          No online transmission or storage infrastructure can be guaranteed to be 100% secure. StudPal does not claim independent security certifications (such as SOC 2 or ISO 27001) unless and until formally audited and verified.
        </p>
      </LegalSection>

      {/* 9. Data Retention */}
      <LegalSection id="data-retention" number="09" title="Data Retention">
        <p>
          We retain personal information only for as long as reasonably necessary for the purposes described in this Policy, to maintain your requested study workspace, or to meet legal, accounting, and security obligations. Fixed retention schedules pending final product and legal sign-off are managed centrally below:
        </p>

        <dl className="rounded-2xl bg-[#FAFBFE] border border-[#E8ECF4] px-5 py-2">
          <LegalConfigField
            label="Account & Registration Data"
            value={LEGAL_ENTITY_CONFIG.retentionPeriods.accountInformation}
            pendingText="Pending final retention schedule confirmation"
          />
          <LegalConfigField
            label="Study Plans, Notes, Quizzes & Flashcards"
            value={LEGAL_ENTITY_CONFIG.retentionPeriods.studyActivityAndNotes}
            pendingText="Pending final retention schedule confirmation"
          />
          <LegalConfigField
            label="AI Coach & Mylo Conversations"
            value={LEGAL_ENTITY_CONFIG.retentionPeriods.aiInteractions}
            pendingText="Pending final retention schedule & AI provider confirmation"
          />
          <LegalConfigField
            label="Uploaded Study Photos & Materials"
            value={LEGAL_ENTITY_CONFIG.retentionPeriods.uploadedContent}
            pendingText="Pending final retention schedule confirmation"
          />
          <LegalConfigField
            label="Deleted Account Purge Window"
            value={LEGAL_ENTITY_CONFIG.retentionPeriods.deletedAccountPurge}
            pendingText="Pending backup & deletion timeline confirmation"
          />
          <LegalConfigField
            label="Support Enquiries (Formspree)"
            value={LEGAL_ENTITY_CONFIG.retentionPeriods.supportEnquiries}
            pendingText="Pending support mailbox retention policy confirmation"
          />
        </dl>
      </LegalSection>

      {/* 10. Your Privacy Rights */}
      <LegalSection id="your-privacy-rights" number="10" title="Your Privacy Rights">
        <p>
          Depending on your country or region of residence—including rights provided under laws such as the <strong>Nigeria Data Protection Act 2023 (NDPA)</strong>, the <strong>UK GDPR</strong>, or the <strong>EU GDPR</strong> where applicable—you may have the right to:
        </p>
        <ul className="list-disc pl-5 space-y-2">
          <li>Request access to and a copy of personal information we hold about you.</li>
          <li>Request correction of inaccurate or incomplete personal information.</li>
          <li>Request deletion (&ldquo;erasure&rdquo;) of your personal information in eligible circumstances.</li>
          <li>Request restriction of, or object to, certain types of processing.</li>
          <li>Request data portability in a structured, machine-readable format where applicable.</li>
          <li>Withdraw consent at any time where processing relies on consent (including Analytics cookies via our Cookie Settings control).</li>
          <li>
            Lodge a complaint with a relevant data protection supervisory authority (such as the Nigeria Data Protection Commission (NDPC), the UK Information Commissioner&apos;s Office (ICO), or your local EU supervisory authority, where applicable).
          </li>
        </ul>
        <p>
          To submit a privacy request, contact us via our{' '}
          <Link to="/contact" className="font-semibold text-[#2D62FF] hover:underline">
            Contact &amp; Support page
          </Link>{' '}
          (selecting <em>Account Assistance</em> or <em>General Enquiry</em>) or via the configured privacy email address once published. We may ask to verify your identity (or guardian authority) before fulfilling a request.
        </p>
      </LegalSection>

      {/* 11. International Data Transfers */}
      <LegalSection id="international-data-transfers" number="11" title="International Data Transfers">
        <p>
          StudPal&apos;s verified website third-party services (including Formspree, Google Analytics 4 when consented, and Google Fonts) and future mobile cloud or AI infrastructure providers may process information in countries outside your country of residence.
        </p>

        <dl className="rounded-2xl bg-[#FAFBFE] border border-[#E8ECF4] px-5 py-2">
          <LegalConfigField
            label="Primary Cloud Hosting Locations"
            value={LEGAL_ENTITY_CONFIG.cloudHostingLocations}
            pendingText="Pending infrastructure region confirmation"
          />
        </dl>

        <p>
          Where personal data is transferred across borders and applicable data protection law requires safeguards (such as Standard Contractual Clauses, adequacy decisions, or NDPA-approved transfer mechanisms), StudPal will document and implement appropriate transfer safeguards prior to general commercial launch.
        </p>
      </LegalSection>

      {/* 12. Cookies and Tracking */}
      <LegalSection id="cookies-and-tracking" number="12" title="Cookies and Tracking">
        <p>
          We use strictly necessary browser storage to remember your consent choices and load optional website analytics only when you explicitly consent. Full details of every active cookie, storage mechanism, duration, and opt-out method are set out in our{' '}
          <Link to="/cookie-policy" className="font-semibold text-[#2D62FF] hover:underline">
            Cookie Policy
          </Link>
          .
        </p>
        <div>
          <button
            type="button"
            onClick={openPreferences}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#F5F8FF] border border-[#E8ECF4] hover:border-[#2D62FF]/45 text-xs font-semibold text-[#2D62FF] cursor-pointer transition-colors"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Open Cookie Settings</span>
          </button>
        </div>
      </LegalSection>

      {/* 13. Third-Party Services */}
      <LegalSection id="third-party-services" number="13" title="Third-Party Services">
        <p>
          External services integrated into the StudPal website operate under their own privacy policies and terms. Verified website third-party services include:
        </p>
        <ul className="list-disc pl-5 space-y-2">
          <li>
            <strong>Formspree</strong> (contact form submission delivery) —{' '}
            <a
              href="https://formspree.io/legal/privacy-policy/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#2D62FF] hover:underline font-medium"
            >
              Formspree Privacy Policy
            </a>
          </li>
          <li>
            <strong>Google Analytics 4 &amp; Google Fonts</strong> (
            {VERIFIED_WEBSITE_INTEGRATIONS.googleAnalyticsMeasurementId
              ? `GA4 ID configured: ${VERIFIED_WEBSITE_INTEGRATIONS.googleAnalyticsMeasurementId}; consent-gated`
              : 'optional analytics consent-gated'}
            ) —{' '}
            <a
              href="https://policies.google.com/privacy"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#2D62FF] hover:underline font-medium"
            >
              Google Privacy &amp; Terms
            </a>
          </li>
        </ul>
      </LegalSection>

      {/* 14. Changes to This Policy */}
      <LegalSection id="changes-to-policy" number="14" title="Changes to This Policy">
        <p>
          We may update this Privacy Policy from time to time to reflect changes in our product capabilities, integrated service providers, or applicable legal requirements. When we make updates, we will revise the &ldquo;Last updated&rdquo; date at the top of this page and, where changes are material, provide prominent notice on our website or within the mobile application.
        </p>
      </LegalSection>

      {/* 15. Contact Us */}
      <LegalSection id="contact-us" number="15" title="Contact Us">
        <p>
          If you have any questions, requests, or concerns about this Privacy Policy or how StudPal handles personal information, please reach out through the channels below:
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
            label="Data Protection Officer (if appointed)"
            value={LEGAL_ENTITY_CONFIG.dataProtectionOfficer}
          />
          <LegalConfigField
            label="Online Support Form"
            value="Available at /contact"
          />
        </dl>

        <p>
          <Link to="/contact" className="font-semibold text-[#2D62FF] hover:underline">
            Go to StudPal Contact &amp; Support →
          </Link>
        </p>
      </LegalSection>
    </LegalDocumentLayout>
  );
}

export default PrivacyPolicy;
