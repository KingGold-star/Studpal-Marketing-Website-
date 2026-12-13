import React, { useState, useEffect } from 'react';
import { X, CheckCircle2, Smartphone, Clock } from 'lucide-react';
import { BRAND_IDENTITY, OFFICIAL_ASSETS, validateNotificationEmail } from '../../config/site';
import { Button } from '../ui/Button';
import { OptimizedPicture } from '../ui/OptimizedPicture';
import { trackEvent } from '../../utils/analytics';

export interface GetAppModalProps {
  isOpen: boolean;
  onClose: () => void;
  triggerSource?: string;
}

export function GetAppModal({ isOpen, onClose, triggerSource = 'direct' }: GetAppModalProps) {
  const [platform, setPlatform] = useState<'android' | 'ios'>('android');
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    if (triggerSource.toLowerCase().includes('apple') || triggerSource.toLowerCase().includes('ios')) {
      setPlatform('ios');
    } else {
      setPlatform('android');
    }
  }, [isOpen, triggerSource]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const validation = validateNotificationEmail(email);
    if (!validation.valid) {
      setError(validation.error || 'Please enter a valid email address.');
      return;
    }
    setError(null);
    setSubmitted(true);
    trackEvent('get_app_request', {
      platform,
      source: triggerSource,
    });
  };

  const handleResetAndClose = () => {
    setSubmitted(false);
    setError(null);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="get-app-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#0B0B0F]/45 backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleResetAndClose();
      }}
    >
      <div className="relative w-full max-w-lg rounded-2xl bg-[#FFFFFF] border border-[#E8ECF4] p-6 sm:p-8 shadow-2xl">
        <button
          type="button"
          onClick={handleResetAndClose}
          aria-label="Close download dialog"
          className="absolute top-5 right-5 inline-flex items-center justify-center w-9 h-9 rounded-xl text-[#6B7280] hover:text-[#0B0B0F] hover:bg-[#F5F8FF] studpal-btn-hover cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-4 mb-5">
          <div className="w-14 h-14 rounded-2xl bg-[#F5F8FF] border border-[#E8ECF4] p-1.5 flex items-center justify-center shrink-0">
            <OptimizedPicture
              src={OFFICIAL_ASSETS.myloMascot.src}
              alt={OFFICIAL_ASSETS.myloMascot.alt}
              width={OFFICIAL_ASSETS.myloMascot.width}
              height={OFFICIAL_ASSETS.myloMascot.height}
              sizes="56px"
              loading="lazy"
              decoding="async"
              className="w-full h-full object-contain"
            />
          </div>
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2D62FF]">
              <Clock className="w-3.5 h-3.5" />
              <span>Coming Soon · Official Store Release</span>
            </div>
            <h2 id="get-app-modal-title" className="text-xl font-bold text-[#0B0B0F] mt-0.5">
              {BRAND_IDENTITY.name} Mobile App — Coming Soon
            </h2>
          </div>
        </div>

        {!submitted ? (
          <form onSubmit={handleSubmit} noValidate className="space-y-5">
            <p className="text-sm text-[#6B7280] leading-relaxed">
              The official {BRAND_IDENTITY.name} mobile store download link is coming soon. Register your email below to receive the direct Google Play or App Store link as soon as it goes live.
            </p>

            {/* Interactive Segmented Platform Selector */}
            <div>
              <label className="block text-xs font-semibold text-[#0B0B0F] mb-2">
                Select your device platform
              </label>
              <div className="grid grid-cols-2 gap-2 p-1 bg-[#F5F8FF] rounded-xl border border-[#E8ECF4]">
                <button
                  type="button"
                  onClick={() => setPlatform('android')}
                  className={[
                    'flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-xs font-semibold studpal-btn-hover cursor-pointer',
                    platform === 'android'
                      ? 'bg-[#FFFFFF] text-[#2D62FF] shadow-xs border border-[#E8ECF4]'
                      : 'text-[#6B7280] hover:text-[#0B0B0F] hover:bg-[#FFFFFF]/70',
                  ].join(' ')}
                >
                  <Smartphone className="w-4 h-4" />
                  <span>Android (Google Play)</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPlatform('ios')}
                  className={[
                    'flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-xs font-semibold studpal-btn-hover cursor-pointer',
                    platform === 'ios'
                      ? 'bg-[#FFFFFF] text-[#2D62FF] shadow-xs border border-[#E8ECF4]'
                      : 'text-[#6B7280] hover:text-[#0B0B0F] hover:bg-[#FFFFFF]/70',
                  ].join(' ')}
                >
                  <Smartphone className="w-4 h-4" />
                  <span>iOS (iPhone)</span>
                </button>
              </div>
            </div>

            <div>
              <label htmlFor="studpal-app-email" className="block text-xs font-semibold text-[#0B0B0F] mb-2">
                Student or personal email address
              </label>
              <input
                id="studpal-app-email"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (error) setError(null);
                }}
                placeholder="you@university.edu"
                className="w-full px-4 py-3 rounded-xl text-sm text-[#0B0B0F] bg-[#FFFFFF] border border-[#E8ECF4] focus:outline-none focus:border-[#2D62FF] focus:ring-2 focus:ring-[#2D62FF]/20 transition-all"
              />
              {error && (
                <p role="alert" className="mt-2 text-xs font-medium text-red-600">
                  {error}
                </p>
              )}
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <Button variant="ghost" size="md" onClick={handleResetAndClose}>
                Close
              </Button>
              <Button type="submit" variant="primary" size="md">
                Notify Me at Launch
              </Button>
            </div>
          </form>
        ) : (
          <div className="space-y-5 py-2">
            <div className="p-4 rounded-xl bg-[#F5F8FF] border border-[#E8ECF4] flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-[#2D62FF] shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="text-sm font-semibold text-[#0B0B0F]">
                  Launch notification registered
                </p>
                <p className="text-xs text-[#6B7280] leading-relaxed">
                  We have recorded <span className="font-medium text-[#0B0B0F]">{email}</span> for the{' '}
                  <span className="font-medium text-[#0B0B0F]">
                    {platform === 'android' ? 'Android (Google Play)' : 'iOS'}
                  </span>{' '}
                  {BRAND_IDENTITY.name} mobile release.
                </p>
              </div>
            </div>

            <div className="flex justify-end">
              <Button variant="primary" size="md" onClick={handleResetAndClose}>
                Done
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
