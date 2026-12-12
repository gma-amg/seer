/**
 * Central design tokens for Seer.
 * Currently styled as a clean wireframe so a designer can reskin
 * the entire app from this single file without touching screen logic.
 */
export const tokens = {
  colors: {
    // Surfaces
    canvasOuter: '#E5E7EB', // Desktop backdrop around mobile frame
    background: '#FAFAFA',
    surface: '#FFFFFF',
    surfaceMuted: '#F3F4F6',

    // Borders
    border: '#E5E7EB',
    borderStrong: '#D1D5DB',

    // Text
    textPrimary: '#111827',
    textSecondary: '#4B5563',
    textMuted: '#9CA3AF',
    textOnAccent: '#FFFFFF',

    // Interactive / Accent (neutral wireframe black)
    accent: '#111827',
    accentSubtle: '#F3F4F6',

    // Feedback
    danger: '#B91C1C',
    dangerBg: '#FEF2F2',
    success: '#047857',
    successBg: '#ECFDF5',

    // Category tags (subtle wireframe differentiation)
    category: {
      recipe: { bg: '#FEF3C7', text: '#92400E', border: '#FDE68A' },
      course: { bg: '#DBEAFE', text: '#1E40AF', border: '#BFDBFE' },
      resource: { bg: '#E0F2FE', text: '#0369A1', border: '#BAE6FD' },
      place: { bg: '#D1FAE5', text: '#065F46', border: '#A7F3D0' },
      itinerary: { bg: '#EDE9FE', text: '#5B21B6', border: '#DDD6FE' },
      inspiration: { bg: '#FCE7F3', text: '#9D174D', border: '#FBCFE8' },
      other: { bg: '#F3F4F6', text: '#374151', border: '#D1D5DB' },
    },
  },

  spacing: {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 24,
    xxl: 32,
  },

  radius: {
    sm: 6,
    md: 10,
    lg: 14,
    pill: 999,
  },

  typography: {
    title: { fontSize: 22, fontWeight: '700' as const, lineHeight: 28 },
    heading: { fontSize: 16, fontWeight: '600' as const, lineHeight: 22 },
    body: { fontSize: 14, fontWeight: '400' as const, lineHeight: 20 },
    caption: { fontSize: 12, fontWeight: '500' as const, lineHeight: 16 },
    micro: { fontSize: 11, fontWeight: '600' as const, lineHeight: 14 },
  },

  layout: {
    mobileFrameMaxWidth: 430,
    tabBarHeight: 62,
  },
} as const;
