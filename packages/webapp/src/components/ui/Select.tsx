import React from 'react';
import clsx from 'clsx';

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  hint?: string;
  options: SelectOption[];
  placeholder?: string;
  fullWidth?: boolean;
}

const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  (
    {
      label,
      error,
      hint,
      options,
      placeholder,
      fullWidth = false,
      className,
      id,
      ...props
    },
    ref
  ) => {
    const selectId = id || React.useId();

    const baseClasses = 'text-body bg-white border rounded-md px-3 py-2 pr-8 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent appearance-none cursor-pointer';

    const stateClasses = {
      default: 'border-neutral-300 hover:border-neutral-400',
      error: 'border-error-500 focus:ring-error-500',
      disabled: 'bg-neutral-50 text-neutral-500 cursor-not-allowed',
    };

    const currentState = props.disabled ? 'disabled' : error ? 'error' : 'default';

    const selectClasses = clsx(
      baseClasses,
      stateClasses[currentState],
      {
        'w-full': fullWidth,
      },
      className
    );

    return (
      <div className={clsx('relative', { 'w-full': fullWidth })}>
        {label && (
          <label htmlFor={selectId} className="block text-label text-primary mb-1">
            {label}
          </label>
        )}

        <div className="relative">
          <select
            ref={ref}
            id={selectId}
            className={selectClasses}
            {...props}
          >
            {placeholder && (
              <option value="" disabled>
                {placeholder}
              </option>
            )}
            {options?.map((option) => (
              <option
                key={option.value}
                value={option.value}
                disabled={option.disabled}
              >
                {option.label}
              </option>
            ))}
          </select>

          {/* Custom arrow icon */}
          <div className="absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none">
            <svg
              className="w-4 h-4 text-neutral-500"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 9l-7 7-7-7"
              />
            </svg>
          </div>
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

Select.displayName = 'Select';

export { Select };