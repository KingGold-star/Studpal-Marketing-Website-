import React, { useEffect, useId, useState } from 'react';
import { Clock, X } from 'lucide-react';
import { resolveAndroidDownloadState, resolveIosDownloadState } from '../../config/site';
import { AndroidDownloadButton, AndroidDownloadButtonSize, AndroidDownloadButtonTone } from './AndroidDownloadButton';
import { AppStoreButton } from './AppStoreButton';

export interface DownloadCtaGroupProps {
  size?: AndroidDownloadButtonSize;
  tone?: AndroidDownloadButtonTone;
  ctaLocation: string;
  align?: 'start' | 'center';
  fullWidth?: boolean;
  secondaryAction?: React.ReactNode;
  onCtaInteract?: (platform: 'android' | 'ios', buttonText: string) => void;
  className?: string;
}

type ActivePlatformNotice = 'android' | 'ios' | null;

export function DownloadCtaGroup({
  size = 'md',
  tone = 'default',
  ctaLocation,
  align = 'start',
  fullWidth = false,
  secondaryAction,
  onCtaInteract,
  className = '',
}: DownloadCtaGroupProps) {
  const [activeNotice, setActiveNotice] = useState<ActivePlatformNotice>(null);
  const noticeId = useId();

  const androidResolved = resolveAndroidDownloadState();
  const iosResolved = resolveIosDownloadState();

  useEffect(() => {
    if (!activeNotice) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setActiveNotice(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeNotice]);

  const activeDetails =
    activeNotice === 'android' && androidResolved.state === 'not_ready'
      ? {
          headline: androidResolved.availabilityHeadline,
          message: androidResolved.availabilityMessage,
        }
      : activeNotice === 'ios' && iosResolved.state === 'not_ready'
        ? {
            headline: iosResolved.availabilityHeadline,
            message: iosResolved.availabilityMessage,
          }
        : null;

  return (
    <div
      className={[
        'space-y-3',
        align === 'center' ? 'flex flex-col items-center' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <div
        className={[
          'flex flex-wrap items-center gap-3',
          align === 'center' ? 'justify-center' : 'justify-start',
          fullWidth ? 'w-full' : '',
        ]
          .filter(Boolean)
          .join(' ')}
      >
        <AndroidDownloadButton
          size={size}
          tone={tone}
          fullWidth={fullWidth}
          ctaLocation={ctaLocation}
          isNoticeOpen={activeNotice === 'android'}
          controlsId={noticeId}
          onCtaInteract={(buttonText) => onCtaInteract?.('android', buttonText)}
          onNotReadyClick={() =>
            setActiveNotice((prev) => (prev === 'android' ? null : 'android'))
          }
        />

        <AppStoreButton
          size={size}
          tone={tone}
          fullWidth={fullWidth}
          ctaLocation={`${ctaLocation}_apple_store`}
          isNoticeOpen={activeNotice === 'ios'}
          controlsId={noticeId}
          onClick={() => onCtaInteract?.('ios', iosResolved.buttonLabel)}
          onNotReadyClick={() =>
            setActiveNotice((prev) => (prev === 'ios' ? null : 'ios'))
          }
        />

        {secondaryAction}
      </div>

      {activeDetails && (
        <div
          key={activeNotice ?? 'notice'}
          id={noticeId}
          role="status"
          aria-live="polite"
          className={[
            'studpal-panel-enter w-full max-w-lg rounded-2xl p-4 text-left',
            tone === 'on-blue'
              ? 'bg-[#FFFFFF] text-[#0B0B0F] border border-white/40 shadow-lg'
              : 'bg-[#F5F8FF] text-[#0B0B0F] border border-[#E8ECF4]',
          ].join(' ')}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <Clock className="w-4 h-4 text-[#2D62FF] shrink-0 mt-0.5" aria-hidden="true" />
              <div className="space-y-1">
                <p className="text-xs font-semibold text-[#2D62FF]">
                  {activeDetails.headline}
                </p>
                <p className="text-xs sm:text-[13px] text-[#525866] leading-relaxed">
                  {activeDetails.message}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setActiveNotice(null)}
              aria-label="Close availability notice"
              className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-[#8F95A5] hover:text-[#0B0B0F] hover:bg-[#E8ECF4]/60 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2D62FF]"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
