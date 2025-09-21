/**
 * Animation Hooks
 * Custom hooks for common animation patterns
 */

import { useAnimation, useInView } from 'framer-motion';
import { useEffect, useRef } from 'react';

/**
 * Hook for scroll-triggered animations
 */
export const useScrollAnimation = (threshold = 0.1) => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, amount: threshold });
  const controls = useAnimation();

  useEffect(() => {
    if (isInView) {
      controls.start('onscreen');
    }
  }, [isInView, controls]);

  return { ref, controls };
};

/**
 * Hook for staggered animations
 */
export const useStaggerAnimation = (delay = 0.1) => {
  const controls = useAnimation();

  const startAnimation = () => {
    controls.start((i: number) => ({
      opacity: 1,
      y: 0,
      transition: { delay: i * delay },
    }));
  };

  return { controls, startAnimation };
};

/**
 * Hook for reduced motion preferences
 */
export const useReducedMotion = () => {
  const prefersReducedMotion =
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false;

  return prefersReducedMotion;
};

/**
 * Hook for conditional animations based on reduced motion preference
 */
export const useConditionalAnimation = (animation: Record<string, unknown>) => {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return {};
  }

  return animation;
};