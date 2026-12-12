export type ContactSubjectOption =
  | 'General Enquiry'
  | 'Technical Support'
  | 'Account Assistance'
  | 'Subscription and Billing'
  | 'Product Feedback'
  | 'Partnership Enquiry'
  | 'Other';

export interface ContactSupportReason {
  id: string;
  title: string;
  description: string;
  targetSubject: ContactSubjectOption;
  suggestedTopic: string;
}

export interface ContactChannelDefinition {
  id: string;
  title: string;
  description: string;
  email: string | null;
  targetSubject: ContactSubjectOption;
}

export interface ContactResourceCard {
  id: string;
  title: string;
  description: string;
  ctaLabel: string;
  to: string;
}

const envSupportEmail =
  (typeof import.meta !== 'undefined' &&
    typeof import.meta.env?.VITE_SUPPORT_EMAIL === 'string' &&
    import.meta.env.VITE_SUPPORT_EMAIL.trim()) ||
  null;

const DEFAULT_CONTACT_API_ENDPOINT = '/api/contact';

const envContactEndpoint =
  (typeof import.meta !== 'undefined' &&
    typeof import.meta.env?.VITE_CONTACT_ENDPOINT_URL === 'string' &&
    import.meta.env.VITE_CONTACT_ENDPOINT_URL.trim()) ||
  DEFAULT_CONTACT_API_ENDPOINT;

/**
 * Editable Contact Form Submission Configuration.
 * Uses the same-origin BotID-protected `/api/contact` Vercel Serverless Function by default,
 * or VITE_CONTACT_ENDPOINT_URL if explicitly overridden.
 */
export const CONTACT_SUBMISSION_CONFIG = {
  endpointUrl: envContactEndpoint,
  isSubmissionConfigured: Boolean(envContactEndpoint),
} as const;

/**
 * Editable Official StudPal Support Channels.
 * Replace `null` values (or configure VITE_SUPPORT_EMAIL) once official mailboxes are published.
 */
export const CONTACT_CHANNELS_CONFIG = {
  primarySupportEmail: envSupportEmail,
  /**
   * Only set a response timeframe once verified by StudPal support operations.
   */
  verifiedResponseExpectation: null as string | null,
  channels: [
    {
      id: 'email-support',
      title: 'Email Support',
      description: 'Direct assistance for student enquiries and product questions.',
      email: envSupportEmail,
      targetSubject: 'General Enquiry',
    },
    {
      id: 'general-enquiries',
      title: 'General Enquiries',
      description: 'Questions about StudPal features, availability, and getting started.',
      email: envSupportEmail,
      targetSubject: 'General Enquiry',
    },
    {
      id: 'technical-support',
      title: 'Technical Support',
      description: 'Help troubleshooting app performance, schedules, or sync issues.',
      email: null,
      targetSubject: 'Technical Support',
    },
    {
      id: 'business-partnerships',
      title: 'Business and Partnership Enquiries',
      description: 'Institutional, academic, and partnership outreach with StudPal.',
      email: null,
      targetSubject: 'Partnership Enquiry',
    },
  ] satisfies readonly ContactChannelDefinition[],
} as const;

export const CONTACT_HERO_CONTENT = {
  eyebrow: 'STUDPAL SUPPORT',
  headline: "We're Here to Help You Make the Most of StudPal.",
  supportingText:
    "Have a question, need assistance or want to share feedback? We'd love to hear from you. Reach out and let us help you get the most out of your learning experience.",
} as const;

export const CONTACT_FORM_CONTENT = {
  heading: 'Send Us a Message',
  supportingText:
    'Tell us how we can help. Complete the form below and send your message to our team.',
  subjectOptions: [
    'General Enquiry',
    'Technical Support',
    'Account Assistance',
    'Subscription and Billing',
    'Product Feedback',
    'Partnership Enquiry',
    'Other',
  ] satisfies readonly ContactSubjectOption[],
  messagePlaceholder: 'Tell us a little more about your enquiry...',
  submitLabel: 'Send Message',
} as const;

export const CONTACT_REASONS: readonly ContactSupportReason[] = [
  {
    id: 'technical-support',
    title: 'Technical Support',
    description: 'Experiencing an issue with StudPal? Let us help you resolve it.',
    targetSubject: 'Technical Support',
    suggestedTopic: 'Troubleshooting an issue in StudPal',
  },
  {
    id: 'account-assistance',
    title: 'Account Assistance',
    description: 'Need help with your account, login or profile?',
    targetSubject: 'Account Assistance',
    suggestedTopic: 'Account access or profile settings',
  },
  {
    id: 'billing-subscriptions',
    title: 'Billing & Subscriptions',
    description: 'Questions about plans, subscriptions or payments?',
    targetSubject: 'Subscription and Billing',
    suggestedTopic: 'Subscription plans and billing enquiry',
  },
  {
    id: 'feedback-suggestions',
    title: 'Feedback & Suggestions',
    description: 'Have an idea that could make StudPal better? We want to hear it.',
    targetSubject: 'Product Feedback',
    suggestedTopic: 'Feature suggestion or product feedback',
  },
] as const;

export const CONTACT_HELP_RESOURCES: readonly ContactResourceCard[] = [
  {
    id: 'faq-resource',
    title: 'Frequently Asked Questions',
    description: 'Help visitors find answers to common questions about StudPal.',
    ctaLabel: 'Explore FAQs',
    to: '/faq',
  },
  {
    id: 'how-it-works-resource',
    title: 'How StudPal Works',
    description: 'Explain how students can use StudPal to organise their learning.',
    ctaLabel: 'See How It Works',
    to: '/how-it-works',
  },
  {
    id: 'blog-resource',
    title: 'StudPal Blog',
    description: 'Explore educational guides, study strategies and learning resources.',
    ctaLabel: 'Explore the Blog',
    to: '/blog',
  },
] as const;

export const CONTACT_MYLO_SECTION = {
  eyebrow: 'OFFICIAL AI COMPANION',
  heading: 'Meet Mylo, Your Study Companion.',
  supportingText:
    'Discover a smarter way to organise your learning, understand difficult topics and make meaningful progress towards your academic goals.',
  ctaLabel: 'Explore StudPal',
  ctaPath: '/how-it-works',
} as const;

export const CONTACT_FINAL_CTA = {
  heading: 'Your Learning Journey Starts with StudPal.',
  supportingText:
    "Whether you're looking for answers or ready to organise your studies, StudPal is here to support your next step.",
  primaryCtaLabel: 'Get StudPal',
  secondaryCtaLabel: 'Explore Features',
  secondaryCtaPath: '/how-it-works',
} as const;
