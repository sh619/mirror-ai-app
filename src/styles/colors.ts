// Mirror AI - Updated Color System (Based on User Design)

export const Colors = {
  // Primary Colors (Your Design)
  primary: '#ec1380',
  backgroundLight: '#f8f6f7',
  backgroundDark: '#221019',

  // Your Glass Effects
  glassWhite: 'rgba(255, 255, 255, 0.05)',
  glassBorder: 'rgba(255, 255, 255, 0.1)',
  glassStrong: 'rgba(255, 255, 255, 0.2)',

  // Text Colors
  primaryText: '#ffffff',
  secondaryText: '#9ca3af',
  mutedText: 'rgba(255, 255, 255, 0.8)',

  // Status Colors
  success: '#22c55e',
  warning: '#f59e0b',
  error: '#ef4444',

  // Specific to your design
  scannerLine: 'rgba(236, 19, 128, 0.5)',
  scannerGlow: 'rgba(236, 19, 128, 0.4)',
  trackingPoint: '#ec1380',

  // Face analysis specific colors
  warm: {
    bg: 'rgba(217, 119, 6, 0.1)',
    border: 'rgba(217, 119, 6, 0.3)',
    text: '#fed7aa',
  },

  // Gradients
  primaryGradient: ['#ec1380', '#be185d'],
  backgroundGradient: ['#221019', '#1a0e14'],
  cardGradient: ['rgba(31, 41, 55, 0.8)', 'rgba(0, 0, 0, 0.8)'],
} as const;