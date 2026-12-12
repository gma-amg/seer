/** Seer design kit v2 (soft white), shared by native and web. */
export const tokens = {
  colors: {
    // Surfaces
    canvasOuter: '#F3F0EB',
    background: '#FAFAF7',
    surface: '#FFFFFF',
    surfaceMuted: '#F3F0EB',

    // Borders
    border: '#ECE8E2',
    borderStrong: '#ECE8E2',

    // Text
    textPrimary: '#2B211D',
    textSecondary: '#6E6259',
    textMuted: '#6E6259',
    textOnAccent: '#FFFFFF',

    accent: '#D8452B',
    accentSubtle: '#F6E3DE',
    link: '#2F4DB0',
    glass: 'rgba(255,255,255,0.55)',
    glassNav: 'rgba(255,255,255,0.92)',
    butter: '#FBEDC0',

    // Feedback
    danger: '#D8452B',
    dangerBg: '#F6E3DE',
    success: '#6F9A6B',
    successBg: '#E2F0F1',

    // Folder tints and single-colour line art from the supplied kit.
    category: {
      recipe: {
        bg: '#F6E3DE',
        text: '#D8452B',
        border: '#F2A99B',
        glow: '#F2A99B',
        glow2: '#F5CE5A',
      },
      place: {
        bg: '#E3E8F6',
        text: '#2F4DB0',
        border: '#DCE3F5',
        glow: '#8EA2E0',
        glow2: '#A9D6DB',
      },
      itinerary: {
        bg: '#F8EDC9',
        text: '#D8452B',
        border: '#FBEDC0',
        glow: '#F5CE5A',
        glow2: '#F2A99B',
      },
      course: {
        bg: '#E2F0F1',
        text: '#6F9A6B',
        border: '#B5D3A8',
        glow: '#A9D6DB',
        glow2: '#B5D3A8',
      },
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
    sm: 10,
    md: 20,
    lg: 24,
    pill: 999,
  },

  fonts: {
    display: 'Fraunces',
    brand: 'FrauncesBrand',
    body: 'DMSans',
    medium: 'DMSansMedium',
    bold: 'DMSansBold',
    hand: 'CaveatBrush',
  },
  typography: {
    title: {
      fontFamily: 'Fraunces',
      fontSize: 34,
      fontWeight: '400' as const,
      lineHeight: 38,
      letterSpacing: -0.85,
    },
    section: {
      fontFamily: 'Fraunces',
      fontSize: 24,
      fontWeight: '400' as const,
      lineHeight: 28,
      letterSpacing: -0.48,
    },
    heading: {
      fontFamily: 'Fraunces',
      fontSize: 18,
      fontWeight: '400' as const,
      lineHeight: 22,
    },
    body: {
      fontFamily: 'DMSans',
      fontSize: 16,
      fontWeight: '400' as const,
      lineHeight: 24,
    },
    cardTitle: { fontFamily: 'DMSansMedium', fontSize: 14, lineHeight: 19 },
    caption: {
      fontFamily: 'DMSans',
      fontSize: 12,
      fontWeight: '400' as const,
      lineHeight: 16,
    },
    small: { fontFamily: 'DMSans', fontSize: 14, lineHeight: 20 },
    micro: {
      fontFamily: 'DMSansMedium',
      fontSize: 11,
      fontWeight: '500' as const,
      lineHeight: 14,
    },
  },

  layout: {
    mobileFrameMaxWidth: 430,
    tabBarHeight: 64,
    scrollBottom: 120,
  },
} as const;
