import React from 'react';
import { Link, LinkProps } from 'react-router-dom';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export interface ButtonLinkProps extends LinkProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

const VARIANT_STYLES: Record<ButtonVariant, string> = {
  primary:
    'bg-[#2D62FF] text-white hover:bg-[#1E50E8] active:bg-[#1945CC] studpal-primary-shadow studpal-btn-hover-primary border border-transparent',
  secondary:
    'bg-[#F5F8FF] text-[#0B0B0F] hover:bg-[#EBF0FF] active:bg-[#DCE5FF] border border-[#E8ECF4] hover:border-[#2D62FF]/35 studpal-btn-hover-soft',
  outline:
    'bg-white text-[#0B0B0F] border border-[#E8ECF4] hover:border-[#2D62FF]/50 hover:bg-[#F5F8FF] hover:text-[#2D62FF] studpal-btn-hover-soft',
  ghost:
    'bg-transparent text-[#6B7280] hover:text-[#0B0B0F] hover:bg-[#F5F8FF] border border-transparent',
};

const SIZE_STYLES: Record<ButtonSize, string> = {
  sm: 'px-4 py-2 text-xs font-medium rounded-lg gap-1.5',
  md: 'px-5 py-2.5 text-sm font-semibold rounded-xl gap-2',
  lg: 'px-6 py-3.5 text-base font-semibold rounded-xl gap-2.5',
};

export function getButtonClassName({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  className = '',
}: {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  className?: string;
}): string {
  return [
    'group inline-flex items-center justify-center whitespace-nowrap shrink-0 studpal-btn-hover cursor-pointer',
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2D62FF] focus-visible:ring-offset-2',
    'disabled:opacity-50 disabled:pointer-events-none disabled:transform-none',
    VARIANT_STYLES[variant],
    SIZE_STYLES[size],
    fullWidth ? 'w-full' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = 'primary',
      size = 'md',
      fullWidth = false,
      leftIcon,
      rightIcon,
      className = '',
      children,
      type = 'button',
      ...props
    },
    ref
  ) => {
    return (
      <button
        ref={ref}
        type={type}
        className={getButtonClassName({ variant, size, fullWidth, className })}
        {...props}
      >
        {leftIcon && (
          <span className="shrink-0 transition-transform duration-150 group-hover:-translate-x-0.5">
            {leftIcon}
          </span>
        )}
        <span>{children}</span>
        {rightIcon && (
          <span className="shrink-0 transition-transform duration-150 group-hover:translate-x-0.5">
            {rightIcon}
          </span>
        )}
      </button>
    );
  }
);

Button.displayName = 'Button';

export const ButtonLink = React.forwardRef<HTMLAnchorElement, ButtonLinkProps>(
  (
    {
      variant = 'primary',
      size = 'md',
      fullWidth = false,
      leftIcon,
      rightIcon,
      className = '',
      children,
      ...props
    },
    ref
  ) => {
    return (
      <Link
        ref={ref}
        className={getButtonClassName({ variant, size, fullWidth, className })}
        {...props}
      >
        {leftIcon && (
          <span className="shrink-0 transition-transform duration-150 group-hover:-translate-x-0.5">
            {leftIcon}
          </span>
        )}
        <span>{children}</span>
        {rightIcon && (
          <span className="shrink-0 transition-transform duration-150 group-hover:translate-x-0.5">
            {rightIcon}
          </span>
        )}
      </Link>
    );
  }
);

ButtonLink.displayName = 'ButtonLink';
