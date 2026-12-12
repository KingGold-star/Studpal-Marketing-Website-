export type LegalPageId = 'privacy-policy' | 'terms' | 'cookie-policy';

export interface LegalEntityConfig {
  brandName: string;
  productName: string;
  mascotName: string;
  /**
   * Editable unresolved legal entity fields — populate prior to final publication.
   */
  legalEntityName: string | null;
  registeredAddress: string | null;
  operatingJurisdiction: string | null;
  governingLaw: string | null;
  disputeResolutionForum: string | null;
  dataProtectionOfficer: string | null;
  /**
   * Editable contact channels — configure via VITE_* env vars or update directly.
   */
  privacyEmail: string | null;
  supportEmail: string | null;
  legalEmail: string | null;
  /**
   * Document lifecycle dates & status.
   */
  documentStatus: 'Draft — Pending Legal Review';
  effectiveDateLabel: string;
  lastUpdatedLabel: string;
  lastUpdatedIso: string;
  /**
   * Unresolved age & parental consent arrangements — require legal confirmation.
   */
  minimumUserAge: number | null;
  parentalConsentSummary: string | null;
  /**
   * Unresolved retention periods — require product/legal confirmation.
   */
  retentionPeriods: {
    accountInformation: string | null;
    studyActivityAndNotes: string | null;
    aiInteractions: string | null;
    uploadedContent: string | null;
    deletedAccountPurge: string | null;
    supportEnquiries: string | null;
  };
  /**
   * Unresolved infrastructure, hosting & mobile app AI provider details.
   */
  cloudHostingLocations: string | null;
  mobileAppAiProviderDetails: string | null;
  mobilePaymentBillingTerms: {
    automaticRenewalTerms: string | null;
    cancellationWindow: string | null;
    refundPolicy: string | null;
    gracePeriodOnExpiry: string | null;
  };
}

export interface LegalNavEntry {
  id: LegalPageId | 'contact';
  label: string;
  path: string;
  shortDescription: string;
}

export interface LegalSectionItem {
  id: string;
  number: string;
  title: string;
}

export interface CookieInventoryEntry {
  id: string;
  name: string;
  provider: string;
  category: 'Strictly Necessary' | 'Functional' | 'Analytics' | 'Marketing';
  storageMechanism: string;
  purpose: string;
  duration: string;
  verifiedInCodebase: boolean;
}

const readEnv = (key: string): string | null => {
  if (typeof import.meta === 'undefined') return null;
  const val = (import.meta.env as Record<string, unknown> | undefined)?.[key];
  return typeof val === 'string' && val.trim() ? val.trim() : null;
};

const envSupportEmail = readEnv('VITE_SUPPORT_EMAIL');
const envPrivacyEmail = readEnv('VITE_PRIVACY_EMAIL') ?? envSupportEmail;
const envLegalEmail = readEnv('VITE_LEGAL_EMAIL') ?? envSupportEmail;
const envGaMeasurementId = readEnv('VITE_GA_MEASUREMENT_ID');

/**
 * CENTRAL SOURCE OF TRUTH FOR STUDPAL LEGAL & TRUST DOCUMENTS.
 * Unresolved legal, corporate, age-gate, retention, and commercial terms are kept explicitly `null`
 * so invented claims are never published as legal facts. Populate these values after legal review.
 */
export const LEGAL_ENTITY_CONFIG: LegalEntityConfig = {
  brandName: 'StudPal',
  productName: 'StudPal',
  mascotName: 'Mylo',
  legalEntityName: null,
  registeredAddress: null,
  operatingJurisdiction: null,
  governingLaw: null,
  disputeResolutionForum: null,
  dataProtectionOfficer: null,
  privacyEmail: envPrivacyEmail,
  supportEmail: envSupportEmail,
  legalEmail: envLegalEmail,
  documentStatus: 'Draft — Pending Legal Review',
  effectiveDateLabel: 'Pending Legal Publication',
  lastUpdatedLabel: '11 December 2026',
  lastUpdatedIso: '2026-12-11',
  minimumUserAge: null,
  parentalConsentSummary: null,
  retentionPeriods: {
    accountInformation: null,
    studyActivityAndNotes: null,
    aiInteractions: null,
    uploadedContent: null,
    deletedAccountPurge: null,
    supportEnquiries: null,
  },
  cloudHostingLocations: null,
  mobileAppAiProviderDetails: null,
  mobilePaymentBillingTerms: {
    automaticRenewalTerms: null,
    cancellationWindow: null,
    refundPolicy: null,
    gracePeriodOnExpiry: null,
  },
};

export const VERIFIED_WEBSITE_INTEGRATIONS = {
  googleTagManagerContainerId: 'GTM-P4CD2KHR',
  googleAnalyticsMeasurementId: envGaMeasurementId ?? 'G-DNBGFP9EP6',
  contactFormEndpoint: 'https://formspree.io/f/xyejebza',
  fontProvider: 'Google Fonts (fonts.googleapis.com / fonts.gstatic.com)',
  hostingConfigFile: 'vercel.json (Static SPA build configuration)',
  marketingPixelsDeployed: false,
} as const;

export const LEGAL_NAVIGATION_LINKS: readonly LegalNavEntry[] = [
  {
    id: 'privacy-policy',
    label: 'Privacy Policy',
    path: '/privacy-policy',
    shortDescription: 'How StudPal handles student, guardian, study, and AI data.',
  },
  {
    id: 'terms',
    label: 'Terms & Conditions',
    path: '/terms',
    shortDescription: 'Rules, AI limitations, subscriptions, and acceptable use.',
  },
  {
    id: 'cookie-policy',
    label: 'Cookie Policy',
    path: '/cookie-policy',
    shortDescription: 'Website cookies, storage technologies, and consent controls.',
  },
  {
    id: 'contact',
    label: 'Contact & Support',
    path: '/contact',
    shortDescription: 'Reach the StudPal team for support or legal enquiries.',
  },
] as const;

export const PRIVACY_POLICY_TOC: readonly LegalSectionItem[] = [
  { id: 'introduction', number: '01', title: 'Introduction' },
  { id: 'information-we-collect', number: '02', title: 'Information We Collect' },
  { id: 'how-we-use-information', number: '03', title: 'How We Use Information' },
  { id: 'ai-features-processing', number: '04', title: 'AI Features and Information Processing' },
  { id: 'student-younger-users', number: '05', title: 'Student Information and Younger Users' },
  { id: 'parent-guardian-information', number: '06', title: 'Parent and Guardian Information' },
  { id: 'how-we-share-information', number: '07', title: 'How We Share Information' },
  { id: 'data-storage-security', number: '08', title: 'Data Storage and Security' },
  { id: 'data-retention', number: '09', title: 'Data Retention' },
  { id: 'your-privacy-rights', number: '10', title: 'Your Privacy Rights' },
  { id: 'international-data-transfers', number: '11', title: 'International Data Transfers' },
  { id: 'cookies-and-tracking', number: '12', title: 'Cookies and Tracking' },
  { id: 'third-party-services', number: '13', title: 'Third-Party Services' },
  { id: 'changes-to-policy', number: '14', title: 'Changes to This Policy' },
  { id: 'contact-us', number: '15', title: 'Contact Us' },
] as const;

export const TERMS_CONDITIONS_TOC: readonly LegalSectionItem[] = [
  { id: 'introduction-agreement', number: '01', title: 'Introduction and Agreement' },
  { id: 'about-studpal', number: '02', title: 'About StudPal' },
  { id: 'eligibility-accounts', number: '03', title: 'Eligibility and User Accounts' },
  { id: 'acceptable-use', number: '04', title: 'Acceptable Use' },
  { id: 'ai-limitations', number: '05', title: 'AI Features and Educational Limitations' },
  { id: 'user-generated-content', number: '06', title: 'User-Generated Content' },
  { id: 'subscriptions-payments', number: '07', title: 'Subscriptions and Payments' },
  { id: 'intellectual-property', number: '08', title: 'Intellectual Property' },
  { id: 'third-party-services', number: '09', title: 'Third-Party Services' },
  { id: 'service-availability', number: '10', title: 'Service Availability' },
  { id: 'suspension-termination', number: '11', title: 'Account Suspension and Termination' },
  { id: 'disclaimers', number: '12', title: 'Disclaimers' },
  { id: 'limitation-of-liability', number: '13', title: 'Limitation of Liability' },
  { id: 'indemnification', number: '14', title: 'Indemnification' },
  { id: 'governing-law', number: '15', title: 'Governing Law and Dispute Resolution' },
  { id: 'changes-to-terms', number: '16', title: 'Changes to These Terms' },
  { id: 'contact-information', number: '17', title: 'Contact Information' },
] as const;

export const COOKIE_POLICY_TOC: readonly LegalSectionItem[] = [
  { id: 'what-are-cookies', number: '01', title: 'What Are Cookies?' },
  { id: 'why-we-use-cookies', number: '02', title: 'Why We Use Cookies' },
  { id: 'types-of-cookies', number: '03', title: 'Types of Cookies' },
  { id: 'cookies-used-by-studpal', number: '04', title: 'Cookies Used by StudPal' },
  { id: 'first-and-third-party', number: '05', title: 'First-Party and Third-Party Cookies' },
  { id: 'cookie-duration', number: '06', title: 'Cookie Duration' },
  { id: 'managing-cookie-preferences', number: '07', title: 'Managing Cookie Preferences' },
  { id: 'browser-cookie-controls', number: '08', title: 'Browser Cookie Controls' },
  { id: 'changes-to-cookie-policy', number: '09', title: 'Changes to This Policy' },
  { id: 'contact-us', number: '10', title: 'Contact Us' },
] as const;

/**
 * Verified Cookie & Storage Inventory based on actual inspection of the StudPal marketing website.
 * No fabricated advertising or tracking cookies are listed.
 */
export const VERIFIED_COOKIE_INVENTORY: readonly CookieInventoryEntry[] = [
  {
    id: 'consent-storage',
    name: 'studpal_cookie_consent_v1',
    provider: 'StudPal (First-party)',
    category: 'Strictly Necessary',
    storageMechanism: 'Browser localStorage',
    purpose:
      'Stores your cookie consent choices, consent version, and consent timestamp so optional tracking respects your selection.',
    duration: 'Persistent until cleared or preferences are withdrawn',
    verifiedInCodebase: true,
  },
  {
    id: 'ga-client-id',
    name: '_ga / _ga_<container-id>',
    provider: 'Google Tag Manager (GTM-P4CD2KHR) & Google Analytics 4 (G-DNBGFP9EP6)',
    category: 'Analytics',
    storageMechanism: 'HTTP Cookies (Consent Mode v2 — active unless Analytics is opted out)',
    purpose:
      'Measures aggregate website visits, route transitions, scroll milestones, and non-PII CTA or form conversion events using Google Tag Manager (GTM-P4CD2KHR) and Google Analytics 4 (G-DNBGFP9EP6). Advertising signals (ad_storage, ad_user_data, ad_personalization) remain denied.',
    duration: 'Controlled by Google Analytics defaults; pending final retention confirmation',
    verifiedInCodebase: true,
  },
  {
    id: 'utm-session-attribution',
    name: 'studpal_utm_attribution_v1',
    provider: 'StudPal (First-party)',
    category: 'Analytics',
    storageMechanism: 'Browser sessionStorage (cleared when tab closes)',
    purpose:
      'Preserves standard campaign UTM parameters (utm_source, utm_medium, utm_campaign, utm_content, utm_term) captured on landing so acquisition attribution is not overwritten by internal navigation. Never stores personal information.',
    duration: 'Session only (automatically cleared when the browser tab closes)',
    verifiedInCodebase: true,
  },
];

export interface UnresolvedLegalField {
  key: string;
  label: string;
  whereUsed: string;
}

export function getUnresolvedLegalFields(): UnresolvedLegalField[] {
  const missing: UnresolvedLegalField[] = [];
  if (!LEGAL_ENTITY_CONFIG.legalEntityName) {
    missing.push({
      key: 'legalEntityName',
      label: 'Registered Legal Entity Name',
      whereUsed: 'Privacy Policy, Terms & Conditions, Cookie Policy',
    });
  }
  if (!LEGAL_ENTITY_CONFIG.registeredAddress) {
    missing.push({
      key: 'registeredAddress',
      label: 'Registered Business / Legal Address',
      whereUsed: 'Privacy Policy, Terms & Conditions, Cookie Policy',
    });
  }
  if (!LEGAL_ENTITY_CONFIG.operatingJurisdiction) {
    missing.push({
      key: 'operatingJurisdiction',
      label: 'Primary Operating Jurisdiction & Applicable Privacy Regimes (e.g. NDPA 2023, UK GDPR, EU GDPR)',
      whereUsed: 'Privacy Policy, Terms & Conditions',
    });
  }
  if (!LEGAL_ENTITY_CONFIG.governingLaw) {
    missing.push({
      key: 'governingLaw',
      label: 'Governing Law & Dispute Resolution Courts/Mechanism',
      whereUsed: 'Terms & Conditions',
    });
  }
  if (!LEGAL_ENTITY_CONFIG.privacyEmail) {
    missing.push({
      key: 'privacyEmail',
      label: 'Official Privacy Contact Email (VITE_PRIVACY_EMAIL)',
      whereUsed: 'Privacy Policy, Cookie Policy',
    });
  }
  if (!LEGAL_ENTITY_CONFIG.legalEmail) {
    missing.push({
      key: 'legalEmail',
      label: 'Official Legal Contact Email (VITE_LEGAL_EMAIL)',
      whereUsed: 'Terms & Conditions',
    });
  }
  if (LEGAL_ENTITY_CONFIG.minimumUserAge === null) {
    missing.push({
      key: 'minimumUserAge',
      label: 'Verified Minimum User Age & Jurisdiction-Specific Thresholds',
      whereUsed: 'Privacy Policy, Terms & Conditions',
    });
  }
  if (!LEGAL_ENTITY_CONFIG.parentalConsentSummary) {
    missing.push({
      key: 'parentalConsentSummary',
      label: 'Parental / Guardian Verification & Consent Workflow',
      whereUsed: 'Privacy Policy, Terms & Conditions',
    });
  }
  if (!LEGAL_ENTITY_CONFIG.retentionPeriods.accountInformation) {
    missing.push({
      key: 'retentionPeriods',
      label: 'Exact Retention Schedules (Account, Study Data, AI Logs, Uploads, Deleted Accounts)',
      whereUsed: 'Privacy Policy',
    });
  }
  if (!LEGAL_ENTITY_CONFIG.cloudHostingLocations) {
    missing.push({
      key: 'cloudHostingLocations',
      label: 'Verified Cloud Hosting Regions & International Transfer Safeguards',
      whereUsed: 'Privacy Policy',
    });
  }
  if (!LEGAL_ENTITY_CONFIG.mobileAppAiProviderDetails) {
    missing.push({
      key: 'mobileAppAiProviderDetails',
      label: 'Mobile App AI Model Provider Names, API Retention & Subprocessor Agreements',
      whereUsed: 'Privacy Policy, Terms & Conditions',
    });
  }
  if (!LEGAL_ENTITY_CONFIG.mobilePaymentBillingTerms.refundPolicy) {
    missing.push({
      key: 'mobilePaymentBillingTerms',
      label: 'App Store / Google Play Pricing, Auto-Renewal, Cancellation & Refund Policies',
      whereUsed: 'Terms & Conditions',
    });
  }
  return missing;
}
