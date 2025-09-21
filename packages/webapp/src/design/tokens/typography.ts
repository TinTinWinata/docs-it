/**
 * Typography Design Tokens
 * Based on Bureau Grot + Inter typography requirements
 */

// Font families
export const fontFamilies = {
  serif: ['Bureau Grot', 'Georgia', 'Times New Roman', 'serif'],
  sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
  mono: ['JetBrains Mono', 'Menlo', 'Monaco', 'Consolas', 'Liberation Mono', 'Courier New', 'monospace'],
} as const;

// Font weights
export const fontWeights = {
  light: 300,
  regular: 400,
  medium: 500,
  semibold: 600,
  bold: 700,
  heavy: 800,
} as const;

// Font sizes with responsive scaling
export const fontSizes = {
  // Captions and small text
  xs: '0.75rem',    // 12px
  sm: '0.875rem',   // 14px

  // Body text
  base: '1rem',     // 16px
  lg: '1.125rem',   // 18px

  // Headings
  xl: '1.25rem',    // 20px
  '2xl': '1.5rem',  // 24px
  '3xl': '1.875rem', // 30px
  '4xl': '2.25rem', // 36px
  '5xl': '3rem',    // 48px
  '6xl': '3.75rem', // 60px
  '7xl': '4.5rem',  // 72px
} as const;

// Line heights
export const lineHeights = {
  none: '1',
  tight: '1.25',
  snug: '1.375',
  normal: '1.5',
  relaxed: '1.625',
  loose: '2',
} as const;

// Letter spacing
export const letterSpacing = {
  tighter: '-0.05em',
  tight: '-0.025em',
  normal: '0em',
  wide: '0.025em',
  wider: '0.05em',
  widest: '0.1em',
} as const;

// Typography hierarchy as defined in the story
export const typography = {
  // Hero titles - Bureau Grot, 48-64px, heavy weight
  hero: {
    fontFamily: fontFamilies.serif,
    fontSize: fontSizes['5xl'],
    fontWeight: fontWeights.heavy,
    lineHeight: lineHeights.tight,
    letterSpacing: letterSpacing.tight,
    // Responsive scaling
    '@media (min-width: 768px)': {
      fontSize: fontSizes['6xl'],
    },
    '@media (min-width: 1024px)': {
      fontSize: fontSizes['7xl'],
    },
  },

  // Section headers - Bureau Grot, 32-40px, medium weight
  heading1: {
    fontFamily: fontFamilies.serif,
    fontSize: fontSizes['3xl'],
    fontWeight: fontWeights.medium,
    lineHeight: lineHeights.tight,
    letterSpacing: letterSpacing.tight,
    '@media (min-width: 768px)': {
      fontSize: fontSizes['4xl'],
    },
  },

  // Subheadings - Bureau Grot, 24-28px, regular weight
  heading2: {
    fontFamily: fontFamilies.serif,
    fontSize: fontSizes['2xl'],
    fontWeight: fontWeights.regular,
    lineHeight: lineHeights.snug,
    letterSpacing: letterSpacing.normal,
  },

  heading3: {
    fontFamily: fontFamilies.serif,
    fontSize: fontSizes.xl,
    fontWeight: fontWeights.regular,
    lineHeight: lineHeights.snug,
    letterSpacing: letterSpacing.normal,
  },

  heading4: {
    fontFamily: fontFamilies.sans,
    fontSize: fontSizes.lg,
    fontWeight: fontWeights.semibold,
    lineHeight: lineHeights.normal,
    letterSpacing: letterSpacing.normal,
  },

  heading5: {
    fontFamily: fontFamilies.sans,
    fontSize: fontSizes.base,
    fontWeight: fontWeights.semibold,
    lineHeight: lineHeights.normal,
    letterSpacing: letterSpacing.normal,
  },

  heading6: {
    fontFamily: fontFamilies.sans,
    fontSize: fontSizes.sm,
    fontWeight: fontWeights.semibold,
    lineHeight: lineHeights.normal,
    letterSpacing: letterSpacing.wide,
  },

  // Body text - Inter, 16-18px, regular weight
  body: {
    fontFamily: fontFamilies.sans,
    fontSize: fontSizes.base,
    fontWeight: fontWeights.regular,
    lineHeight: lineHeights.relaxed,
    letterSpacing: letterSpacing.normal,
  },

  bodyLarge: {
    fontFamily: fontFamilies.sans,
    fontSize: fontSizes.lg,
    fontWeight: fontWeights.regular,
    lineHeight: lineHeights.relaxed,
    letterSpacing: letterSpacing.normal,
  },

  // UI labels - Inter, 14px, medium weight
  label: {
    fontFamily: fontFamilies.sans,
    fontSize: fontSizes.sm,
    fontWeight: fontWeights.medium,
    lineHeight: lineHeights.normal,
    letterSpacing: letterSpacing.normal,
  },

  // Captions - Inter, 12px, regular weight
  caption: {
    fontFamily: fontFamilies.sans,
    fontSize: fontSizes.xs,
    fontWeight: fontWeights.regular,
    lineHeight: lineHeights.normal,
    letterSpacing: letterSpacing.normal,
  },

  // Code and technical elements
  code: {
    fontFamily: fontFamilies.mono,
    fontSize: fontSizes.sm,
    fontWeight: fontWeights.regular,
    lineHeight: lineHeights.normal,
    letterSpacing: letterSpacing.normal,
  },
} as const;

export type Typography = typeof typography;
export type FontFamily = typeof fontFamilies;
export type FontWeight = typeof fontWeights;