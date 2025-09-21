import React from 'react';
import { motion } from 'framer-motion';
import { ctaButtonVariants } from '../../animations/pricing';

interface CTAButtonProps {
  children: React.ReactNode;
  variant?: 'primary' | 'secondary';
  size?: 'sm' | 'md' | 'lg';
  href?: string;
  onClick?: () => void;
  className?: string;
  ariaLabel?: string;
  disabled?: boolean;
}

const CTAButton: React.FC<CTAButtonProps> = ({
  children,
  variant = 'primary',
  size = 'md',
  href,
  onClick,
  className = '',
  ariaLabel,
  disabled = false,
}) => {
  const baseClasses = 'font-semibold rounded-lg transition-all duration-300 transform';

  const variantClasses = {
    primary: 'bg-blue-600 text-white hover:bg-blue-700 focus:ring-4 focus:ring-blue-300',
    secondary: 'bg-white text-blue-600 border-2 border-blue-600 hover:bg-blue-50 focus:ring-4 focus:ring-blue-100',
  };

  const sizeClasses = {
    sm: 'px-4 py-2 text-sm',
    md: 'px-6 py-3 text-base',
    lg: 'px-8 py-4 text-lg',
  };

  const disabledClasses = disabled ? 'opacity-50 cursor-not-allowed' : '';

  const buttonClasses = `${baseClasses} ${variantClasses[variant]} ${sizeClasses[size]} ${disabledClasses} ${className}`;

  const MotionButton = motion.button;
  const MotionLink = motion.a;

  const commonProps = {
    variants: ctaButtonVariants,
    initial: "hidden",
    animate: "visible",
    whileHover: disabled ? undefined : "hover",
    whileTap: disabled ? undefined : "tap",
    className: buttonClasses,
    "aria-label": ariaLabel,
    disabled: disabled,
  };

  if (href && !disabled) {
    return (
      <MotionLink
        href={href}
        {...commonProps}
        role="button"
        tabIndex={0}
        onKeyPress={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            if (onClick) onClick();
          }
        }}
      >
        {children}
      </MotionLink>
    );
  }

  return (
    <MotionButton
      onClick={onClick}
      {...commonProps}
    >
      {children}
    </MotionButton>
  );
};

export default CTAButton;