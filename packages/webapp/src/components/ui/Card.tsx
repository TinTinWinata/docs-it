import React from 'react';
import { motion } from 'framer-motion';
import clsx from 'clsx';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'glass' | 'elevated' | 'bordered';
  padding?: 'none' | 'sm' | 'md' | 'lg';
  hover?: boolean;
  clickable?: boolean;
}

const Card = React.forwardRef<HTMLDivElement, CardProps>(
  (
    {
      children,
      variant = 'default',
      padding = 'md',
      hover = false,
      clickable = false,
      className,
      ...props
    },
    ref
  ) => {
    const baseClasses = 'rounded-lg transition-all duration-200';

    const variantClasses = {
      default: 'bg-white border border-neutral-200 shadow-sm',
      glass: 'glass',
      elevated: 'bg-white shadow-lg border border-neutral-100',
      bordered: 'bg-white border border-neutral-300',
    };

    const paddingClasses = {
      none: '',
      sm: 'p-4',
      md: 'p-6',
      lg: 'p-8',
    };

    const interactionClasses = {
      hover: hover ? 'hover:shadow-md hover:-translate-y-1' : '',
      clickable: clickable ? 'cursor-pointer hover:shadow-md active:scale-[0.98]' : '',
    };

    const classes = clsx(
      baseClasses,
      variantClasses[variant],
      paddingClasses[padding],
      interactionClasses.hover,
      interactionClasses.clickable,
      className
    );

    const { onAnimationStart, onAnimationEnd, onDragStart, onDragEnd, onDrag, onDragEnter, onDragExit, onDragLeave, onDragOver, onDrop, ...restProps } = props;

    if (clickable) {
      return (
        <motion.div
          ref={ref}
          className={classes}
          whileHover={{ y: -2 }}
          whileTap={{ scale: 0.98 }}
          transition={{ duration: 0.15 }}
          {...restProps}
        >
          {children}
        </motion.div>
      );
    }

    return (
      <div
        ref={ref}
        className={classes}
        {...restProps}
      >
        {children}
      </div>
    );
  }
);

Card.displayName = 'Card';

// Card subcomponents
const CardHeader = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ children, className, ...props }, ref) => (
    <div ref={ref} className={clsx('mb-4', className)} {...props}>
      {children}
    </div>
  )
);

CardHeader.displayName = 'CardHeader';

const CardTitle = React.forwardRef<HTMLHeadingElement, React.HTMLAttributes<HTMLHeadingElement>>(
  ({ children, className, ...props }, ref) => (
    <h3 ref={ref} className={clsx('text-h4 text-primary font-semibold', className)} {...props}>
      {children}
    </h3>
  )
);

CardTitle.displayName = 'CardTitle';

const CardDescription = React.forwardRef<HTMLParagraphElement, React.HTMLAttributes<HTMLParagraphElement>>(
  ({ children, className, ...props }, ref) => (
    <p ref={ref} className={clsx('text-body text-secondary mt-1', className)} {...props}>
      {children}
    </p>
  )
);

CardDescription.displayName = 'CardDescription';

const CardContent = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ children, className, ...props }, ref) => (
    <div ref={ref} className={className} {...props}>
      {children}
    </div>
  )
);

CardContent.displayName = 'CardContent';

const CardFooter = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ children, className, ...props }, ref) => (
    <div ref={ref} className={clsx('mt-4 pt-4 border-t border-neutral-200', className)} {...props}>
      {children}
    </div>
  )
);

CardFooter.displayName = 'CardFooter';

export { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter };