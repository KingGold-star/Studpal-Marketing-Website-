import React, { useEffect, useId, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { appDownloads, IosDownloadConfig, resolveIosDownloadState } from '../../config/site';
import { trackEvent } from '../../utils/analytics';

export type AppStoreButtonSize = 'sm' | 'md' | 'lg';
export type AppStoreButtonTone = 'default' | 'on-blue';

export interface AppStoreButtonProps {
  size?: AppStoreButtonSize;
  fullWidth?: boolean;
  ctaLocation?: string;
  tone?: AppStoreButtonTone;
  disclosurePlacement?: 'inline' | 'popover' | 'none';
  config?: IosDownloadConfig;
  isNoticeOpen?: boolean;
  controlsId?: string;
  onNotReadyClick?: () => void;
  onClick?: React.MouseEventHandler<HTMLButtonElement | HTMLAnchorElement>;
  className?: string;
}

const SIZE_CLASSES: Record<
  AppStoreButtonSize,
  {
    wrapper: string;
    icon: string;
    eyebrow: string;
    label: string;
  }
> = {
  sm: {
    wrapper: 'px-3.5 py-1.5 rounded-lg gap-2.5',
    icon: 'w-5 h-5',
    eyebrow: 'text-[8.5px]',
    label: 'text-[14px]',
  },
  md: {
    wrapper: 'px-4 py-2 rounded-xl gap-2.5 min-h-[44px]',
    icon: 'w-5 h-5',
    eyebrow: 'text-[9px]',
    label: 'text-[15px]',
  },
  lg: {
    wrapper: 'px-5 py-2.5 rounded-xl gap-3 min-h-[52px]',
    icon: 'w-6 h-6',
    eyebrow: 'text-[10px]',
    label: 'text-[17px]',
  },
};

export const AppStoreButton = React.forwardRef<
  HTMLButtonElement,
  AppStoreButtonProps
>(
  (
    {
      size = 'md',
      fullWidth = false,
      ctaLocation = 'unspecified',
      tone = 'default',
      disclosurePlacement = 'inline',
      config = appDownloads.ios,
      isNoticeOpen: controlledNoticeOpen,
      controlsId,
      onNotReadyClick,
      onClick,
      className = '',
    },
    ref
  ) => {
    const [internalNoticeOpen, setInternalNoticeOpen] = useState(false);
    const containerRef = useRef<HTMLDivElement | null>(null);
    const generatedNoticeId = useId();

    const resolved = resolveIosDownloadState(config);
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

    const toneClasses =
      tone === 'on-blue'
        ? 'bg-[#000000] hover:bg-[#18181B] active:bg-[#27272A] text-[#FFFFFF] border border-white/20 hover:border-white/40 focus-visible:ring-white focus-visible:ring-offset-[#2D62FF]'
        : 'bg-[#000000] hover:bg-[#18181B] active:bg-[#27272A] text-[#FFFFFF] border border-[#0B0B0F] hover:border-[#2D62FF]/45 focus-visible:ring-[#2D62FF] focus-visible:ring-offset-2';

    const isLiveDownload = resolved.state === 'app_store';

    const sharedClasses = [
      'inline-flex items-center justify-center whitespace-nowrap shrink-0',
      isLiveDownload
        ? 'shadow-sm studpal-btn-interactive cursor-pointer'
        : 'transition-colors duration-150 cursor-pointer opacity-90',
      'focus-visible:outline-none focus-visible:ring-2',
      toneClasses,
      styles.wrapper,
      fullWidth ? 'w-full' : '',
      className,
    ]
      .filter(Boolean)
      .join(' ');

    const appleIcon = (
      <svg
        className={`${styles.icon} shrink-0`}
        viewBox="0 0 24 24"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09l.01-.01zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z" />
      </svg>
    );

    if (resolved.state === 'app_store') {
      return (
        <a
          href={resolved.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={resolved.buttonLabel}
          title={resolved.buttonLabel}
          data-ios-status="app_store"
          data-cta-location={ctaLocation}
          onClick={(e) => {
            trackEvent('app_download_click', {
              platform: 'ios',
              distribution_method: 'app_store',
              page_location: typeof window !== 'undefined' ? window.location.pathname : '/',
              cta_location: ctaLocation,
            });
            onClick?.(e);
          }}
          className={sharedClasses}
        >
          {appleIcon}
          <span className="flex flex-col items-start text-left leading-none">
            <span
              className={`${styles.eyebrow} font-medium uppercase tracking-[0.06em] text-[#FFFFFF]/85`}
            >
              DOWNLOAD ON THE
            </span>
            <span
              className={`${styles.label} font-semibold tracking-tight text-[#FFFFFF] mt-0.5`}
            >
              App Store
            </span>
          </span>
        </a>
      );
    }

    const buttonElement = (
      <button
        ref={ref}
        type="button"
        title={resolved.availabilityMessage}
        aria-label={resolved.buttonLabel}
        aria-expanded={disclosurePlacement === 'none' ? undefined : noticeOpen}
        aria-controls={disclosurePlacement === 'none' ? undefined : effectiveNoticeId}
        data-ios-status="not_ready"
        data-cta-location={ctaLocation}
        onClick={(e) => {
          onClick?.(e);
          if (onNotReadyClick) {
            onNotReadyClick();
            return;
          }
          setInternalNoticeOpen((prev) => !prev);
        }}
        className={sharedClasses}
      >
        {appleIcon}
        <span className="flex flex-col items-start text-left leading-none">
          <span
            className={`${styles.eyebrow} font-medium uppercase tracking-[0.06em] text-[#FFFFFF]/85`}
          >
            COMING SOON ON{' '}
          </span>
          <span
            className={`${styles.label} font-semibold tracking-tight text-[#FFFFFF] mt-0.5`}
          >
            Apple Store
          </span>
        </span>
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
);

AppStoreButton.displayName = 'AppStoreButton';
