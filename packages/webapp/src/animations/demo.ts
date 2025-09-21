/**
 * Product Demo Animation Variants
 * Performance-optimized animations for product demonstration
 */

import { Variants } from 'framer-motion';

// Demo container variants
export const demoContainerVariants: Variants = {
  initial: {},
  animate: {
    transition: {
      staggerChildren: 0.2,
      delayChildren: 0.3,
    },
  },
};

// Demo step variants
export const demoStepVariants: Variants = {
  initial: {
    opacity: 0,
    scale: 0.95,
    y: 20,
  },
  animate: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: {
      duration: 0.6,
      ease: [0.25, 0.46, 0.45, 0.94],
    },
  },
  exit: {
    opacity: 0,
    scale: 0.95,
    y: -20,
    transition: {
      duration: 0.4,
      ease: 'easeInOut',
    },
  },
};

// Recording workflow animation
export const recordingStepVariants: Variants = {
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
  exit: {
    opacity: 0,
    x: -50,
    transition: {
      duration: 0.5,
      ease: 'easeIn',
    },
  },
};

// Browser interface animation
export const browserVariants: Variants = {
  initial: {
    opacity: 0,
    scale: 0.9,
    rotateX: 10,
  },
  animate: {
    opacity: 1,
    scale: 1,
    rotateX: 0,
    transition: {
      duration: 1,
      ease: [0.25, 0.46, 0.45, 0.94],
    },
  },
};

// Screenshot capture animation
export const screenshotVariants: Variants = {
  initial: {
    opacity: 0,
    scale: 0.8,
    rotate: -5,
  },
  animate: {
    opacity: 1,
    scale: 1,
    rotate: 0,
    transition: {
      duration: 0.5,
      ease: 'easeOut',
    },
  },
  capture: {
    scale: [1, 1.05, 1],
    transition: {
      duration: 0.3,
      ease: 'easeInOut',
    },
  },
};

// Progress indicator animation
export const progressVariants: Variants = {
  initial: {
    width: '0%',
  },
  animate: {
    width: '100%',
    transition: {
      duration: 2,
      ease: 'easeInOut',
    },
  },
};

// Before/after comparison variants
export const comparisonVariants: Variants = {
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

// Interactive element hover
export const interactiveHoverVariants = {
  hover: {
    scale: 1.05,
    boxShadow: '0 10px 30px rgba(0, 102, 204, 0.2)',
    transition: {
      duration: 0.2,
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

// Tooltip animation
export const tooltipVariants: Variants = {
  initial: {
    opacity: 0,
    scale: 0.8,
    y: 10,
  },
  animate: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: {
      duration: 0.3,
      ease: 'easeOut',
    },
  },
  exit: {
    opacity: 0,
    scale: 0.8,
    y: 10,
    transition: {
      duration: 0.2,
      ease: 'easeIn',
    },
  },
};

// Pulse animation for indicators
export const pulseVariants: Variants = {
  animate: {
    scale: [1, 1.2, 1],
    opacity: [0.7, 1, 0.7],
    transition: {
      duration: 2,
      repeat: Infinity,
      ease: 'easeInOut',
    },
  },
};

// Typing animation
export const typingVariants: Variants = {
  animate: {
    opacity: [0, 1, 0],
    transition: {
      duration: 1,
      repeat: Infinity,
      ease: 'easeInOut',
    },
  },
};

// Timeline scrubber animation
export const scrubberVariants: Variants = {
  initial: {
    x: 0,
  },
  animate: (progress: number) => ({
    x: `${progress}%`,
    transition: {
      duration: 0.2,
      ease: 'easeOut',
    },
  }),
};

// Demo controls animation
export const controlsVariants: Variants = {
  initial: {
    opacity: 0,
    y: 20,
  },
  animate: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.4,
      ease: 'easeOut',
    },
  },
  exit: {
    opacity: 0,
    y: 20,
    transition: {
      duration: 0.3,
      ease: 'easeIn',
    },
  },
};

// Loading state animation
export const loadingVariants: Variants = {
  animate: {
    rotate: 360,
    transition: {
      duration: 1,
      repeat: Infinity,
      ease: 'linear',
    },
  },
};

// Success state animation
export const successVariants: Variants = {
  initial: {
    scale: 0,
    opacity: 0,
  },
  animate: {
    scale: [0, 1.2, 1],
    opacity: 1,
    transition: {
      duration: 0.6,
      ease: 'easeOut',
    },
  },
};

// Camera movement animation
export const cameraVariants: Variants = {
  step1: {
    scale: 1,
    x: 0,
    y: 0,
    transition: {
      duration: 1,
      ease: 'easeInOut',
    },
  },
  step2: {
    scale: 1.1,
    x: -20,
    y: -10,
    transition: {
      duration: 1,
      ease: 'easeInOut',
    },
  },
  step3: {
    scale: 1.05,
    x: 20,
    y: -5,
    transition: {
      duration: 1,
      ease: 'easeInOut',
    },
  },
  step4: {
    scale: 1,
    x: 0,
    y: 0,
    transition: {
      duration: 1,
      ease: 'easeInOut',
    },
  },
};

// Stagger children for smooth reveals
export const staggerChildrenVariants: Variants = {
  animate: {
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.2,
    },
  },
};

// Performance optimized variants
export const performanceVariants = {
  // Use transform instead of changing layout properties
  slideIn: {
    transform: 'translateX(0)',
    opacity: 1,
    transition: {
      duration: 0.5,
      ease: 'easeOut',
    },
  },
  slideOut: {
    transform: 'translateX(-100%)',
    opacity: 0,
    transition: {
      duration: 0.5,
      ease: 'easeIn',
    },
  },
  // Use scale for size changes
  scaleIn: {
    transform: 'scale(1)',
    opacity: 1,
    transition: {
      duration: 0.3,
      ease: 'easeOut',
    },
  },
  scaleOut: {
    transform: 'scale(0.95)',
    opacity: 0,
    transition: {
      duration: 0.3,
      ease: 'easeIn',
    },
  },
} as const;