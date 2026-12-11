import React from 'react';

export interface SectionProps extends React.HTMLAttributes<HTMLElement> {
  tone?: 'white' | 'soft';
  spacing?: 'default' | 'compact' | 'hero';
  withTopBorder?: boolean;
}

const TONE_MAP = {
  white: 'bg-[#FFFFFF]',
  soft: 'bg-[#F5F8FF]',
};

const SPACING_MAP = {
  hero: 'pt-12 pb-16 sm:pt-16 sm:pb-24 lg:pt-20 lg:pb-28',
  default: 'py-16 sm:py-20 lg:py-24',
  compact: 'py-12 sm:py-16',
};

export function Section({
  tone = 'white',
  spacing = 'default',
  withTopBorder = false,
  className = '',
  children,
  ...props
}: SectionProps) {
  return (
    <section
      className={[
        TONE_MAP[tone],
        SPACING_MAP[spacing],
        withTopBorder ? 'border-t border-[#E8ECF4]' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...props}
    >
      {children}
    </section>
  );
}
