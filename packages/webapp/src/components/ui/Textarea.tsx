import React from 'react';
import clsx from 'clsx';

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  hint?: string;
  fullWidth?: boolean;
  resize?: 'none' | 'vertical' | 'horizontal' | 'both';
}

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  (
    {
      label,
      error,
      hint,
      fullWidth = false,
      resize = 'vertical',
      className,
      id,
      ...props
    },
    ref
  ) => {
    const textareaId = id || React.useId();

    const baseClasses = 'text-body bg-white border rounded-md px-3 py-2 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent min-h-[80px]';

    const stateClasses = {
      default: 'border-neutral-300 hover:border-neutral-400',
      error: 'border-error-500 focus:ring-error-500',
      disabled: 'bg-neutral-50 text-neutral-500 cursor-not-allowed',
    };

    const resizeClasses = {
      none: 'resize-none',
      vertical: 'resize-y',
      horizontal: 'resize-x',
      both: 'resize',
    };

    const currentState = props.disabled ? 'disabled' : error ? 'error' : 'default';

    const textareaClasses = clsx(
      baseClasses,
      stateClasses[currentState],
      resizeClasses[resize],
      {
        'w-full': fullWidth,
      },
      className
    );

    return (
      <div className={clsx('relative', { 'w-full': fullWidth })}>
        {label && (
          <label htmlFor={textareaId} className="block text-label text-primary mb-1">
            {label}
          </label>
        )}

        <textarea
          ref={ref}
          id={textareaId}
          className={textareaClasses}
          {...props}
        />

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

Textarea.displayName = 'Textarea';

export { Textarea };