/**
 * Problem/Solution Section Animation Variants
 * Scroll-triggered animations for engagement
 */

import { Variants } from 'framer-motion';

// Container variants for staggered children
export const problemSolutionContainerVariants: Variants = {
  initial: {},
  animate: {
    transition: {
      staggerChildren: 0.15,
      delayChildren: 0.2,
    },
  },
};

// Problem item animation
export const problemItemVariants: Variants = {
  initial: {
    opacity: 0,
    y: 30,
    scale: 0.95,
  },
  animate: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.6,
      ease: [0.25, 0.46, 0.45, 0.94],
    },
  },
};

// Solution reveal animation
export const solutionRevealVariants: Variants = {
  initial: {
    opacity: 0,
    x: 50,
  },
  animate: {
    opacity: 1,
    x: 0,
    transition: {
      duration: 0.8,
      ease: 'easeOut',
    },
  },
};

// Statistics counter animation
export const statsCounterVariants: Variants = {
  initial: {
    opacity: 0,
    scale: 0.8,
  },
  animate: {
    opacity: 1,
    scale: 1,
    transition: {
      duration: 0.5,
      ease: 'easeOut',
    },
  },
};

// Comparison slide animation
export const comparisonSlideVariants: Variants = {
  initial: {
    opacity: 0,
    y: 40,
  },
  animate: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.7,
      ease: [0.25, 0.46, 0.45, 0.94],
    },
  },
};

// Pain point icon animation
export const painPointIconVariants: Variants = {
  initial: {
    opacity: 0,
    rotate: -10,
    scale: 0.8,
  },
  animate: {
    opacity: 1,
    rotate: 0,
    scale: 1,
    transition: {
      duration: 0.5,
      ease: 'easeOut',
    },
  },
  hover: {
    scale: 1.1,
    rotate: 5,
    transition: {
      duration: 0.2,
      ease: 'easeOut',
    },
  },
};

// Visual hierarchy reveal
export const hierarchyRevealVariants: Variants = {
  initial: {
    opacity: 0,
    y: 20,
  },
  animate: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.6,
      ease: 'easeOut',
    },
  },
};

// Data visualization animation
export const dataVizVariants: Variants = {
  initial: {
    pathLength: 0,
    opacity: 0,
  },
  animate: {
    pathLength: 1,
    opacity: 1,
    transition: {
      duration: 2,
      ease: 'easeInOut',
    },
  },
};

// Progress bar animation
export const progressBarVariants: Variants = {
  initial: {
    width: '0%',
  },
  animate: (percentage: number) => ({
    width: `${percentage}%`,
    transition: {
      duration: 1.5,
      ease: 'easeOut',
      delay: 0.3,
    },
  }),
};

// Floating animation for visual interest
export const floatingVariants: Variants = {
  animate: {
    y: [-5, 5, -5],
    transition: {
      duration: 3,
      repeat: Infinity,
      ease: 'easeInOut',
    },
  },
};

// Pulse animation for emphasis
export const pulseEmphasisVariants: Variants = {
  animate: {
    scale: [1, 1.05, 1],
    transition: {
      duration: 2,
      repeat: Infinity,
      ease: 'easeInOut',
    },
  },
};

// Parallax scroll effect
export const parallaxVariants: Variants = {
  initial: {
    y: 0,
  },
  animate: (scrollY: number) => ({
    y: scrollY * 0.5,
    transition: {
      duration: 0,
    },
  }),
};

// Before/after transition
export const beforeAfterVariants: Variants = {
  before: {
    x: 0,
    opacity: 1,
    transition: {
      duration: 0.5,
      ease: 'easeInOut',
    },
  },
  after: {
    x: '-100%',
    opacity: 0,
    transition: {
      duration: 0.5,
      ease: 'easeInOut',
    },
  },
};

// Scroll indicator animation
export const scrollIndicatorVariants: Variants = {
  animate: {
    y: [0, 10, 0],
    opacity: [0.5, 1, 0.5],
    transition: {
      duration: 2,
      repeat: Infinity,
      ease: 'easeInOut',
    },
  },
};

// Section reveal animation
export const sectionRevealVariants: Variants = {
  initial: {
    opacity: 0,
    y: 50,
  },
  animate: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.8,
      ease: [0.25, 0.46, 0.45, 0.94],
    },
  },
};

// Mobile-optimized variants
export const mobileOptimizedVariants: Variants = {
  initial: {
    opacity: 0,
    y: 20,
  },
  animate: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.5,
      ease: 'easeOut',
    },
  },
};

// Interactive hover for comparison elements
export const comparisonHoverVariants = {
  hover: {
    scale: 1.02,
    boxShadow: '0 10px 40px rgba(0, 0, 0, 0.1)',
    transition: {
      duration: 0.3,
      ease: 'easeOut',
    },
  },
  tap: {
    scale: 0.98,
    transition: {
      duration: 0.1,
    },
  },
};

// Staggered reveal for multiple items
export const staggeredRevealVariants: Variants = {
  animate: {
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.2,
    },
  },
};

// Performance-optimized scroll animations
export const scrollOptimizedVariants = {
  // Use transform for better performance
  slideUp: {
    transform: 'translateY(0)',
    opacity: 1,
    transition: {
      duration: 0.6,
      ease: 'easeOut',
    },
  },
  slideDown: {
    transform: 'translateY(50px)',
    opacity: 0,
    transition: {
      duration: 0.6,
      ease: 'easeIn',
    },
  },
  fadeIn: {
    opacity: 1,
    transition: {
      duration: 0.5,
      ease: 'easeOut',
    },
  },
  fadeOut: {
    opacity: 0,
    transition: {
      duration: 0.5,
      ease: 'easeIn',
    },
  },
} as const;