import React, { useEffect, useId, useRef, useState } from 'react';
import { Download, X } from 'lucide-react';
import {
  AndroidDownloadConfig,
  appDownloads,
  resolveAndroidDownloadState,
} from '../../config/site';
import { trackAndroidDownloadClick } from '../../analytics/events';

export type AndroidDownloadButtonSize = 'sm' | 'md' | 'lg';
export type AndroidDownloadButtonTone = 'default' | 'on-blue';
export type DisclosurePlacement = 'inline' | 'popover' | 'none';

export interface AndroidDownloadButtonProps {
  size?: AndroidDownloadButtonSize;
  fullWidth?: boolean;
  ctaLocation: string;
  tone?: AndroidDownloadButtonTone;
  disclosurePlacement?: DisclosurePlacement;
  config?: AndroidDownloadConfig;
  isNoticeOpen?: boolean;
  controlsId?: string;
  onNotReadyClick?: () => void;
  onCtaInteract?: (buttonText: string) => void;
  className?: string;
}

const SIZE_CLASSES: Record<
  AndroidDownloadButtonSize,
  {
    wrapper: string;
    icon: string;
    eyebrow: string;
    label: string;
    singleLabel: string;
  }
> = {
  sm: {
    wrapper: 'px-3.5 py-1.5 rounded-lg gap-2.5',
    icon: 'w-5 h-5',
    eyebrow: 'text-[8.5px]',
    label: 'text-[14px]',
    singleLabel: 'text-[13px]',
  },
  md: {
    wrapper: 'px-4 py-2 rounded-xl gap-2.5 min-h-[44px]',
    icon: 'w-5 h-5',
    eyebrow: 'text-[9px]',
    label: 'text-[15px]',
    singleLabel: 'text-sm',
  },
  lg: {
    wrapper: 'px-5 py-2.5 rounded-xl gap-3 min-h-[52px]',
    icon: 'w-6 h-6',
    eyebrow: 'text-[10px]',
    label: 'text-[17px]',
    singleLabel: 'text-[15px]',
  },
};

export function AndroidDownloadButton({
  size = 'md',
  fullWidth = false,
  ctaLocation,
  tone = 'default',
  disclosurePlacement = 'inline',
  config = appDownloads.android,
  isNoticeOpen: controlledNoticeOpen,
  controlsId,
  onNotReadyClick,
  onCtaInteract,
  className = '',
}: AndroidDownloadButtonProps) {
  const [internalNoticeOpen, setInternalNoticeOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const generatedNoticeId = useId();

  const resolved = resolveAndroidDownloadState(config);
  const styles = SIZE_CLASSES[size];
  const isControlled = typeof onNotReadyClick === 'function';
  const noticeOpen = isControlled ? Boolean(controlledNoticeOpen) : internalNoticeOpen;
  const effectiveNoticeId = controlsId ?? generatedNoticeId;

  useEffect(() => {
    if (isControlled || !internalNoticeOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setInternalNoticeOpen(false);
      }
    };

    const handlePointerDown = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setInternalNoticeOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handlePointerDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handlePointerDown);
    };
  }, [internalNoticeOpen, isControlled]);

  const baseToneClasses =
    tone === 'on-blue'
      ? 'bg-[#000000] hover:bg-[#18181B] active:bg-[#27272A] text-[#FFFFFF] border border-white/20 hover:border-white/40 focus-visible:ring-white focus-visible:ring-offset-[#2D62FF]'
      : 'bg-[#000000] hover:bg-[#18181B] active:bg-[#27272A] text-[#FFFFFF] border border-[#0B0B0F] hover:border-[#2D62FF]/45 focus-visible:ring-[#2D62FF] focus-visible:ring-offset-2';

  const isLiveDownload = resolved.state === 'google_play' || resolved.state === 'apk';

  const sharedClasses = [
    'inline-flex items-center justify-center whitespace-nowrap shrink-0',
    isLiveDownload
      ? 'shadow-sm studpal-btn-interactive cursor-pointer'
      : 'transition-colors duration-150 cursor-pointer opacity-90',
    'focus-visible:outline-none focus-visible:ring-2',
    'disabled:opacity-50 disabled:pointer-events-none',
    baseToneClasses,
    styles.wrapper,
    fullWidth ? 'w-full' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const googlePlayIcon = (
    <svg
      className={`${styles.icon} shrink-0`}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M3.61 1.814C3.224 2.22 3 2.852 3 3.67v16.66c0 .818.224 1.45.61 1.856l.098.094 9.333-9.333v-.194L3.708 1.72l-.098.094z"
        fill="#4285F4"
      />
      <path
        d="M16.152 15.166l-3.111-3.113v-.194l3.111-3.112.07.04 3.686 2.094c1.053.598 1.053 1.577 0 2.176l-3.686 2.094-.07.015z"
        fill="#FBBC05"
      />
      <path
        d="M16.222 15.151L13.041 11.97 3.61 21.401c.348.368.922.413 1.568.046l11.044-6.296z"
        fill="#EA4335"
      />
      <path
        d="M16.222 8.761L5.178 2.465C4.532 2.098 3.958 2.143 3.61 2.511l9.431 9.431 3.181-3.181z"
        fill="#34A853"
      />
    </svg>
  );

  const googlePlayBadgeText = (
    <span className="flex flex-col items-start text-left leading-none">
      <span
        className={`${styles.eyebrow} font-medium uppercase tracking-[0.06em] text-[#FFFFFF]/90`}
      >
        GET IT ON
      </span>
      <span
        className={`${styles.label} font-semibold tracking-tight text-[#FFFFFF] mt-0.5`}
      >
        Google Play
      </span>
    </span>
  );

  const trackActiveDownload = (distributionMethod: 'google_play' | 'apk', buttonText: string) => {
    onCtaInteract?.(buttonText);
    trackAndroidDownloadClick({
      downloadSource: ctaLocation,
      distributionMethod,
      isDownloadableOverride: true,
    });
  };

  if (resolved.state === 'google_play') {
    return (
      <a
        href={resolved.href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={resolved.buttonLabel}
        title={resolved.buttonLabel}
        data-android-status="google_play"
        data-cta-location={ctaLocation}
        onClick={() => trackActiveDownload('google_play', resolved.buttonLabel)}
        className={sharedClasses}
      >
        {googlePlayIcon}
        {googlePlayBadgeText}
      </a>
    );
  }

  if (resolved.state === 'apk') {
    return (
      <a
        href={resolved.href}
        download
        aria-label={resolved.buttonLabel}
        title={resolved.buttonLabel}
        data-android-status="apk"
        data-cta-location={ctaLocation}
        onClick={() => trackActiveDownload('apk', resolved.buttonLabel)}
        className={sharedClasses}
      >
        <Download className={`${styles.icon} shrink-0 text-[#60A5FA]`} aria-hidden="true" />
        <span className={`${styles.singleLabel} font-semibold tracking-tight text-[#FFFFFF]`}>
          {resolved.buttonLabel}
        </span>
      </a>
    );
  }

  const buttonElement = (
    <button
      type="button"
      aria-label="Get it on Google Play"
      aria-expanded={disclosurePlacement === 'none' ? undefined : noticeOpen}
      aria-controls={disclosurePlacement === 'none' ? undefined : effectiveNoticeId}
      title="Google Play download coming soon"
      data-android-status="not_ready"
      data-cta-location={ctaLocation}
      onClick={() => {
        onCtaInteract?.('Get it on Google Play');
        if (onNotReadyClick) {
          onNotReadyClick();
          return;
        }
        setInternalNoticeOpen((prev) => !prev);
      }}
      className={sharedClasses}
    >
      {googlePlayIcon}
      {googlePlayBadgeText}
    </button>
  );

  if (isControlled || disclosurePlacement === 'none') {
    return buttonElement;
  }

  return (
    <div
      ref={containerRef}
      className={[
        'relative',
        fullWidth ? 'w-full' : 'inline-flex flex-col items-start',
      ].join(' ')}
    >
      {buttonElement}

      {noticeOpen && (
        <div
          id={effectiveNoticeId}
          role="status"
          aria-live="polite"
          className={[
            'studpal-panel-enter rounded-2xl bg-[#FFFFFF] border border-[#E8ECF4] p-4 text-left shadow-[0_18px_40px_-14px_rgba(11,11,15,0.16)]',
            disclosurePlacement === 'popover'
              ? 'absolute right-0 top-full mt-2.5 z-50 w-80 max-w-[calc(100vw-2rem)]'
              : 'mt-3 w-full max-w-md',
          ].join(' ')}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <p className="text-xs font-semibold text-[#2D62FF]">
                {resolved.availabilityHeadline}
              </p>
              <p className="text-xs sm:text-[13px] text-[#525866] leading-relaxed">
                {resolved.availabilityMessage}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setInternalNoticeOpen(false)}
              aria-label="Dismiss availability notice"
              className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-[#8F95A5] hover:text-[#0B0B0F] hover:bg-[#F5F8FF] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2D62FF]"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
