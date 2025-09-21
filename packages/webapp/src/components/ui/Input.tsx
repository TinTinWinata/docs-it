import React from 'react';
import clsx from 'clsx';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  fullWidth?: boolean;
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  (
    {
      label,
      error,
      hint,
      leftIcon,
      rightIcon,
      fullWidth = false,
      className,
      id,
      ...props
    },
    ref
  ) => {
    const inputId = id || React.useId();

    const baseClasses = 'text-body bg-white border rounded-md px-3 py-2 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent';

    const stateClasses = {
      default: 'border-neutral-300 hover:border-neutral-400',
      error: 'border-error-500 focus:ring-error-500',
      disabled: 'bg-neutral-50 text-neutral-500 cursor-not-allowed',
    };

    const currentState = props.disabled ? 'disabled' : error ? 'error' : 'default';

    const inputClasses = clsx(
      baseClasses,
      stateClasses[currentState],
      {
        'w-full': fullWidth,
        'pl-10': leftIcon,
        'pr-10': rightIcon,
      },
      className
    );

    return (
      <div className={clsx('relative', { 'w-full': fullWidth })}>
        {label && (
          <label htmlFor={inputId} className="block text-label text-primary mb-1">
            {label}
          </label>
        )}

        <div className="relative">
          {leftIcon && (
            <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-neutral-500">
              {leftIcon}
            </div>
          )}

          <input
            ref={ref}
            id={inputId}
            className={inputClasses}
            {...props}
          />

          {rightIcon && (
            <div className="absolute right-3 top-1/2 transform -translate-y-1/2 text-neutral-500">
              {rightIcon}
            </div>
          )}
        </div>

        {hint && !error && (
          <p className="text-caption text-secondary mt-1">{hint}</p>
        )}

        {error && (
          <p className="text-caption text-error-600 mt-1">{error}</p>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';

export { Input };