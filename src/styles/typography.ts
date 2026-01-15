// Mirror AI - Updated Typography System

export const Typography = {
  // Font Families (Updated to match your design)
  display: 'Space Grotesk', // Your primary font
  sans: 'SF Pro Display',

  // Font Sizes
  h1: 32,
  h2: 24,
  h3: 20,
  h4: 18,
  body: 16,
  caption: 14,
  small: 12,
  tiny: 10,

  // Font Weights
  weights: {
    light: '300',
    regular: '400',
    medium: '500',
    semiBold: '600',
    bold: '700',
  },

  // Line Heights
  lineHeights: {
    tight: 1.2,
    normal: 1.4,
    relaxed: 1.6,
  },

  // Text Styles (Based on your design)
  styles: {
    // Headers
    pageTitle: {
      fontFamily: 'Space Grotesk',
      fontSize: 18,
      fontWeight: '700',
      color: '#ffffff',
      letterSpacing: -0.5,
    },
    sectionTitle: {
      fontFamily: 'Space Grotesk',
      fontSize: 18,
      fontWeight: '700',
      color: '#ffffff',
      letterSpacing: -0.5,
    },
    cardTitle: {
      fontFamily: 'Space Grotesk',
      fontSize: 18,
      fontWeight: '700',
      color: '#ffffff',
    },

    // Body text
    body: {
      fontFamily: 'Space Grotesk',
      fontSize: 16,
      fontWeight: '400',
      color: '#ffffff',
    },
    bodySecondary: {
      fontFamily: 'Space Grotesk',
      fontSize: 14,
      fontWeight: '400',
      color: '#9ca3af',
    },

    // Labels and captions
    label: {
      fontFamily: 'Space Grotesk',
      fontSize: 12,
      fontWeight: '500',
      color: '#9ca3af',
      textTransform: 'uppercase',
      letterSpacing: 1.5,
    },
    caption: {
      fontFamily: 'Space Grotesk',
      fontSize: 12,
      fontWeight: '400',
      color: 'rgba(255, 255, 255, 0.8)',
    },

    // Special styles
    phaseLabel: {
      fontFamily: 'Space Grotesk',
      fontSize: 10,
      fontWeight: '700',
      color: '#ec1380',
      textTransform: 'uppercase',
      letterSpacing: 2,
    },
    statusLabel: {
      fontFamily: 'Space Grotesk',
      fontSize: 12,
      fontWeight: '700',
      color: '#ec1380',
      textTransform: 'uppercase',
      letterSpacing: 1.5,
    },

    // Buttons
    button: {
      fontFamily: 'Space Grotesk',
      fontSize: 18,
      fontWeight: '700',
      color: '#ffffff',
      letterSpacing: -0.2,
    },
    buttonSecondary: {
      fontFamily: 'Space Grotesk',
      fontSize: 16,
      fontWeight: '600',
      color: '#ffffff',
    },
  },
} as const;