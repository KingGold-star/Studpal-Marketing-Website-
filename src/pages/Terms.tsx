import React from 'react';
import { Link } from 'react-router-dom';
import {
  LEGAL_ENTITY_CONFIG,
  TERMS_CONDITIONS_TOC,
} from '../config/legalData';
import { PRICING_BILLING_CONFIG } from '../config/pricingData';
import {
  LegalConfigField,
  LegalDocumentLayout,
  LegalReviewCallout,
  LegalSection,
} from '../components/legal/LegalDocumentLayout';
import { usePageSeo } from '../utils/seo';

export function Terms() {
  usePageSeo('terms');

  return (
    <LegalDocumentLayout
      pageId="terms"
      eyebrow="STUDPAL TERMS"
      title="Terms & Conditions"
      supportingText="These terms explain the rules, responsibilities and conditions that apply when using StudPal."
      introNote="These draft Terms & Conditions govern access to and use of the StudPal website and the StudPal mobile study planning and AI learning companion application. Please read them carefully prior to using StudPal."
      tableOfContents={TERMS_CONDITIONS_TOC}
    >
      {/* 1. Introduction and Agreement */}
      <LegalSection id="introduction-agreement" number="01" title="Introduction and Agreement">
        <p>
          By accessing the StudPal website or creating an account and using the StudPal mobile application (&ldquo;Services&rdquo;), you agree to be bound by these Terms &amp; Conditions (&ldquo;Terms&rdquo;) and acknowledge our{' '}
          <Link to="/privacy-policy" className="font-semibold text-[#2D62FF] hover:underline">
            Privacy Policy
          </Link>{' '}
          and{' '}
          <Link to="/cookie-policy" className="font-semibold text-[#2D62FF] hover:underline">
            Cookie Policy
          </Link>
          . If you do not agree to these Terms, you must not use the Services.
        </p>

        <dl className="rounded-2xl bg-[#FAFBFE] border border-[#E8ECF4] px-5 py-2">
          <LegalConfigField
            label="Contracting Legal Entity"
            value={LEGAL_ENTITY_CONFIG.legalEntityName}
          />
          <LegalConfigField
            label="Registered Business Address"
            value={LEGAL_ENTITY_CONFIG.registeredAddress}
          />
          <LegalConfigField
            label="Operating Jurisdiction"
            value={LEGAL_ENTITY_CONFIG.operatingJurisdiction}
          />
        </dl>
      </LegalSection>

      {/* 2. About StudPal */}
      <LegalSection id="about-studpal" number="02" title="About StudPal">
        <p>
          StudPal provides digital educational and study-support tools designed to help students organise coursework and practise effectively. Confirmed capabilities of the StudPal platform include:
        </p>
        <ul className="list-disc pl-5 space-y-2">
          <li>Personalised daily study planning and subject organisation.</li>
          <li>Calendar and timetable management for exams, deadlines, and Pomodoro study blocks.</li>
          <li>
            <strong>Mylo</strong> and <strong>AI Coach</strong> assistance for breaking down difficult concepts by text or voice.
          </li>
          <li>Interactive multiple-choice practice quizzes with immediate answer explanations.</li>
          <li>Structured notes, flashcards, and spaced repetition reinforcement loops.</li>
          <li>Study progress tracking, Total Progress completion indicators, and learning analytics / XP standing.</li>
        </ul>
      </LegalSection>

      {/* 3. Eligibility and User Accounts */}
      <LegalSection id="eligibility-accounts" number="03" title="Eligibility and User Accounts">
        <p>
          To register a StudPal account, you must provide accurate registration details, maintain up-to-date account information, and keep your login credentials confidential. You are responsible for all activity occurring under your account unless you promptly notify us of suspected unauthorised access.
        </p>

        <dl className="rounded-2xl bg-[#FAFBFE] border border-[#E8ECF4] px-5 py-2">
          <LegalConfigField
            label="Minimum User Age"
            value={
              LEGAL_ENTITY_CONFIG.minimumUserAge !== null
                ? `${LEGAL_ENTITY_CONFIG.minimumUserAge} years`
                : null
            }
            pendingText="Pending legal confirmation prior to launch"
          />
          <LegalConfigField
            label="Parent / Guardian Consent Requirement"
            value={LEGAL_ENTITY_CONFIG.parentalConsentSummary}
            pendingText="Pending legal confirmation for younger users"
          />
        </dl>

        <LegalReviewCallout title="Eligibility & Age Requirements — Pending Legal Review">
          Minimum age eligibility and verifiable parental or guardian consent rules vary across jurisdictions and must be confirmed by qualified legal counsel before these draft Terms become binding.
        </LegalReviewCallout>
      </LegalSection>

      {/* 4. Acceptable Use */}
      <LegalSection id="acceptable-use" number="04" title="Acceptable Use">
        <p>
          You agree to use StudPal strictly for lawful, personal educational and study-support purposes. You must not:
        </p>
        <ul className="list-disc pl-5 space-y-2">
          <li>Use the Services in violation of any applicable local, national, or international law or academic integrity regulation.</li>
          <li>Attempt to probe, scan, test, or bypass security controls, authentication, rate limits, or anti-spam protections.</li>
          <li>Interfere with, overload, scrape, or disrupt the availability or integrity of the website, mobile app, or underlying APIs.</li>
          <li>Engage in fraudulent activity, impersonation, or unauthorised access to another user&apos;s account or study materials.</li>
          <li>Upload, transmit, or prompt content that infringes copyright, privacy, or other third-party rights, or contains unlawful, abusive, or harmful material.</li>
          <li>Attempt to reverse-engineer, redistribute, or commercially resell StudPal&apos;s software or content without written permission.</li>
        </ul>
      </LegalSection>

      {/* 5. AI Features and Educational Limitations */}
      <LegalSection id="ai-limitations" number="05" title="AI Features and Educational Limitations">
        <p>
          Mylo and AI Coach generate automated educational responses designed to assist understanding and revision. Because artificial intelligence outputs are probabilistic:
        </p>
        <ul className="list-disc pl-5 space-y-2">
          <li>
            <strong>Accuracy is not guaranteed:</strong> AI-generated explanations, summaries, quiz feedback, or research outputs may contain errors, omissions, or outdated information. Always verify critical academic facts, formulas, and exam requirements against official course textbooks and syllabi.
          </li>
          <li>
            <strong>Not a substitute for qualified educators:</strong> Mylo and StudPal are study companions—they do not replace teachers, lecturers, examiners, academic advisors, or licensed professionals.
          </li>
          <li>
            <strong>User responsibility:</strong> You are solely responsible for how you interpret, verify, cite, or apply any AI-assisted material in coursework, assessments, or exams.
          </li>
          <li>
            <strong>Availability &amp; evolution:</strong> AI capabilities may be updated, throttled, modified, or temporarily unavailable without prior notice.
          </li>
        </ul>
      </LegalSection>

      {/* 6. User-Generated Content */}
      <LegalSection id="user-generated-content" number="06" title="User-Generated Content">
        <p>
          You retain full ownership of your original notes, uploaded photographs, study materials, flashcard inputs, and AI prompts (&ldquo;User Content&rdquo;). StudPal does not claim ownership over your academic materials.
        </p>
        <p>
          To provide and operate the Services, you grant StudPal a limited, non-exclusive, worldwide, royalty-free licence solely to host, store, process, transmit (including to necessary AI or cloud service providers where you invoke AI features), and display your User Content as required to run your study workspace and deliver requested features.
        </p>
      </LegalSection>

      {/* 7. Subscriptions and Payments */}
      <LegalSection id="subscriptions-payments" number="07" title="Subscriptions and Payments">
        <p>
          StudPal is structured around a <strong>Free</strong> plan covering core study planning and organisation, and an optional <strong>StudPal Premium</strong> plan offering Mylo AI Coach assistance, interactive quizzes, spaced repetition flashcards, and expanded mastery analytics. Full plan scopes are outlined on our{' '}
          <Link to="/pricing" className="font-semibold text-[#2D62FF] hover:underline">
            Pricing page
          </Link>
          .
        </p>

        <dl className="rounded-2xl bg-[#FAFBFE] border border-[#E8ECF4] px-5 py-2">
          <LegalConfigField
            label="Commercial Store Pricing"
            value={
              PRICING_BILLING_CONFIG.isCommercialPricingConfigured
                ? `${PRICING_BILLING_CONFIG.currencyCode} ${PRICING_BILLING_CONFIG.premiumMonthlyPrice}/mo · ${PRICING_BILLING_CONFIG.premiumYearlyPrice}/yr`
                : null
            }
            pendingText="Pending official Apple App Store / Google Play pricing publication"
          />
          <LegalConfigField
            label="Billing & Payment Processing"
            value="Managed via Apple App Store or Google Play upon mobile release"
          />
          <LegalConfigField
            label="Automatic Renewal Terms"
            value={LEGAL_ENTITY_CONFIG.mobilePaymentBillingTerms.automaticRenewalTerms}
            pendingText="Pending final store subscription & legal terms"
          />
          <LegalConfigField
            label="Cancellation Procedure"
            value={LEGAL_ENTITY_CONFIG.mobilePaymentBillingTerms.cancellationWindow}
            pendingText="Pending final app-store cancellation terms"
          />
          <LegalConfigField
            label="Refund Policy"
            value={LEGAL_ENTITY_CONFIG.mobilePaymentBillingTerms.refundPolicy}
            pendingText="Pending commercial & store refund policy confirmation"
          />
          <LegalConfigField
            label="Plan Expiration / Downgrade Behaviour"
            value={LEGAL_ENTITY_CONFIG.mobilePaymentBillingTerms.gracePeriodOnExpiry}
            pendingText="Pending final subscription expiry terms"
          />
        </dl>

        <LegalReviewCallout title="Commercial Terms — Pending Store Configuration">
          Final subscription prices, currency, trial periods (if any), auto-renewal disclosures, and refund rules must match published Google Play and Apple App Store configurations and applicable consumer law before launch.
        </LegalReviewCallout>
      </LegalSection>

      {/* 8. Intellectual Property */}
      <LegalSection id="intellectual-property" number="08" title="Intellectual Property">
        <p>
          All rights, title, and interest in and to the StudPal website, mobile software, interface design, underlying code, trademarks, brand marks, visual assets, and the <strong>Mylo</strong> mascot remain the exclusive property of StudPal or its licensors, excluding your User Content.
        </p>
        <p>
          Subject to compliance with these Terms, StudPal grants you a limited, personal, non-transferable, non-sublicensable, revocable licence to access and use the Services for non-commercial personal study.
        </p>
      </LegalSection>

      {/* 9. Third-Party Services */}
      <LegalSection id="third-party-services" number="09" title="Third-Party Services">
        <p>
          Certain aspects of the StudPal website and mobile experience rely on external services—including Formspree for contact enquiry delivery, Google Analytics 4 (when consented) for website measurement, Google Fonts for typography, and Apple App Store / Google Play for mobile distribution and billing. Use of third-party platforms may also be subject to their respective terms and privacy policies.
        </p>
      </LegalSection>

      {/* 10. Service Availability */}
      <LegalSection id="service-availability" number="10" title="Service Availability">
        <p>
          We work to keep StudPal reliable and responsive, but we do not promise uninterrupted, error-free, or always-available operation. The Services may occasionally be suspended, modified, or updated for maintenance, security improvements, or third-party infrastructure dependencies.
        </p>
      </LegalSection>

      {/* 11. Account Suspension and Termination */}
      <LegalSection id="suspension-termination" number="11" title="Account Suspension and Termination">
        <p>
          You may stop using StudPal at any time and request closure or deletion of your account through available in-app account controls or by contacting StudPal Support. We may suspend or terminate access to the Services if you materially breach these Terms, compromise platform security, or where required by law.
        </p>
      </LegalSection>

      {/* 12. Disclaimers */}
      <LegalSection id="disclaimers" number="12" title="Disclaimers">
        <p>
          To the fullest extent permitted by applicable law, the Services are provided on an &ldquo;as is&rdquo; and &ldquo;as available&rdquo; basis.
        </p>
        <p>
          StudPal is an educational organisation and study-support tool. <strong>We do not guarantee</strong> specific examination results, course grades, academic progression, university admissions, scholarships, or employment outcomes.
        </p>
      </LegalSection>

      {/* 13. Limitation of Liability */}
      <LegalSection id="limitation-of-liability" number="13" title="Limitation of Liability">
        <p>
          Nothing in these Terms limits or excludes any liability that cannot legally be limited or excluded under mandatory consumer protection, statutory, or data protection law in your jurisdiction (such as liability for fraud or death/personal injury caused by negligence where statutory protections apply).
        </p>
        <p>
          Subject to the preceding paragraph and final legal review for your jurisdiction, StudPal shall not be liable for indirect, incidental, consequential, or special losses, or for academic outcomes arising from reliance on automated study tools without independent verification.
        </p>
      </LegalSection>

      {/* 14. Indemnification */}
      <LegalSection id="indemnification" number="14" title="Indemnification">
        <p>
          Where permitted by applicable consumer law, you agree to indemnify and hold harmless StudPal against third-party claims arising out of your unlawful use of the Services, infringement of third-party intellectual property rights through uploaded User Content, or deliberate violation of these Terms. This provision does not restrict statutory consumer rights where indemnification clauses are limited by law.
        </p>
      </LegalSection>

      {/* 15. Governing Law and Dispute Resolution */}
      <LegalSection id="governing-law" number="15" title="Governing Law and Dispute Resolution">
        <dl className="rounded-2xl bg-[#FAFBFE] border border-[#E8ECF4] px-5 py-2">
          <LegalConfigField
            label="Governing Law"
            value={LEGAL_ENTITY_CONFIG.governingLaw}
            pendingText="Pending confirmation of company legal entity & jurisdiction"
          />
          <LegalConfigField
            label="Dispute Resolution & Competent Courts"
            value={LEGAL_ENTITY_CONFIG.disputeResolutionForum}
            pendingText="Pending legal review prior to commercial publication"
          />
        </dl>

        <LegalReviewCallout title="Governing Law & Jurisdiction — Legal Review Flag">
          Jurisdiction, governing law, and consumer mandatory-venue exceptions must be populated once StudPal&apos;s legal entity registration and primary operating markets are formally confirmed.
        </LegalReviewCallout>
      </LegalSection>

      {/* 16. Changes to These Terms */}
      <LegalSection id="changes-to-terms" number="16" title="Changes to These Terms">
        <p>
          We may update these Terms from time to time as StudPal evolves. The updated version will carry an updated &ldquo;Last updated&rdquo; date. Where changes materially affect user rights or subscription conditions, we will provide reasonable advance notice where required by applicable law. Continued use of the Services after updated Terms take effect indicates acceptance of the revised Terms.
        </p>
      </LegalSection>

      {/* 17. Contact Information */}
      <LegalSection id="contact-information" number="17" title="Contact Information">
        <p>
          For legal notices, questions about these Terms, or general support enquiries, please reach out to StudPal:
        </p>

        <dl className="rounded-2xl bg-[#FAFBFE] border border-[#E8ECF4] px-5 py-2">
          <LegalConfigField
            label="Legal Contact Email"
            value={LEGAL_ENTITY_CONFIG.legalEmail}
          />
          <LegalConfigField
            label="Support Contact Email"
            value={LEGAL_ENTITY_CONFIG.supportEmail}
          />
          <LegalConfigField
            label="Online Contact Form"
            value="Available at /contact"
          />
        </dl>

        <p>
          <Link to="/contact" className="font-semibold text-[#2D62FF] hover:underline">
            Contact StudPal Support →
          </Link>
        </p>
      </LegalSection>
    </LegalDocumentLayout>
  );
}

export default Terms;
