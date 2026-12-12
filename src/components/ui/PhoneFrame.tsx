import React from 'react';

export interface PhoneFrameProps {
  src: string;
  alt: string;
  width?: number;
  height?: number;
  size?: 'sm' | 'md' | 'lg';
  loading?: 'lazy' | 'eager';
  className?: string;
}

const WIDTH_MAP = {
  sm: 'w-[224px] sm:w-[236px]',
  md: 'w-[244px] sm:w-[258px] lg:w-[268px]',
  lg: 'w-[254px] sm:w-[272px] lg:w-[284px]',
};

export function PhoneFrame({
  src,
  alt,
  width,
  height,
  size = 'md',
  loading = 'lazy',
  className = '',
}: PhoneFrameProps) {
  return (
    <div
      className={[
        'overflow-hidden rounded-2xl border border-[#E8ECF4] bg-[#FFFFFF] studpal-soft-shadow shrink-0',
        WIDTH_MAP[size],
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <img
        src={src}
        alt={alt}
        width={width}
        height={height}
        loading={loading}
        decoding="async"
        referrerPolicy="no-referrer"
        className="w-full h-auto block select-none"
      />
    </div>
  );
}
