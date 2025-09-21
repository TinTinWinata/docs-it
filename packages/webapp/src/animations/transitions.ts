/**
 * Framer Motion Transition Configurations
 * Predefined transition settings for consistent timing
 */

import { Transition } from 'framer-motion';

// Basic transitions
export const transitions = {
  fast: {
    duration: 0.15,
    ease: 'easeOut',
  } as Transition,

  normal: {
    duration: 0.3,
    ease: 'easeOut',
  } as Transition,

  slow: {
    duration: 0.5,
    ease: 'easeOut',
  } as Transition,

  // Spring transitions
  spring: {
    type: 'spring',
    stiffness: 300,
    damping: 30,
  } as Transition,

  bouncy: {
    type: 'spring',
    stiffness: 400,
    damping: 25,
    bounce: 0.4,
  } as Transition,

  smooth: {
    type: 'spring',
    stiffness: 300,
    damping: 35,
    mass: 1,
  } as Transition,

  // Easing transitions
  easeIn: {
    duration: 0.3,
    ease: [0.4, 0, 1, 1],
  } as Transition,

  easeOut: {
    duration: 0.3,
    ease: [0, 0, 0.2, 1],
  } as Transition,

  easeInOut: {
    duration: 0.3,
    ease: [0.4, 0, 0.2, 1],
  } as Transition,

  // Custom easing
  anticipate: {
    duration: 0.5,
    ease: [0.175, 0.885, 0.32, 1.275],
  } as Transition,

  // Stagger transitions
  stagger: {
    staggerChildren: 0.1,
    delayChildren: 0.1,
  } as Transition,

  staggerFast: {
    staggerChildren: 0.05,
    delayChildren: 0.05,
  } as Transition,
} as const;

// Page transition configurations
export const pageTransition = {
  type: 'tween',
  ease: 'anticipate',
  duration: 0.3,
} as Transition;

// Modal transition configurations
export const modalTransition = {
  type: 'spring',
  stiffness: 300,
  damping: 30,
} as Transition;

// Hover transition configurations
export const hoverTransition = {
  duration: 0.15,
  ease: 'easeOut',
} as Transition;