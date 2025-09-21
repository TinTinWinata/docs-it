/**
 * Color Design Tokens
 * Based on story requirements and PRD specifications
 */

export const colors = {
  // Primary Colors
  primary: {
    50: '#E6F3FF',
    100: '#CCE7FF',
    200: '#99CFFF',
    300: '#66B7FF',
    400: '#339FFF',
    500: '#0066CC', // Primary brand color
    600: '#0052A3',
    700: '#003D7A',
    800: '#002952',
    900: '#001429',
  },

  // Neutral Colors (White theme focused)
  neutral: {
    0: '#FFFFFF',    // Pure white - Primary background
    50: '#FAFAFA',   // Off-white - Secondary background
    100: '#F5F5F5',  // Light gray
    200: '#E5E5E5',  // Borders/Dividers
    300: '#D4D4D4',  // Light borders
    400: '#A3A3A3',  // Placeholder text
    500: '#666666',  // Secondary text
    600: '#525252',  // Medium text
    700: '#404040',  // Dark text
    800: '#262626',  // Darker text
    900: '#1A1A1A',  // Primary text - Deep gray
  },

  // Semantic Colors
  semantic: {
    success: {
      50: '#ECFDF5',
      100: '#D1FAE5',
      200: '#A7F3D0',
      300: '#6EE7B7',
      400: '#34D399',
      500: '#00A854', // Success/Positive
      600: '#059669',
      700: '#047857',
      800: '#065F46',
      900: '#064E3B',
    },
    warning: {
      50: '#FFFBEB',
      100: '#FEF3C7',
      200: '#FDE68A',
      300: '#FCD34D',
      400: '#FBBF24',
      500: '#FF9500', // Warning/Attention
      600: '#D97706',
      700: '#B45309',
      800: '#92400E',
      900: '#78350F',
    },
    error: {
      50: '#FEF2F2',
      100: '#FEE2E2',
      200: '#FECACA',
      300: '#FCA5A5',
      400: '#F87171',
      500: '#EF4444',
      600: '#DC2626',
      700: '#B91C1C',
      800: '#991B1B',
      900: '#7F1D1D',
    },
  },

  // Special Effects
  glass: {
    backdrop: 'rgba(255, 255, 255, 0.1)',
    border: 'rgba(255, 255, 255, 0.2)',
    overlay: 'rgba(255, 255, 255, 0.8)',
  },

  // Focus and Interaction States
  focus: {
    ring: '#0066CC',
    ringOpacity: '0.3',
  },
} as const;

// Color aliases for easier usage
export const colorAliases = {
  background: {
    primary: colors.neutral[0],     // Pure white
    secondary: colors.neutral[50],  // Off-white
  },
  text: {
    primary: colors.neutral[900],   // Deep gray
    secondary: colors.neutral[500], // Medium gray
    muted: colors.neutral[400],     // Light gray
  },
  border: {
    light: colors.neutral[200],     // Light borders
    medium: colors.neutral[300],    // Medium borders
  },
  accent: colors.primary[500],      // Professional blue
} as const;

export type ColorScale = typeof colors;
export type ColorAlias = typeof colorAliases;