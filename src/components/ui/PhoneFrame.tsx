import React from 'react';

export interface PhoneFrameProps {
  src: string;
  alt: string;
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
  size = 'md',
  loading = 'lazy',
  className = '',
}: PhoneFrameProps) {
  return (
    <div
      className={[
        'relative rounded-[36px] bg-[#0B0B0F] p-2.5 studpal-phone-shadow border border-[#E8ECF4]/30 shrink-0',
        WIDTH_MAP[size],
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <div
        aria-hidden="true"
        className="mx-auto mb-1.5 h-1 w-11 rounded-full bg-[#6B7280]/45"
      />
      <div className="overflow-hidden rounded-[28px] bg-[#FFFFFF]">
        <img
          src={src}
          alt={alt}
          loading={loading}
          referrerPolicy="no-referrer"
          className="w-full h-auto block select-none"
        />
      </div>
    </div>
  );
}
