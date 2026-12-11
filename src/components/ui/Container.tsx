import React from 'react';

export interface ContainerProps extends React.HTMLAttributes<HTMLDivElement> {
  size?: 'default' | 'narrow' | 'wide';
}

const MAX_WIDTH_MAP = {
  narrow: 'max-w-4xl',
  default: 'max-w-7xl',
  wide: 'max-w-[1360px]',
};

export function Container({
  size = 'default',
  className = '',
  children,
  ...props
}: ContainerProps) {
  return (
    <div
      className={`mx-auto w-full px-5 sm:px-8 lg:px-12 ${MAX_WIDTH_MAP[size]} ${className}`.trim()}
      {...props}
    >
      {children}
    </div>
  );
}
