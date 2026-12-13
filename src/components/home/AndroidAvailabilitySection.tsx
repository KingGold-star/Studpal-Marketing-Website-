import React from 'react';
import {
  appDownloads,
  OFFICIAL_ASSETS,
  resolveAndroidDownloadState,
} from '../../config/site';
import { Container } from '../ui/Container';
import { DownloadCtaGroup } from '../ui/DownloadCtaGroup';
import { OptimizedPicture } from '../ui/OptimizedPicture';
import { Reveal } from '../ui/Reveal';
import { Section } from '../ui/Section';

export function AndroidAvailabilitySection() {
  const androidResolved = resolveAndroidDownloadState();
  const isAvailable = androidResolved.isDownloadable;

  return (
    <Section
      id="android-availability"
      tone="white"
      spacing="compact"
      withTopBorder
      aria-labelledby="android-availability-heading"
    >
      <Container>
        <Reveal>
          <div
            className="relative overflow-hidden rounded-[28px] border border-[#E8ECF4] bg-[#FFFFFF] p-7 sm:p-10 lg:p-12 shadow-[0_18px_46px_-22px_rgba(45,98,255,0.14)]"
          style={{
            backgroundImage:
              'radial-gradient(circle at 88% 20%, rgba(45, 98, 255, 0.08) 0%, rgba(245, 248, 255, 0.72) 38%, rgba(255, 255, 255, 1) 75%)',
          }}
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            <div className="lg:col-span-8 space-y-4">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#2D62FF]">
                {isAvailable ? 'Available on Android' : 'Android Release'}
              </p>

              <h2
                id="android-availability-heading"
                className="font-display text-2xl sm:text-3xl lg:text-[34px] font-bold text-[#0B0B0F] leading-[1.12] text-balance"
              >
                {isAvailable
                  ? 'StudPal for Android is ready.'
                  : appDownloads.android.homepageHeadline}
              </h2>

              <p className="studpal-lead text-base sm:text-[17px] max-w-[48ch]">
                {isAvailable
                  ? 'Install StudPal on your Android device to organise your study schedule, learn with Mylo, and track your daily progress.'
                  : appDownloads.android.homepageMessage}
              </p>

              <div className="pt-2">
                <DownloadCtaGroup size="md" ctaLocation="home_availability" />
              </div>
            </div>

            <div className="lg:col-span-4 flex justify-center lg:justify-end">
              <div className="w-32 sm:w-40 studpal-mylo-hover">
                <OptimizedPicture
                  src={OFFICIAL_ASSETS.myloMascot.src}
                  alt={OFFICIAL_ASSETS.myloMascot.alt}
                  width={OFFICIAL_ASSETS.myloMascot.width}
                  height={OFFICIAL_ASSETS.myloMascot.height}
                  sizes="(max-width: 640px) 128px, 160px"
                  loading="lazy"
                  decoding="async"
                  className="w-full h-auto object-contain drop-shadow-[0_16px_28px_rgba(45,98,255,0.16)]"
                />
              </div>
            </div>
          </div>
          </div>
        </Reveal>
      </Container>
    </Section>
  );
}
