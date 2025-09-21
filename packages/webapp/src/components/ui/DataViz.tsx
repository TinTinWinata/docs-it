import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { statsCounterVariants, progressBarVariants } from '../../animations/problem-solution';

export interface CounterProps {
  value: number;
  suffix?: string;
  prefix?: string;
  duration?: number;
  className?: string;
}

export const AnimatedCounter: React.FC<CounterProps> = ({
  value,
  suffix = '',
  prefix = '',
  duration = 2,
  className = '',
}) => {
  const [currentValue, setCurrentValue] = useState(0);

  useEffect(() => {
    const startTime = Date.now();
    const endTime = startTime + duration * 1000;

    const updateCounter = () => {
      const now = Date.now();
      const progress = Math.min((now - startTime) / (duration * 1000), 1);
      const easeOutCubic = 1 - Math.pow(1 - progress, 3);

      setCurrentValue(Math.floor(value * easeOutCubic));

      if (now < endTime) {
        requestAnimationFrame(updateCounter);
      } else {
        setCurrentValue(value);
      }
    };

    updateCounter();
  }, [value, duration]);

  return (
    <motion.span
      variants={statsCounterVariants}
      initial="initial"
      whileInView="animate"
      viewport={{ once: true, amount: 0.5 }}
      className={className}
    >
      {prefix}{currentValue.toLocaleString()}{suffix}
    </motion.span>
  );
};

export interface ProgressBarProps {
  percentage: number;
  label?: string;
  color?: 'primary' | 'success' | 'warning' | 'error';
  size?: 'sm' | 'md' | 'lg';
  showPercentage?: boolean;
  className?: string;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
  percentage,
  label,
  color = 'primary',
  size = 'md',
  showPercentage = true,
  className = '',
}) => {
  const colorClasses = {
    primary: 'bg-primary-500',
    success: 'bg-success-500',
    warning: 'bg-warning-500',
    error: 'bg-error-500',
  };

  const sizeClasses = {
    sm: 'h-2',
    md: 'h-3',
    lg: 'h-4',
  };

  return (
    <div className={className}>
      {label && (
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm font-medium text-secondary">{label}</span>
          {showPercentage && (
            <span className="text-sm font-semibold text-primary">{percentage}%</span>
          )}
        </div>
      )}

      <div className={`w-full bg-neutral-200 rounded-full overflow-hidden ${sizeClasses[size]}`}>
        <motion.div
          className={`${sizeClasses[size]} ${colorClasses[color]} rounded-full`}
          variants={progressBarVariants}
          initial="initial"
          whileInView="animate"
          viewport={{ once: true, amount: 0.5 }}
          custom={percentage}
        />
      </div>
    </div>
  );
};

export interface StatCardProps {
  value: number;
  label: string;
  suffix?: string;
  prefix?: string;
  description?: string;
  icon?: React.ReactNode;
  color?: 'primary' | 'success' | 'warning' | 'error';
  className?: string;
}

export const StatCard: React.FC<StatCardProps> = ({
  value,
  label,
  suffix = '',
  prefix = '',
  description,
  icon,
  color = 'primary',
  className = '',
}) => {
  const colorClasses = {
    primary: 'bg-primary-50 text-primary-600',
    success: 'bg-success-50 text-success-600',
    warning: 'bg-warning-50 text-warning-600',
    error: 'bg-error-50 text-error-600',
  };

  return (
    <motion.div
      variants={statsCounterVariants}
      initial="initial"
      whileInView="animate"
      viewport={{ once: true, amount: 0.5 }}
      className={`bg-white rounded-lg shadow-md border border-neutral-200 p-6 ${className}`}
    >
      {icon && (
        <div className={`w-12 h-12 rounded-lg ${colorClasses[color]} flex items-center justify-center mb-4`}>
          {icon}
        </div>
      )}

      <div className="text-3xl font-bold text-primary mb-2">
        <AnimatedCounter value={value} prefix={prefix} suffix={suffix} />
      </div>

      <div className="text-lg font-semibold text-secondary mb-1">
        {label}
      </div>

      {description && (
        <div className="text-sm text-secondary">
          {description}
        </div>
      )}
    </motion.div>
  );
};

export interface ComparisonBarProps {
  before: {
    value: number;
    label: string;
  };
  after: {
    value: number;
    label: string;
  };
  unit?: string;
  className?: string;
}

export const ComparisonBar: React.FC<ComparisonBarProps> = ({
  before,
  after,
  unit = '',
  className = '',
}) => {
  const maxValue = Math.max(before.value, after.value);
  const beforePercentage = (before.value / maxValue) * 100;
  const afterPercentage = (after.value / maxValue) * 100;

  const improvement = ((before.value - after.value) / before.value) * 100;

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Before */}
      <div>
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm font-medium text-error-600">{before.label}</span>
          <span className="text-sm font-semibold text-error-600">
            {before.value}{unit}
          </span>
        </div>
        <div className="w-full bg-neutral-200 rounded-full h-3 overflow-hidden">
          <motion.div
            className="h-full bg-error-500 rounded-full"
            variants={progressBarVariants}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true, amount: 0.5 }}
            custom={beforePercentage}
          />
        </div>
      </div>

      {/* After */}
      <div>
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm font-medium text-success-600">{after.label}</span>
          <span className="text-sm font-semibold text-success-600">
            {after.value}{unit}
          </span>
        </div>
        <div className="w-full bg-neutral-200 rounded-full h-3 overflow-hidden">
          <motion.div
            className="h-full bg-success-500 rounded-full"
            variants={progressBarVariants}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true, amount: 0.5 }}
            custom={afterPercentage}
          />
        </div>
      </div>

      {/* Improvement */}
      {improvement > 0 && (
        <div className="text-center p-3 bg-success-50 rounded-lg">
          <div className="text-lg font-bold text-success-700">
            <AnimatedCounter value={Math.round(improvement)} suffix="%" />
            {' '}improvement
          </div>
        </div>
      )}
    </div>
  );
};