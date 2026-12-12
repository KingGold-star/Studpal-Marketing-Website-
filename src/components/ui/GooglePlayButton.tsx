import React from 'react';
import {
  AndroidDownloadButton,
  AndroidDownloadButtonProps,
} from './AndroidDownloadButton';

export type GooglePlayButtonSize = 'sm' | 'md' | 'lg';
export type GooglePlayButtonProps = Omit<AndroidDownloadButtonProps, 'ctaLocation'> & {
  ctaLocation?: string;
};

export function GooglePlayButton({
  ctaLocation = 'legacy_google_play_button',
  ...props
}: GooglePlayButtonProps) {
  return <AndroidDownloadButton ctaLocation={ctaLocation} {...props} />;
}

GooglePlayButton.displayName = 'GooglePlayButton';
