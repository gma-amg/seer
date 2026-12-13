/**
 * Central design tokens for Seer (design kit v2.1, soft white + riso prints).
 * Mirrors seer-design-kit/tokens.json so the whole app can be reskinned here.
 */
import { ReelCategory } from '@/types/reel';

const palette = {
  bg: '#FAFAF7',
  surface1: '#FFFFFF',
  surface2: '#F3F0EB',
  hairline: '#ECE8E2',
  glass: 'rgba(255,255,255,0.55)',
  glassNav: 'rgba(255,255,255,0.72)',
  ink: '#2B211D',
  muted: '#6E6259',
  placeholder: '#8A8079',
  tomato: '#D8452B',
  cobalt: '#2F4DB0',
  butter: '#F5CE5A',
  sky: '#A9D6DB',
  cocoa: '#5B2418',
  sage: '#6F9A6B',
  blush: '#F2A99B',
  cobaltTint: '#DCE3F5',
  butterTint: '#FBEDC0',
  processingWell: '#F7F5F1',
  mapStreet: '#F0ECE6',
  white: '#FFFFFF',
  backdrop: '#E9E6E1',
} as const;

export type CategoryKind = 'recipe' | 'place' | 'trip' | 'other';

export interface CategoryTheme {
  kind: CategoryKind;
  /** Line art / accent colour for this category. */
  accent: string;
  /** Text colour for category tags on white. */
  tagText: string;
  /** Border colour for category tags on white. */
  tagBorder: string;
  /** 5% tint used for image wells. */
  well: string;
  /** Folder back panel tint. */
  folderTint: string;
  /** Two glow colours behind frosted fronts. */
  glow: [string, string];
  /** Map pin ring colour. */
  ring: string;
  /** Small uppercase tag on save cards ("RECIPE · 20 MIN"). */
  pill: { bg: string; text: string };
  /** Compatibility aliases for badge/chip styling. */
  bg: string;
  text: string;
  border: string;
}

const rawCategoryTheme = {
  recipe: {
    kind: 'recipe' as const,
    accent: palette.tomato,
    tagText: '#B83A23',
    tagBorder: '#F2D3CB',
    well: '#FDF3F0',
    folderTint: '#F6E3DE',
    glow: [palette.blush, palette.butter] as [string, string],
    ring: palette.tomato,
    pill: { bg: '#FCE4E8', text: '#A3263A' },
  },
  place: {
    kind: 'place' as const,
    accent: palette.cobalt,
    tagText: palette.cobalt,
    tagBorder: '#D6DDF2',
    well: '#F1F4FB',
    folderTint: '#E3E8F6',
    glow: ['#8EA2E0', palette.sky] as [string, string],
    ring: palette.cobalt,
    pill: { bg: '#E3EEFB', text: palette.cobalt },
  },
  itinerary: {
    kind: 'trip' as const,
    accent: palette.tomato,
    tagText: palette.ink,
    tagBorder: '#EFE0A8',
    well: '#FEFAEE',
    folderTint: '#F8EDC9',
    glow: [palette.butter, palette.blush] as [string, string],
    ring: '#C9A227',
    pill: { bg: palette.butterTint, text: palette.cocoa },
  },
  course: {
    kind: 'other' as const,
    accent: palette.sage,
    tagText: palette.ink,
    tagBorder: '#CFE6E9',
    well: '#F2F8F9',
    folderTint: '#E2F0F1',
    glow: [palette.sky, '#B5D3A8'] as [string, string],
    ring: palette.sage,
    pill: { bg: '#E3EEDC', text: '#2E7D4F' },
  },
  resource: {
    kind: 'other' as const,
    accent: palette.cobalt,
    tagText: '#0369A1',
    tagBorder: '#BAE6FD',
    well: '#F0F9FF',
    folderTint: '#E0F2FE',
    glow: [palette.sky, '#8EA2E0'] as [string, string],
    ring: '#0369A1',
    pill: { bg: '#E0F2FE', text: '#0369A1' },
  },
  inspiration: {
    kind: 'other' as const,
    accent: palette.tomato,
    tagText: '#9D174D',
    tagBorder: '#FBCFE8',
    well: '#FDF2F8',
    folderTint: '#FCE7F3',
    glow: [palette.blush, palette.butter] as [string, string],
    ring: '#9D174D',
    pill: { bg: '#FCE7F3', text: '#9D174D' },
  },
  other: {
    kind: 'other' as const,
    accent: palette.muted,
    tagText: palette.ink,
    tagBorder: palette.hairline,
    well: palette.surface2,
    folderTint: palette.surface2,
    glow: [palette.surface2, palette.hairline] as [string, string],
    ring: palette.muted,
    pill: { bg: palette.surface2, text: palette.muted },
  },
};

const categoryTheme: Record<ReelCategory, CategoryTheme> = Object.fromEntries(
  Object.entries(rawCategoryTheme).map(([k, v]) => [
    k,
    { ...v, bg: v.pill.bg, text: v.tagText, border: v.tagBorder },
  ]),
) as Record<ReelCategory, CategoryTheme>;

export const fonts = {
  display: 'Fraunces_400Regular',
  displayItalic: 'Fraunces_400Regular_Italic',
  displayMedium: 'Fraunces_500Medium',
  displaySemiBold: 'Fraunces_600SemiBold',
  ui: 'DMSans_400Regular',
  uiMedium: 'DMSans_500Medium',
  uiBold: 'DMSans_700Bold',
  hand: 'CaveatBrush_400Regular',
} as const;

export const tokens = {
  colors: {
    ...palette,
    // Compatibility aliases mapped onto the Seer v2.1 design-kit palette
    canvasOuter: palette.backdrop,
    background: palette.bg,
    surface: palette.surface1,
    surfaceMuted: palette.surface2,
    border: palette.hairline,
    borderStrong: '#DCD6CE',
    textPrimary: palette.ink,
    textSecondary: palette.muted,
    textMuted: palette.placeholder,
    textOnAccent: palette.white,
    accent: palette.tomato,
    accentSubtle: palette.surface2,
    danger: palette.tomato,
    dangerBg: '#FDF3F0',
    success: '#2E7D4F',
    successBg: '#E3EEDC',
    category: categoryTheme,
  },

  fonts,

  spacing: {
    xxs: 4,
    xs: 8,
    sm: 12,
    md: 16,
    lg: 20,
    xl: 24,
    xxl: 32,
    section: 36,
    xxxl: 40,
  },

  /** Side margin for every screen. */
  screenMargin: 20,

  radius: {
    sm: 8,
    thumb: 10,
    md: 14,
    card: 20,
    lg: 24,
    pill: 999,
  },

  typography: {
    displayXL: {
      fontFamily: fonts.display,
      fontSize: 34,
      lineHeight: 38,
      letterSpacing: -0.85,
    },
    displayL: {
      fontFamily: fonts.display,
      fontSize: 28,
      lineHeight: 32,
      letterSpacing: -0.6,
    },
    section: {
      fontFamily: fonts.display,
      fontSize: 24,
      lineHeight: 28,
      letterSpacing: -0.48,
    },
    title: { fontFamily: fonts.display, fontSize: 18, lineHeight: 22 },
    heading: { fontFamily: fonts.displayMedium, fontSize: 17, lineHeight: 22 },
    body: { fontFamily: fonts.ui, fontSize: 16, lineHeight: 24 },
    bodyStrong: { fontFamily: fonts.uiBold, fontSize: 15, lineHeight: 21 },
    cardTitle: { fontFamily: fonts.uiMedium, fontSize: 14, lineHeight: 19 },
    small: { fontFamily: fonts.ui, fontSize: 14, lineHeight: 20 },
    smallMedium: { fontFamily: fonts.uiMedium, fontSize: 14, lineHeight: 20 },
    helper: { fontFamily: fonts.ui, fontSize: 13, lineHeight: 18 },
    caption: { fontFamily: fonts.ui, fontSize: 12, lineHeight: 16 },
    captionMedium: { fontFamily: fonts.uiMedium, fontSize: 12, lineHeight: 16 },
    micro: { fontFamily: fonts.uiMedium, fontSize: 11, lineHeight: 14 },
    tag: { fontFamily: fonts.uiMedium, fontSize: 11, lineHeight: 14 },
    hand: { fontFamily: fonts.hand, fontSize: 21, lineHeight: 24 },
  },

  shadow: {
    soft: '0px 10px 30px rgba(43,33,29,0.05)',
    folder: '0px 12px 28px rgba(43,33,29,0.06)',
    thumb: '0px 4px 12px rgba(43,33,29,0.08)',
    nav: '0px 16px 36px rgba(43,33,29,0.10)',
    cta: '0px 8px 18px rgba(216,69,43,0.28)',
  },

  motion: {
    fast: 150,
    base: 250,
    celebrate: 600,
    /** Soft spring for pieces dropping into place (≈250 ms settle). */
    drop: { damping: 14, stiffness: 170, mass: 0.9 },
  },

  size: {
    buttonHeight: 52,
    touchMin: 44,
    navHeight: 64,
    icon: 21,
  },

  blur: {
    glass: 14,
    nav: 18,
    glow: 22,
  },

  /** Riso-print illustration system (components/ui/Riso.tsx). */
  riso: {
    tiles: {
      pasta: '#F6A6B8',
      coffee: '#9CC7F0',
      torii: '#F5CE5A',
      plant: '#CFE3C8',
      greens: '#C9B8F0',
      pot: '#F5CE5A',
      bowl: '#A9D6DB',
      cake: '#F6A6B8',
      burger: '#9CC7F0',
      plate: '#CFE3C8',
      books: '#FBD3A5',
      laptop: '#9CC7F0',
      bed: '#C9B8F0',
      suitcase: '#A9D6DB',
      skyline: '#F6A6B8',
      palm: '#9CC7F0',
      mic: '#C9B8F0',
      salad: '#F5CE5A',
      soup: '#A9D6DB',
      pizza: '#9CC7F0',
      sushi: '#F6A6B8',
      taco: '#FBD3A5',
      pancakes: '#9CC7F0',
      egg: '#F6A6B8',
      bread: '#CFE3C8',
      drink: '#FBEDC0',
      cookie: '#A9D6DB',
      seafood: '#FBD3A5',
      pending: '#ECE8E2',
    },
    inks: {
      red: '#D8452B',
      deepRed: '#B8331F',
      yellow: '#F5CE5A',
      mustard: '#D9A21E',
      green: '#2E7D4F',
      leaf: '#3E9A5E',
      blue: '#2F4DB0',
      brown: '#6B3B22',
      paper: '#FFF6E8',
      cocoa: '#5B2418',
      clay: '#C8553D',
    },
    printRadius: 10,
  },

  collage: {
    stickyNote: '#F7D774',
    stickyInk: '#5B2418',
    ticket: '#D8452B',
  },

  /** Papercut map (home "Your world" card). */
  map: {
    paper: '#F4F1EC',
    creek: '#9DB3EA',
    tagInk: '#2B211D',
  },

  layout: {
    mobileFrameWidth: 390,
    mobileFrameMaxHeight: 860,
    /** Space to leave at the bottom of scroll views for the floating nav. */
    navClearance: 120,
  },
} as const;

export function getCategoryTheme(category: ReelCategory): CategoryTheme {
  return categoryTheme[category];
}
