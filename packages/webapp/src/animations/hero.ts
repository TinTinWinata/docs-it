/**
 * Hero Section Animation Variants
 * Performance-optimized animations for 60fps hero section
 */

import { Variants } from 'framer-motion';

// Hero container variants with stagger
export const heroContainerVariants: Variants = {
  initial: {},
  animate: {
    transition: {
      staggerChildren: 0.15,
      delayChildren: 0.2,
    },
  },
};

// Hero headline animation
export const heroHeadlineVariants: Variants = {
  initial: {
    opacity: 0,
    y: 30,
    scale: 0.98,
  },
  animate: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.8,
      ease: [0.25, 0.46, 0.45, 0.94],
      type: 'spring',
      stiffness: 100,
      damping: 15,
    },
  },
};

// Sub-headline animation
export const heroSubheadlineVariants: Variants = {
  initial: {
    opacity: 0,
    y: 20,
  },
  animate: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.6,
      ease: [0.25, 0.46, 0.45, 0.94],
    },
  },
};

// CTA buttons animation
export const heroCTAVariants: Variants = {
  initial: {
    opacity: 0,
    y: 20,
    scale: 0.95,
  },
  animate: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.5,
      ease: [0.25, 0.46, 0.45, 0.94],
    },
  },
};

// Product mockup animation
export const heroMockupVariants: Variants = {
  initial: {
    opacity: 0,
    y: 40,
    scale: 0.95,
    rotateX: 15,
  },
  animate: {
    opacity: 1,
    y: 0,
    scale: 1,
    rotateX: 0,
    transition: {
      duration: 1,
      ease: [0.25, 0.46, 0.45, 0.94],
      type: 'spring',
      stiffness: 100,
      damping: 20,
    },
  },
};

// Floating animation for mockup
export const heroFloatingVariants: Variants = {
  animate: {
    y: [-5, 5, -5],
    transition: {
      duration: 4,
      repeat: Infinity,
      ease: 'easeInOut',
    },
  },
};

// Background elements animation
export const heroBackgroundVariants: Variants = {
  initial: {
    opacity: 0,
    scale: 0.8,
  },
  animate: {
    opacity: 1,
    scale: 1,
    transition: {
      duration: 1.5,
      ease: 'easeOut',
    },
  },
};

// Scroll indicator animation
export const scrollIndicatorVariants: Variants = {
  initial: {
    opacity: 0,
    y: 10,
  },
  animate: {
    opacity: 1,
    y: 0,
    transition: {
      delay: 1.5,
      duration: 0.5,
    },
  },
};

// Scroll indicator bounce animation
export const scrollBounceVariants: Variants = {
  animate: {
    y: [0, 10, 0],
    transition: {
      duration: 2,
      repeat: Infinity,
      ease: 'easeInOut',
    },
  },
};

// Text reveal animation for individual words
export const textRevealVariants: Variants = {
  initial: {
    y: '100%',
    opacity: 0,
  },
  animate: {
    y: '0%',
    opacity: 1,
    transition: {
      duration: 0.6,
      ease: [0.25, 0.46, 0.45, 0.94],
    },
  },
};

// Button hover animations
export const buttonHoverVariants = {
  hover: {
    scale: 1.05,
    y: -2,
    transition: {
      duration: 0.15,
      ease: 'easeOut',
    },
  },
  tap: {
    scale: 0.98,
    y: 0,
    transition: {
      duration: 0.1,
    },
  },
};

// Gradient background animation
export const gradientBackgroundVariants: Variants = {
  animate: {
    backgroundPosition: ['0% 50%', '100% 50%', '0% 50%'],
    transition: {
      duration: 8,
      repeat: Infinity,
      ease: 'linear',
    },
  },
};

// Particle system animation
export const particleVariants: Variants = {
  initial: {
    opacity: 0,
    scale: 0,
  },
  animate: {
    opacity: [0, 1, 0],
    scale: [0, 1, 0.8],
    y: [0, -100],
    transition: {
      duration: 3,
      repeat: Infinity,
      ease: 'easeOut',
    },
  },
};

// Performance-optimized spring configs
export const heroSpringConfig = {
  type: 'spring',
  stiffness: 100,
  damping: 15,
  mass: 1,
} as const;

export const heroFastSpringConfig = {
  type: 'spring',
  stiffness: 200,
  damping: 20,
  mass: 0.8,
} as const;