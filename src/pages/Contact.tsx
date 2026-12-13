import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Briefcase,
  CheckCircle2,
  ChevronDown,
  Compass,
  CreditCard,
  HelpCircle,
  Loader2,
  Mail,
  MessageSquare,
  MessageSquarePlus,
  Send,
  SlidersHorizontal,
  UserCheck,
  Wrench,
  X,
} from 'lucide-react';
import {
  OFFICIAL_ASSETS,
  validateNotificationEmail,
} from '../config/site';
import {
  CONTACT_CHANNELS_CONFIG,
  CONTACT_FINAL_CTA,
  CONTACT_FORM_CONTENT,
  CONTACT_HELP_RESOURCES,
  CONTACT_HERO_CONTENT,
  CONTACT_MYLO_SECTION,
  CONTACT_REASONS,
  CONTACT_SUBMISSION_CONFIG,
  ContactSubjectOption,
} from '../config/contactData';
import { Button, ButtonLink } from '../components/ui/Button';
import { DownloadCtaGroup } from '../components/ui/DownloadCtaGroup';
import { Container } from '../components/ui/Container';
import { OptimizedPicture } from '../components/ui/OptimizedPicture';
import { usePageSeo } from '../utils/seo';
import { trackEvent } from '../utils/analytics';
import {
  trackContactClick,
  trackFeatureCtaClick,
  trackFormStart,
  trackFormSubmit,
  trackFormValidationError,
  trackGenerateLead,
} from '../analytics/events';
import { useScrollDepthTracking } from '../analytics/pageTracking';

export interface ContactProps {
  onOpenGetApp?: (source: string) => void;
}

interface FormValues {
  fullName: string;
  email: string;
  subject: ContactSubjectOption;
  helpTopic: string;
  message: string;
  companyWebsite: string; // Anti-spam honeypot field
}

type FormErrors = Partial<Record<keyof FormValues, string>>;

type SubmissionOutcome =
  | { state: 'idle' }
  | { state: 'submitted'; referenceSubject: string }
  | { state: 'unconfigured' }
  | { state: 'error'; message: string };

const REASON_ICONS = [Wrench, UserCheck, CreditCard, MessageSquarePlus] as const;
const CHANNEL_ICONS = [Mail, MessageSquare, Wrench, Briefcase] as const;
const RESOURCE_ICONS = [HelpCircle, Compass, BookOpen] as const;

export function Contact(_props: ContactProps) {
  usePageSeo('contact');
  useScrollDepthTracking({ contentType: 'marketing_page', routeKey: '/contact' });

  const fullNameInputRef = useRef<HTMLInputElement | null>(null);
  const emailInputRef = useRef<HTMLInputElement | null>(null);
  const formStartedRef = useRef<boolean>(false);
  const lastSubmissionRef = useRef<{ fingerprint: string; timestamp: number } | null>(null);

  const [values, setValues] = useState<FormValues>({
    fullName: '',
    email: '',
    subject: 'General Enquiry',
    helpTopic: '',
    message: '',
    companyWebsite: '',
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [outcome, setOutcome] = useState<SubmissionOutcome>({ state: 'idle' });
  const [successToast, setSuccessToast] = useState<{ subject: string } | null>(null);

  useEffect(() => {
    if (!successToast) return;
    const timer = window.setTimeout(() => {
      setSuccessToast(null);
    }, 6000);
    return () => window.clearTimeout(timer);
  }, [successToast]);

  const handleFieldChange = <K extends keyof FormValues>(field: K, value: FormValues[K]) => {
    if (!formStartedRef.current && field !== 'companyWebsite') {
      formStartedRef.current = true;
      trackFormStart({
        formName: 'contact_support_form',
        formLocation: 'contact_page',
      });
    }
    setValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
    if (outcome.state !== 'idle') {
      setOutcome({ state: 'idle' });
    }
  };

  const validateForm = (): FormErrors => {
    const nextErrors: FormErrors = {};

    if (!values.fullName.trim()) {
      nextErrors.fullName = 'Please enter your full name.';
    } else if (values.fullName.trim().length < 2) {
      nextErrors.fullName = 'Please enter at least 2 characters for your name.';
    }

    const emailCheck = validateNotificationEmail(values.email);
    if (!emailCheck.valid) {
      nextErrors.email = emailCheck.error || 'Please enter a valid email address.';
    }

    if (!values.subject) {
      nextErrors.subject = 'Please select a subject for your enquiry.';
    }

    if (!values.helpTopic.trim()) {
      nextErrors.helpTopic = 'Please tell us briefly what we can help you with.';
    }

    if (!values.message.trim()) {
      nextErrors.message = 'Please include a short message explaining your enquiry.';
    }

    return nextErrors;
  };

  const handleSelectReason = (
    targetSubject: ContactSubjectOption,
    suggestedTopic: string,
    sourceId: string
  ) => {
    setValues((prev) => ({
      ...prev,
      subject: targetSubject,
      helpTopic: prev.helpTopic.trim() ? prev.helpTopic : suggestedTopic,
    }));
    setErrors((prev) => {
      const next = { ...prev };
      delete next.subject;
      if (suggestedTopic) delete next.helpTopic;
      return next;
    });
    setOutcome({ state: 'idle' });

    trackContactClick({
      contactMethod: `reason_${sourceId}`,
      ctaLocation: 'contact_reasons',
    });

    const formEl = document.getElementById('contact-form-card');
    if (formEl) {
      formEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }

    window.setTimeout(() => {
      if (!values.fullName.trim()) {
        fullNameInputRef.current?.focus({ preventScroll: true });
      } else {
        emailInputRef.current?.focus({ preventScroll: true });
      }
    }, 280);
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const validationErrors = validateForm();
    const invalidFields = Object.keys(validationErrors);
    if (invalidFields.length > 0) {
      setErrors(validationErrors);
      setOutcome({ state: 'idle' });
      trackFormValidationError({
        formName: 'contact_support_form',
        invalidFields,
      });
      return;
    }

    const trimmedName = values.fullName.trim();
    const trimmedEmail = values.email.trim();
    const trimmedTopic = values.helpTopic.trim();
    const trimmedMessage = values.message.trim();
    const trimmedHoneypot = values.companyWebsite.trim();

    // Prevent accidental rapid duplicate submissions within 30 seconds
    const fingerprint = `${trimmedEmail.toLowerCase()}|${values.subject}|${trimmedMessage}`;
    if (
      lastSubmissionRef.current &&
      lastSubmissionRef.current.fingerprint === fingerprint &&
      Date.now() - lastSubmissionRef.current.timestamp < 30_000
    ) {
      setOutcome({
        state: 'error',
        message: 'This enquiry was already sent a moment ago. Please wait before submitting again.',
      });
      return;
    }

    setErrors({});
    trackFormSubmit({
      formName: 'contact_support_form',
      inquiryCategory: values.subject,
      submissionConfigured: true,
    });

    setIsSubmitting(true);
    setOutcome({ state: 'idle' });

    try {
      // Silently ignore spam honeypot payloads without storing them in Firestore
      if (trimmedHoneypot) {
        const submittedSubject = values.subject;
        setOutcome({ state: 'submitted', referenceSubject: submittedSubject });
        setIsSubmitting(false);
        return;
      }

      // 1. Persist validated enquiry to Cloud Firestore (contactEnquiries collection)
      let firestorePersisted = false;
      let firestoreError: Error | null = null;
      try {
        const { submitPublicContactEnquiry } = await import('../firebase/publicServices');
        await submitPublicContactEnquiry({
          name: trimmedName,
          email: trimmedEmail,
          subject: values.subject,
          helpTopic: trimmedTopic,
          message: trimmedMessage,
          enquiryType: values.subject,
        });
        firestorePersisted = true;
      } catch (err) {
        firestoreError = err instanceof Error ? err : new Error('Database persistence failed');
      }

      // 2. Also forward to existing /api/contact (BotID + Formspree) when configured
      let endpointDelivered = false;
      let endpointError: Error | null = null;
      if (CONTACT_SUBMISSION_CONFIG.isSubmissionConfigured) {
        try {
          const isSameOriginApiRoute = CONTACT_SUBMISSION_CONFIG.endpointUrl.startsWith('/api/');
          let response: Response;
          if (isSameOriginApiRoute) {
            response = await fetch(CONTACT_SUBMISSION_CONFIG.endpointUrl, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                Accept: 'application/json',
              },
              body: JSON.stringify({
                fullName: trimmedName,
                email: trimmedEmail,
                subject: values.subject,
                helpTopic: trimmedTopic,
                message: trimmedMessage,
              }),
            });
          } else {
            const formData = new FormData();
            formData.append('fullName', trimmedName);
            formData.append('email', trimmedEmail);
            formData.append('_replyto', trimmedEmail);
            formData.append('_subject', `[StudPal Support] ${values.subject}: ${trimmedTopic}`);
            formData.append('subject', values.subject);
            formData.append('helpTopic', trimmedTopic);
            formData.append('message', trimmedMessage);
            formData.append('source', 'studpal_contact_page');
            formData.append('submittedAt', new Date().toISOString());

            response = await fetch(CONTACT_SUBMISSION_CONFIG.endpointUrl, {
              method: 'POST',
              headers: { Accept: 'application/json' },
              body: formData,
            });
          }

          if (response.ok) {
            endpointDelivered = true;
          } else {
            let serverError = `Submission returned status ${response.status}`;
            try {
              const data = (await response.json()) as {
                error?: string;
                errors?: Array<{ message?: string }>;
              };
              if (Array.isArray(data?.errors) && data.errors.length > 0) {
                serverError = data.errors
                  .map((item) => item.message)
                  .filter(Boolean)
                  .join(', ');
              } else if (data?.error) {
                serverError = data.error;
              }
            } catch {
              // Ignore non-JSON error responses
            }
            endpointError = new Error(serverError);
          }
        } catch (err) {
          endpointError = err instanceof Error ? err : new Error('Endpoint forwarding failed');
        }
      }

      if (!firestorePersisted && !endpointDelivered) {
        throw firestoreError || endpointError || new Error('Submission could not be saved.');
      }

      lastSubmissionRef.current = { fingerprint, timestamp: Date.now() };
      const submittedSubject = values.subject;
      setValues({
        fullName: '',
        email: '',
        subject: 'General Enquiry',
        helpTopic: '',
        message: '',
        companyWebsite: '',
      });
      setOutcome({ state: 'submitted', referenceSubject: submittedSubject });
      setSuccessToast({ subject: submittedSubject });
      formStartedRef.current = false;
      trackGenerateLead({
        formName: 'contact_support_form',
        leadType: 'contact_support',
        inquiryCategory: submittedSubject,
        confirmedByServer: true,
      });
    } catch (err) {
      const errorMessage =
        err instanceof Error && err.message && !err.message.startsWith('Submission returned status')
          ? `We could not deliver your message: ${err.message}`
          : 'We could not deliver your message right now due to a network or server error. Please check your connection and try again.';
      setOutcome({
        state: 'error',
        message: errorMessage,
      });
      trackEvent('contact_form_submit_error', { inquiry_category: values.subject });
    } finally {
      setIsSubmitting(false);
    }
  };

  const buildMailtoHref = () => {
    if (!CONTACT_CHANNELS_CONFIG.primarySupportEmail) return null;
    const subjectLine = encodeURIComponent(
      `[StudPal Support] ${values.subject}: ${values.helpTopic.trim() || 'Enquiry'}`
    );
    const bodyText = encodeURIComponent(
      `Name: ${values.fullName.trim()}\nEmail: ${values.email.trim()}\nSubject: ${values.subject}\nTopic: ${values.helpTopic.trim()}\n\n${values.message.trim()}`
    );
    return `mailto:${CONTACT_CHANNELS_CONFIG.primarySupportEmail}?subject=${subjectLine}&body=${bodyText}`;
  };

  const mailtoDraftHref = buildMailtoHref();

  const inputBaseClass =
    'w-full px-4 py-3 rounded-xl text-sm text-[#0B0B0F] placeholder:text-[#8F95A5] bg-[#FAFBFE] border transition-all duration-150 focus:bg-[#FFFFFF] focus:outline-none focus:ring-2';

  return (
    <main className="bg-[#FFFFFF]">
      {/* 1. CONTACT HERO + TWO-COLUMN FORM COMPOSITION */}
      <section
        aria-labelledby="contact-hero-heading"
        className="relative overflow-hidden bg-[#FFFFFF] pt-14 pb-20 sm:pt-20 sm:pb-24 lg:pt-24 lg:pb-28"
      >
        {/* Subtle atmospheric blue wash */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 right-0 h-[560px] w-[760px] rounded-full opacity-75 blur-3xl"
          style={{
            background:
              'radial-gradient(circle, rgba(45, 98, 255, 0.08) 0%, rgba(245, 248, 255, 0.72) 52%, rgba(255, 255, 255, 0) 80%)',
          }}
        />

        <Container className="relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
            {/* LEFT COLUMN: Editorial Hero Copy & Hairline Support Directory */}
            <div className="lg:col-span-5 flex flex-col justify-between space-y-10 lg:pt-4">
              <div className="space-y-5 animate-studpal-fade-up">
                <h1
                  id="contact-hero-heading"
                  className="font-display text-4xl sm:text-5xl font-bold text-[#0B0B0F] leading-[1.06] max-w-lg"
                >
                  {CONTACT_HERO_CONTENT.headline}
                </h1>

                <p className="studpal-lead text-base sm:text-[17px] max-w-[40ch]">
                  {CONTACT_HERO_CONTENT.supportingText}
                </p>
              </div>

              {/* Quiet Hairline-Divided Verified Contact Details (Zero Card-in-Card Clutter) */}
              <div className="divide-y divide-[#E8ECF4] border-t border-b border-[#E8ECF4]">
                <div className="py-5 flex items-start justify-between gap-4">
                  <div className="space-y-1 min-w-0">
                    <p className="text-xs font-medium text-[#8F95A5]">
                      Direct support inbox
                    </p>
                    {CONTACT_CHANNELS_CONFIG.primarySupportEmail ? (
                      <a
                        href={`mailto:${CONTACT_CHANNELS_CONFIG.primarySupportEmail}`}
                        onClick={() =>
                          trackContactClick({
                            contactMethod: 'direct_email',
                            ctaLocation: 'contact_hero_inbox',
                          })
                        }
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2D62FF] hover:text-[#1E50E8] hover:underline break-all"
                      >
                        <span>{CONTACT_CHANNELS_CONFIG.primarySupportEmail}</span>
                        <ArrowUpRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      </a>
                    ) : (
                      <p className="text-sm text-[#6B7280] leading-relaxed">
                        Official support email address is awaiting configuration.
                      </p>
                    )}
                  </div>
                  <Mail className="w-4 h-4 text-[#8F95A5] shrink-0 mt-1" aria-hidden="true" />
                </div>

                {CONTACT_CHANNELS_CONFIG.verifiedResponseExpectation && (
                  <div className="py-5 space-y-1">
                    <p className="text-xs font-medium text-[#8F95A5]">
                      Response window
                    </p>
                    <p className="text-sm font-medium text-[#0B0B0F]">
                      {CONTACT_CHANNELS_CONFIG.verifiedResponseExpectation}
                    </p>
                  </div>
                )}

                <div className="py-5 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-semibold">
                  <Link
                    to="/faq"
                    className="inline-flex items-center gap-1 text-[#2D62FF] hover:text-[#1E50E8] hover:underline whitespace-nowrap shrink-0"
                  >
                    <span>Browse FAQ</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
                  <span className="text-[#E8ECF4]" aria-hidden="true">
                    /
                  </span>
                  <Link
                    to="/how-it-works"
                    className="text-[#6B7280] hover:text-[#0B0B0F] transition-colors whitespace-nowrap shrink-0"
                  >
                    See How It Works
                  </Link>
                  <span className="text-[#E8ECF4]" aria-hidden="true">
                    /
                  </span>
                  <Link
                    to="/pricing"
                    className="text-[#6B7280] hover:text-[#0B0B0F] transition-colors whitespace-nowrap shrink-0"
                  >
                    View Plans
                  </Link>
                </div>
              </div>
            </div>

            {/* RIGHT COLUMN: Single Elevated Crisp White Form Surface */}
            <div className="lg:col-span-7">
              <div
                id="contact-form-card"
                className="rounded-[28px] bg-[#FFFFFF] border border-[#E8ECF4] p-6 sm:p-9 lg:p-10 shadow-[0_24px_64px_-24px_rgba(11,11,15,0.08),0_6px_20px_-6px_rgba(45,98,255,0.05)]"
              >
                <div className="space-y-1.5 pb-6 border-b border-[#E8ECF4]">
                  <h2 className="text-2xl sm:text-[26px] font-bold tracking-tight text-[#0B0B0F]">
                    {CONTACT_FORM_CONTENT.heading}
                  </h2>
                  <p className="text-sm text-[#6B7280] leading-relaxed">
                    {CONTACT_FORM_CONTENT.supportingText}
                  </p>
                </div>

                <form
                  id="contact-form"
                  action={CONTACT_SUBMISSION_CONFIG.endpointUrl || undefined}
                  method="POST"
                  onSubmit={handleSubmit}
                  noValidate
                  className="pt-6 space-y-5"
                >
                  {/* Anti-spam honeypot field for Formspree (_gotcha) */}
                  <div className="sr-only" aria-hidden="true">
                    <label htmlFor="contact-sp-gotcha">Leave this field empty</label>
                    <input
                      id="contact-sp-gotcha"
                      type="text"
                      name="_gotcha"
                      tabIndex={-1}
                      autoComplete="off"
                      value={values.companyWebsite}
                      onChange={(e) => handleFieldChange('companyWebsite', e.target.value)}
                    />
                  </div>

                  {/* Row 1: Full Name + Email Address */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label
                        htmlFor="contact-full-name"
                        className="block text-xs font-semibold text-[#0B0B0F] mb-2"
                      >
                        Full Name <span className="text-[#2D62FF]">*</span>
                      </label>
                      <input
                        ref={fullNameInputRef}
                        id="contact-full-name"
                        name="fullName"
                        type="text"
                        required
                        autoComplete="name"
                        value={values.fullName}
                        onChange={(e) => handleFieldChange('fullName', e.target.value)}
                        aria-invalid={Boolean(errors.fullName)}
                        aria-describedby={errors.fullName ? 'contact-full-name-error' : undefined}
                        placeholder="Alex Taylor"
                        className={[
                          inputBaseClass,
                          errors.fullName
                            ? 'border-red-400 focus:border-red-500 focus:ring-red-500/15'
                            : 'border-[#E8ECF4] focus:border-[#2D62FF] focus:ring-[#2D62FF]/15',
                        ].join(' ')}
                      />
                      {errors.fullName && (
                        <p
                          id="contact-full-name-error"
                          role="alert"
                          className="mt-1.5 text-xs font-medium text-red-600"
                        >
                          {errors.fullName}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="contact-email"
                        className="block text-xs font-semibold text-[#0B0B0F] mb-2"
                      >
                        Email Address <span className="text-[#2D62FF]">*</span>
                      </label>
                      <input
                        ref={emailInputRef}
                        id="contact-email"
                        name="email"
                        type="email"
                        required
                        autoComplete="email"
                        value={values.email}
                        onChange={(e) => handleFieldChange('email', e.target.value)}
                        aria-invalid={Boolean(errors.email)}
                        aria-describedby={errors.email ? 'contact-email-error' : undefined}
                        placeholder="alex@university.edu"
                        className={[
                          inputBaseClass,
                          errors.email
                            ? 'border-red-400 focus:border-red-500 focus:ring-red-500/15'
                            : 'border-[#E8ECF4] focus:border-[#2D62FF] focus:ring-[#2D62FF]/15',
                        ].join(' ')}
                      />
                      {errors.email && (
                        <p
                          id="contact-email-error"
                          role="alert"
                          className="mt-1.5 text-xs font-medium text-red-600"
                        >
                          {errors.email}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Row 2: Subject + What can we help you with? */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label
                        htmlFor="contact-subject"
                        className="block text-xs font-semibold text-[#0B0B0F] mb-2"
                      >
                        Subject <span className="text-[#2D62FF]">*</span>
                      </label>
                      <div className="relative">
                        <select
                          id="contact-subject"
                          name="subject"
                          required
                          value={values.subject}
                          onChange={(e) =>
                            handleFieldChange('subject', e.target.value as ContactSubjectOption)
                          }
                          aria-invalid={Boolean(errors.subject)}
                          aria-describedby={errors.subject ? 'contact-subject-error' : undefined}
                          className={[
                            inputBaseClass,
                            'appearance-none pr-10 cursor-pointer',
                            errors.subject
                              ? 'border-red-400 focus:border-red-500 focus:ring-red-500/15'
                              : 'border-[#E8ECF4] focus:border-[#2D62FF] focus:ring-[#2D62FF]/15',
                          ].join(' ')}
                        >
                          {CONTACT_FORM_CONTENT.subjectOptions.map((option) => (
                            <option key={option} value={option}>
                              {option}
                            </option>
                          ))}
                        </select>
                        <ChevronDown
                          className="pointer-events-none w-4 h-4 text-[#8F95A5] absolute right-3.5 top-1/2 -translate-y-1/2"
                          aria-hidden="true"
                        />
                      </div>
                      {errors.subject && (
                        <p
                          id="contact-subject-error"
                          role="alert"
                          className="mt-1.5 text-xs font-medium text-red-600"
                        >
                          {errors.subject}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="contact-help-topic"
                        className="block text-xs font-semibold text-[#0B0B0F] mb-2"
                      >
                        What can we help you with? <span className="text-[#2D62FF]">*</span>
                      </label>
                      <input
                        id="contact-help-topic"
                        name="helpTopic"
                        type="text"
                        required
                        value={values.helpTopic}
                        onChange={(e) => handleFieldChange('helpTopic', e.target.value)}
                        aria-invalid={Boolean(errors.helpTopic)}
                        aria-describedby={
                          errors.helpTopic ? 'contact-help-topic-error' : undefined
                        }
                        placeholder="e.g. Study timetable sync or plan question"
                        className={[
                          inputBaseClass,
                          errors.helpTopic
                            ? 'border-red-400 focus:border-red-500 focus:ring-red-500/15'
                            : 'border-[#E8ECF4] focus:border-[#2D62FF] focus:ring-[#2D62FF]/15',
                        ].join(' ')}
                      />
                      {errors.helpTopic && (
                        <p
                          id="contact-help-topic-error"
                          role="alert"
                          className="mt-1.5 text-xs font-medium text-red-600"
                        >
                          {errors.helpTopic}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Row 3: Message */}
                  <div>
                    <label
                      htmlFor="contact-message"
                      className="block text-xs font-semibold text-[#0B0B0F] mb-2"
                    >
                      Message <span className="text-[#2D62FF]">*</span>
                    </label>
                    <textarea
                      id="contact-message"
                      name="message"
                      rows={5}
                      required
                      value={values.message}
                      onChange={(e) => handleFieldChange('message', e.target.value)}
                      aria-invalid={Boolean(errors.message)}
                      aria-describedby={errors.message ? 'contact-message-error' : undefined}
                      placeholder={CONTACT_FORM_CONTENT.messagePlaceholder}
                      className={[
                        inputBaseClass,
                        'resize-y min-h-[132px]',
                        errors.message
                          ? 'border-red-400 focus:border-red-500 focus:ring-red-500/15'
                          : 'border-[#E8ECF4] focus:border-[#2D62FF] focus:ring-[#2D62FF]/15',
                      ].join(' ')}
                    />
                    {errors.message && (
                      <p
                        id="contact-message-error"
                        role="alert"
                        className="mt-1.5 text-xs font-medium text-red-600"
                      >
                        {errors.message}
                      </p>
                    )}
                  </div>

                  {/* Submission Feedback Banners */}
                  {outcome.state === 'submitted' && (
                    <div
                      role="status"
                      className="rounded-2xl bg-[#F5F8FF] border border-[#2D62FF]/30 p-4 flex items-start gap-3 animate-studpal-fade-up"
                    >
                      <CheckCircle2
                        className="w-5 h-5 text-[#2D62FF] shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <div className="space-y-1 text-sm">
                        <p className="font-semibold text-[#0B0B0F]">
                          Message received ({outcome.referenceSubject})
                        </p>
                        <p className="text-xs text-[#6B7280] leading-relaxed">
                          Thank you for reaching out to StudPal. Your enquiry has been submitted to our support endpoint.
                        </p>
                      </div>
                    </div>
                  )}

                  {outcome.state === 'unconfigured' && (
                    <div
                      role="status"
                      className="rounded-2xl bg-[#F5F8FF] border border-[#E8ECF4] p-4 flex items-start gap-3 animate-studpal-fade-up"
                    >
                      <SlidersHorizontal
                        className="w-5 h-5 text-[#2D62FF] shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <div className="space-y-1.5 text-xs text-[#6B7280] leading-relaxed">
                        <p className="text-sm font-semibold text-[#0B0B0F]">
                          Form validated — submission backend not yet connected
                        </p>
                        <p>
                          Your message was validated locally, but no live backend endpoint is configured yet. To enable direct submissions without exposing credentials, configure{' '}
                          <code className="text-[#0B0B0F]">VITE_CONTACT_ENDPOINT_URL</code> (for example, a serverless{' '}
                          <code className="text-[#0B0B0F]">/api/contact</code> handler or verified form endpoint).
                        </p>
                        {mailtoDraftHref && (
                          <p className="pt-1">
                            <a
                              href={mailtoDraftHref}
                              className="inline-flex items-center gap-1 font-semibold text-[#2D62FF] hover:underline"
                            >
                              <span>Open prefilled message in your email app</span>
                              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                            </a>
                          </p>
                        )}
                      </div>
                    </div>
                  )}

                  {outcome.state === 'error' && (
                    <div
                      role="alert"
                      className="rounded-2xl bg-red-50 border border-red-200 p-4 flex items-start gap-3 animate-studpal-fade-up"
                    >
                      <AlertCircle
                        className="w-5 h-5 text-red-600 shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <div className="space-y-1 text-xs text-red-700 leading-relaxed">
                        <p className="text-sm font-semibold text-red-900">
                          Unable to send message
                        </p>
                        <p>{outcome.message}</p>
                      </div>
                    </div>
                  )}

                  {/* Submit Action */}
                  <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <Button
                      type="submit"
                      variant="primary"
                      size="lg"
                      disabled={isSubmitting}
                      aria-busy={isSubmitting}
                      aria-disabled={isSubmitting}
                      className={
                        isSubmitting
                          ? 'disabled:pointer-events-auto disabled:cursor-not-allowed disabled:opacity-100 disabled:bg-[#8F95A5] disabled:text-white disabled:shadow-none'
                          : ''
                      }
                      leftIcon={
                        isSubmitting ? (
                          <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                        ) : (
                          <Send className="w-4 h-4" aria-hidden="true" />
                        )
                      }
                    >
                      {isSubmitting ? 'Sending Message...' : CONTACT_FORM_CONTENT.submitLabel}
                    </Button>

                    {isSubmitting ? (
                      <p className="text-xs font-medium text-[#6B7280]" role="status">
                        Submitting your message...
                      </p>
                    ) : (
                      !CONTACT_SUBMISSION_CONFIG.isSubmissionConfigured && (
                        <p className="text-xs text-[#8F95A5]">
                          Submission endpoint pending configuration.
                        </p>
                      )
                    )}
                  </div>
                </form>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* 2. HOW CAN WE HELP? — CLEAN HAIRLINE EDITORIAL SELECTION */}
      <section
        aria-labelledby="how-can-we-help-heading"
        className="bg-[#FFFFFF] py-16 sm:py-20 lg:py-24 border-t border-[#E8ECF4]"
      >
        <Container className="space-y-12 sm:space-y-14">
          <div className="max-w-2xl space-y-3">
            <h2
              id="how-can-we-help-heading"
              className="text-3xl sm:text-4xl font-bold tracking-tight text-[#0B0B0F] leading-[1.12]"
            >
              How Can We Help?
            </h2>
            <p className="text-base sm:text-lg text-[#6B7280] leading-relaxed">
              Select a support topic below to prefill the contact form with the right category.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-8">
            {CONTACT_REASONS.map((reason, index) => {
              const Icon = REASON_ICONS[index % REASON_ICONS.length];
              const isSelected = values.subject === reason.targetSubject;

              return (
                <button
                  key={reason.id}
                  type="button"
                  onClick={() =>
                    handleSelectReason(
                      reason.targetSubject,
                      reason.suggestedTopic,
                      reason.id
                    )
                  }
                  className={[
                    'group text-left pt-6 border-t transition-colors duration-150 cursor-pointer flex flex-col justify-between gap-5',
                    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2D62FF] rounded-sm',
                    isSelected
                      ? 'border-[#2D62FF]'
                      : 'border-[#E8ECF4] hover:border-[#2D62FF]',
                  ].join(' ')}
                >
                  <div className="space-y-3.5">
                    <div className="flex items-center justify-between">
                      <Icon
                        className={[
                          'w-5 h-5 stroke-[1.75] transition-colors',
                          isSelected
                            ? 'text-[#2D62FF]'
                            : 'text-[#8F95A5] group-hover:text-[#2D62FF]',
                        ].join(' ')}
                        aria-hidden="true"
                      />
                      <span className="studpal-index">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                    </div>

                    <div className="space-y-1.5">
                      <h3 className="text-lg font-semibold tracking-tight text-[#0B0B0F]">
                        {reason.title}
                      </h3>
                      <p className="text-sm text-[#6B7280] leading-relaxed">
                        {reason.description}
                      </p>
                    </div>
                  </div>

                  <span
                    className={[
                      'inline-flex items-center gap-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0',
                      isSelected
                        ? 'text-[#2D62FF]'
                        : 'text-[#0B0B0F] group-hover:text-[#2D62FF]',
                    ].join(' ')}
                  >
                    <span>Select {reason.targetSubject}</span>
                    <ArrowRight
                      className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </span>
                </button>
              );
            })}
          </div>
        </Container>
      </section>

      {/* 3. OFFICIAL CONTACT CHANNELS — SINGLE UNIFIED HAIRLINE SHEET */}
      <section
        aria-labelledby="support-channels-heading"
        className="bg-[#F5F8FF]/55 py-16 sm:py-20 lg:py-24 border-t border-b border-[#E8ECF4]"
      >
        <Container className="space-y-10 sm:space-y-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="max-w-2xl space-y-3">
              <h2
                id="support-channels-heading"
                className="text-3xl sm:text-4xl font-bold tracking-tight text-[#0B0B0F] leading-[1.12]"
              >
                Official Contact Channels
              </h2>
              <p className="text-base sm:text-lg text-[#6B7280] leading-relaxed">
                Reach the right StudPal team using verified support channels below or submit an enquiry through our contact form.
              </p>
            </div>
          </div>

          <div className="rounded-3xl bg-[#FFFFFF] border border-[#E8ECF4] overflow-hidden shadow-[0_14px_40px_-20px_rgba(11,11,15,0.06)]">
            <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:grid-rows-2">
              {CONTACT_CHANNELS_CONFIG.channels.map((channel, index) => {
                const Icon = CHANNEL_ICONS[index % CHANNEL_ICONS.length];
                const borderClasses = [
                  index >= 2 ? 'md:border-t md:border-[#E8ECF4]' : '',
                  index % 2 === 1 ? 'md:border-l md:border-[#E8ECF4]' : '',
                ]
                  .filter(Boolean)
                  .join(' ');

                return (
                  <article
                    key={channel.id}
                    className={`p-7 sm:p-9 flex flex-col justify-between gap-6 ${borderClasses}`}
                  >
                    <div className="flex items-start gap-4">
                      <span
                        className="mt-0.5 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F5F8FF] border border-[#E8ECF4] text-[#2D62FF]"
                        aria-hidden="true"
                      >
                        <Icon className="w-4 h-4" />
                      </span>
                      <div className="space-y-1.5 min-w-0">
                        <h3 className="text-base sm:text-lg font-semibold tracking-tight text-[#0B0B0F]">
                          {channel.title}
                        </h3>
                        <p className="text-sm text-[#6B7280] leading-relaxed">
                          {channel.description}
                        </p>
                      </div>
                    </div>

                    <div className="pl-14">
                      {channel.email ? (
                        <a
                          href={`mailto:${channel.email}`}
                          onClick={() =>
                            trackContactClick({
                              contactMethod: `email_${channel.id}`,
                              ctaLocation: 'contact_channels',
                            })
                          }
                          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2D62FF] hover:text-[#1E50E8] hover:underline break-all"
                        >
                          <span>{channel.email}</span>
                          <ArrowUpRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        </a>
                      ) : (
                        <button
                          type="button"
                          onClick={() =>
                            handleSelectReason(
                              channel.targetSubject,
                              channel.title,
                              channel.id
                            )
                          }
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2D62FF] hover:text-[#1E50E8] hover:underline cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2D62FF] rounded-sm whitespace-nowrap shrink-0"
                        >
                          <span>Use {channel.targetSubject} form</span>
                          <ArrowRight
                            className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
                            aria-hidden="true"
                          />
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </Container>
      </section>

      {/* 4. HELP RESOURCES — ASYMMETRIC EDITORIAL INDEX */}
      <section
        aria-labelledby="help-resources-heading"
        className="bg-[#FFFFFF] py-16 sm:py-20 lg:py-24"
      >
        <Container>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            <div className="lg:col-span-5 space-y-3">
              <h2
                id="help-resources-heading"
                className="text-3xl sm:text-4xl font-bold tracking-tight text-[#0B0B0F] leading-[1.12]"
              >
                Looking for an Immediate Answer?
              </h2>
              <p className="text-base sm:text-lg text-[#6B7280] leading-relaxed max-w-md">
                You might find what you need in our learning resources.
              </p>
            </div>

            <div className="lg:col-span-7 divide-y divide-[#E8ECF4] border-t border-b border-[#E8ECF4]">
              {CONTACT_HELP_RESOURCES.map((resource, index) => {
                const Icon = RESOURCE_ICONS[index % RESOURCE_ICONS.length];
                return (
                  <Link
                    key={resource.id}
                    to={resource.to}
                    onClick={() =>
                      trackEvent('contact_resource_click', {
                        resource_id: resource.id,
                        to: resource.to,
                      })
                    }
                    className="group py-6 flex items-center justify-between gap-6 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2D62FF] rounded-sm"
                  >
                    <div className="flex items-start gap-4 min-w-0">
                      <Icon
                        className="w-5 h-5 text-[#2D62FF] shrink-0 mt-0.5 stroke-[1.75]"
                        aria-hidden="true"
                      />
                      <div className="space-y-1 min-w-0">
                        <h3 className="text-base sm:text-lg font-semibold text-[#0B0B0F] group-hover:text-[#2D62FF] transition-colors">
                          {resource.title}
                        </h3>
                        <p className="text-sm text-[#6B7280] leading-relaxed">
                          {resource.description}
                        </p>
                      </div>
                    </div>

                    <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2D62FF] whitespace-nowrap shrink-0">
                      <span className="hidden sm:inline">{resource.ctaLabel}</span>
                      <ArrowRight
                        className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-1"
                        aria-hidden="true"
                      />
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        </Container>
      </section>

      {/* 5. MEET MYLO SECTION — AIRY SHOWCASE */}
      <section
        aria-labelledby="contact-meet-mylo-heading"
        className="bg-[#F5F8FF]/55 py-16 sm:py-20 lg:py-24 border-t border-b border-[#E8ECF4]"
      >
        <Container>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
            <div className="lg:col-span-7 space-y-5">
              <h2
                id="contact-meet-mylo-heading"
                className="text-3xl sm:text-4xl font-bold tracking-tight text-[#0B0B0F] leading-[1.12] max-w-xl"
              >
                {CONTACT_MYLO_SECTION.heading}
              </h2>

              <p className="text-base sm:text-lg text-[#6B7280] leading-relaxed max-w-xl">
                {CONTACT_MYLO_SECTION.supportingText}
              </p>

              <div className="pt-2">
                <ButtonLink
                  to={CONTACT_MYLO_SECTION.ctaPath}
                  variant="primary"
                  size="lg"
                  rightIcon={<ArrowRight className="w-4 h-4" />}
                  onClick={() =>
                    trackFeatureCtaClick({
                      featureName: 'mylo_ai_coach',
                      buttonText: CONTACT_MYLO_SECTION.ctaLabel,
                      ctaLocation: 'contact_meet_mylo',
                    })
                  }
                >
                  {CONTACT_MYLO_SECTION.ctaLabel}
                </ButtonLink>
              </div>
            </div>

            <div className="lg:col-span-5 flex justify-center lg:justify-end">
              <div className="w-44 sm:w-52 animate-studpal-mylo-float">
                <OptimizedPicture
                  src={OFFICIAL_ASSETS.myloMascot.src}
                  alt={OFFICIAL_ASSETS.myloMascot.alt}
                  width={OFFICIAL_ASSETS.myloMascot.width}
                  height={OFFICIAL_ASSETS.myloMascot.height}
                  sizes="(max-width: 640px) 176px, 208px"
                  loading="lazy"
                  decoding="async"
                  className="w-full h-auto object-contain drop-shadow-[0_20px_36px_rgba(45,98,255,0.18)]"
                />
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* 6. FINAL CONVERSION SECTION — SERENE EDITORIAL CLOSING */}
      <section
        aria-labelledby="contact-final-cta-heading"
        className="bg-[#FFFFFF] py-20 sm:py-24 lg:py-28"
      >
        <Container size="narrow">
          <div className="text-center space-y-5">
            <h2
              id="contact-final-cta-heading"
              className="text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-tight text-[#0B0B0F] leading-[1.12]"
            >
              {CONTACT_FINAL_CTA.heading}
            </h2>

            <p className="text-base sm:text-lg text-[#6B7280] max-w-xl mx-auto leading-relaxed">
              {CONTACT_FINAL_CTA.supportingText}
            </p>

            <div className="pt-3">
              <DownloadCtaGroup
                size="lg"
                align="center"
                ctaLocation="contact_final"
                secondaryAction={
                  <ButtonLink
                    to={CONTACT_FINAL_CTA.secondaryCtaPath}
                    variant="outline"
                    size="lg"
                    onClick={() =>
                      trackFeatureCtaClick({
                        featureName: 'how_it_works_workflow',
                        buttonText: CONTACT_FINAL_CTA.secondaryCtaLabel,
                        ctaLocation: 'contact_final_secondary',
                      })
                    }
                  >
                    {CONTACT_FINAL_CTA.secondaryCtaLabel}
                  </ButtonLink>
                }
              />
            </div>
          </div>
        </Container>
      </section>
      {/* Floating Success Toast Notification */}
      {successToast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 sm:bottom-7 sm:right-7 z-50 w-[calc(100vw-2.5rem)] max-w-sm rounded-2xl bg-[#FFFFFF]/95 backdrop-blur-md border border-[#E8ECF4] p-4 shadow-[0_22px_54px_-14px_rgba(11,11,15,0.16),0_6px_18px_-4px_rgba(45,98,255,0.10)] flex items-start gap-3.5 animate-studpal-toast-spring"
        >
          <span
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#EBF0FF] ring-4 ring-[#F5F8FF] text-[#2D62FF] shadow-xs animate-studpal-badge-pop"
            aria-hidden="true"
          >
            <CheckCircle2 className="w-5 h-5 stroke-[2.25]" />
          </span>

          <div className="min-w-0 flex-1 space-y-0.5 pt-0.5">
            <p className="text-sm font-semibold text-[#0B0B0F] leading-snug">
              Message sent successfully
            </p>
            <p className="text-xs text-[#6B7280] leading-relaxed">
              Your {successToast.subject.toLowerCase()} enquiry has been received by StudPal Support.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setSuccessToast(null)}
            aria-label="Dismiss notification"
            className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[#8F95A5] hover:text-[#0B0B0F] hover:bg-[#F5F8FF] studpal-btn-hover cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2D62FF]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
    </main>
  );
}

export default Contact;
