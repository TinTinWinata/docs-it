/**
 * Animation Design Tokens
 * Timing functions and durations for consistent animations
 */

// Animation durations
export const durations = {
  fastest: '100ms',
  fast: '200ms',
  normal: '300ms',
  slow: '500ms',
  slower: '700ms',
  slowest: '1000ms',
} as const;

// Easing functions
export const easings = {
  linear: 'linear',
  easeIn: 'cubic-bezier(0.4, 0, 1, 1)',
  easeOut: 'cubic-bezier(0, 0, 0.2, 1)',
  easeInOut: 'cubic-bezier(0.4, 0, 0.2, 1)',

  // Custom easings for smooth animations
  smooth: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)',
  bounce: 'cubic-bezier(0.68, -0.55, 0.265, 1.55)',
  anticipate: 'cubic-bezier(0.175, 0.885, 0.32, 1.275)',
} as const;

// Common animation configurations
export const animations = {
  // Fade animations
  fadeIn: {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0 },
    transition: { duration: durations.normal, ease: easings.easeOut },
  },

  // Slide animations
  slideUp: {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -20 },
    transition: { duration: durations.normal, ease: easings.easeOut },
  },

  slideDown: {
    initial: { opacity: 0, y: -20 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: 20 },
    transition: { duration: durations.normal, ease: easings.easeOut },
  },

  slideLeft: {
    initial: { opacity: 0, x: 20 },
    animate: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: -20 },
    transition: { duration: durations.normal, ease: easings.easeOut },
  },

  slideRight: {
    initial: { opacity: 0, x: -20 },
    animate: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: 20 },
    transition: { duration: durations.normal, ease: easings.easeOut },
  },

  // Scale animations
  scaleIn: {
    initial: { opacity: 0, scale: 0.95 },
    animate: { opacity: 1, scale: 1 },
    exit: { opacity: 0, scale: 0.95 },
    transition: { duration: durations.fast, ease: easings.easeOut },
  },

  // Hover animations
  hoverLift: {
    whileHover: { y: -2, transition: { duration: durations.fast } },
    whileTap: { scale: 0.98 },
  },

  hoverScale: {
    whileHover: { scale: 1.05, transition: { duration: durations.fast } },
    whileTap: { scale: 0.95 },
  },

  // Loading animations
  spin: {
    animate: { rotate: 360 },
    transition: { duration: durations.slowest, repeat: Infinity, ease: easings.linear },
  },

  pulse: {
    animate: { opacity: [1, 0.5, 1] },
    transition: { duration: durations.slow, repeat: Infinity, ease: easings.easeInOut },
  },
} as const;

export type Duration = typeof durations;
export type Easing = typeof easings;
export type Animation = typeof animations;