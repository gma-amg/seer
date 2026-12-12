import { Platform } from 'react-native';
import Constants from 'expo-constants';
import {
  OrianeMetadata,
  PlaceKind,
  ReelCategory,
  ReelItem,
  ReelPlatform,
} from '@/types/reel';

export type PipelineStep = 'oriane' | 'classify' | 'enrich' | 'done';

export interface SampleReelOption {
  label: string;
  badge: string;
  url: string;
}

export const SAMPLE_DEMO_URLS: SampleReelOption[] = [
  {
    label: 'Bakerist UAE — Dubai Restaurant (Live Oriane)',
    badge: 'Live Place',
    url: 'https://www.instagram.com/reel/Dgzcz48tFUn/',
  },
  {
    label: 'Jolly Chili Food Opening (Live Oriane)',
    badge: 'Live Food',
    url: 'https://www.instagram.com/reel/Dgzys_FSm9J/',
  },
  {
    label: 'Thailand Tour & Day Trip (Live Oriane)',
    badge: 'Live Trip',
    url: 'https://www.instagram.com/reel/DgzWjImAa0q/',
  },
  {
    label: 'Video w/ On-Screen Text (Live Oriane)',
    badge: 'Live OCR',
    url: 'https://www.instagram.com/reel/Dg0We6VANAt/',
  },
  {
    label: 'Unavailable / Private Reel (Fallback)',
    badge: 'Fallback',
    url: 'https://www.instagram.com/reel/C9brandNewPrivate00/',
  },
];

export function detectPlatform(rawUrl: string): ReelPlatform | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;
  let parsed: URL;
  try {
    parsed = new URL(
      /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`,
    );
  } catch {
    return null;
  }
  const host = parsed.hostname.toLowerCase().replace(/^www\./, '');
  if (
    host === 'instagram.com' ||
    host === 'instagr.am' ||
    host.endsWith('.instagram.com')
  ) {
    return 'instagram';
  }
  if (host === 'tiktok.com' || host.endsWith('.tiktok.com')) {
    return 'tiktok';
  }
  return null;
}

export function extractReelIdentifier(
  rawUrl: string,
): { platform: ReelPlatform; platformId: string; url: string } | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;
  let parsed: URL;
  try {
    parsed = new URL(
      /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`,
    );
  } catch {
    return null;
  }
  const host = parsed.hostname.toLowerCase().replace(/^www\./, '');
  const segments = parsed.pathname.split('/').filter(Boolean);

  if (
    host === 'instagram.com' ||
    host === 'instagr.am' ||
    host.endsWith('.instagram.com')
  ) {
    const typeIdx = segments.findIndex((s) =>
      ['reel', 'reels', 'p', 'tv'].includes(s.toLowerCase()),
    );
    if (typeIdx !== -1 && segments[typeIdx + 1]) {
      return {
        platform: 'instagram',
        platformId: segments[typeIdx + 1],
        url: parsed.toString(),
      };
    }
    const shareIdx = segments.findIndex((s) => s.toLowerCase() === 'share');
    if (shareIdx !== -1 && segments[shareIdx + 1]) {
      return {
        platform: 'instagram',
        platformId: segments[shareIdx + 2] || segments[shareIdx + 1],
        url: parsed.toString(),
      };
    }
    return null;
  }

  if (host === 'tiktok.com' || host.endsWith('.tiktok.com')) {
    const videoIdx = segments.findIndex((s) =>
      ['video', 'photo', 'v'].includes(s.toLowerCase()),
    );
    if (videoIdx !== -1 && segments[videoIdx + 1]) {
      return {
        platform: 'tiktok',
        platformId: segments[videoIdx + 1],
        url: parsed.toString(),
      };
    }
    if ((host === 'vm.tiktok.com' || host === 'vt.tiktok.com') && segments[0]) {
      return {
        platform: 'tiktok',
        platformId: segments[0],
        url: parsed.toString(),
      };
    }
    if (segments[0]?.toLowerCase() === 't' && segments[1]) {
      return {
        platform: 'tiktok',
        platformId: segments[1],
        url: parsed.toString(),
      };
    }
    return null;
  }

  return null;
}

export function validateReelUrl(
  rawUrl: string,
):
  | { valid: true; platform: ReelPlatform; platformId: string; url: string }
  | { valid: false; error: string } {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return { valid: false, error: 'Paste an Instagram or TikTok reel link.' };
  }
  const extracted = extractReelIdentifier(trimmed);
  if (!extracted) {
    return {
      valid: false,
      error:
        'Paste a specific Instagram reel/post/share link or TikTok video link.',
    };
  }
  return {
    valid: true,
    platform: extracted.platform,
    platformId: extracted.platformId,
    url: extracted.url,
  };
}

interface OrianeApiPayload {
  orianeId: string | null;
  source: 'oriane_search' | 'oriane_acquire';
  platform: ReelPlatform;
  platformId: string;
  platformType: string | null;
  profileHandle: string;
  profileDisplayName: string | null;
  profileFollowersCount: number | null;
  title: string | null;
  caption: string | null;
  thumbnailMediaUrl: string | null;
  publishedAt: string | null;
  viewsCount: number | null;
  likesCount: number | null;
  commentsCount: number | null;
  hashtags: string[];
  transcript: string | null;
  onScreenText: string[];
  visualTags: string[];
  locationName: string | null;
  locationCity: string | null;
  locationCompleteAddress: string | null;
  latitude?: number;
  longitude?: number;
}

function classifyFromOriane(data: OrianeApiPayload): ReelCategory {
  const corpus = [
    data.title ?? '',
    data.caption ?? '',
    data.transcript ?? '',
    ...data.onScreenText,
    ...data.hashtags,
    ...data.visualTags,
    data.locationName ?? '',
  ]
    .join(' ')
    .toLowerCase();

  const score = {
    recipe: 0,
    course: 0,
    place: 0,
    itinerary: 0,
  };

  const recipeWords = [
    'recipe',
    'ingredients',
    'tablespoon',
    'tbsp',
    'tsp',
    'bake',
    'cook',
    'simmer',
    'saute',
    'preheat',
    'pasta',
    'salad',
    'homemade',
    'meal prep',
  ];
  const courseWords = [
    'course',
    'certificate',
    'certification',
    'coursera',
    'udemy',
    'bootcamp',
    'tutorial',
    'learn ',
    'skill',
    'roadmap',
    'free guide',
    'workshop',
  ];
  const itineraryWords = [
    'itinerary',
    'day trip',
    'day 1',
    'day 2',
    'weekend guide',
    'travel tour',
    'tour planner',
    'things to do',
    'spots to visit',
    'bucket list',
    'road trip',
  ];
  const placeWords = [
    'restaurant',
    'cafe',
    'bistro',
    'hotel',
    'resort',
    'staycation',
    'wheretoeat',
    'menu',
    'brunch',
    'dinner',
    'coffee',
    'opening',
    'dubairestaurant',
    'bakery',
    'rooftop',
  ];

  const hasWord = (word: string) =>
    new RegExp(
      `(^|[^a-z0-9])${word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}([^a-z0-9]|$)`,
      'i',
    ).test(corpus);

  for (const w of recipeWords) if (hasWord(w)) score.recipe += 2;
  for (const w of courseWords) if (hasWord(w)) score.course += 2;
  for (const w of itineraryWords) if (hasWord(w)) score.itinerary += 2;
  for (const w of placeWords) if (hasWord(w)) score.place += 2;
  if (data.locationName || data.locationCity) score.place += 2;

  const ranked = (
    Object.entries(score) as [ReelCategory, number][]
  ).sort((a, b) => b[1] - a[1]);

  if (ranked[0][1] > 0) return ranked[0][0];
  return 'place';
}

function buildTitleFromOriane(data: OrianeApiPayload): string {
  if (data.title && data.title.trim()) return data.title.trim();
  const firstLine = (data.caption || '')
    .split('\n')
    .map((l) => l.trim())
    .find((l) => l.length > 0);
  if (firstLine) {
    return firstLine.length > 72 ? `${firstLine.slice(0, 69)}...` : firstLine;
  }
  if (data.onScreenText[0]) {
    const clean = data.onScreenText[0].replace(/\s+/g, ' ').trim();
    return clean.length > 72 ? `${clean.slice(0, 69)}...` : clean;
  }
  return `Reel by ${data.profileHandle}`;
}

function buildSummaryFromOriane(data: OrianeApiPayload): string {
  const raw = (data.caption || data.transcript || data.onScreenText.join(' · ') || '')
    .replace(/\s+/g, ' ')
    .trim();
  if (!raw) return `Fetched live from Oriane (${data.profileHandle}).`;
  return raw.length > 150 ? `${raw.slice(0, 147)}...` : raw;
}

function buildReelFromOriane(
  data: OrianeApiPayload,
  url: string,
): ReelItem {
  const category = classifyFromOriane(data);
  const title = buildTitleFromOriane(data);
  const summary = buildSummaryFromOriane(data);
  const id = `reel-oriane-${Date.now()}`;
  const savedAt = new Date().toISOString();

  const orianeData: OrianeMetadata = {
    orianeId: data.orianeId,
    source: data.source,
    platformId: data.platformId,
    platformType: data.platformType,
    profileDisplayName: data.profileDisplayName,
    profileFollowersCount: data.profileFollowersCount,
    caption: data.caption,
    thumbnailMediaUrl: data.thumbnailMediaUrl,
    publishedAt: data.publishedAt,
    viewsCount: data.viewsCount,
    likesCount: data.likesCount,
    commentsCount: data.commentsCount,
    hashtags: data.hashtags,
    transcript: data.transcript,
    onScreenText: data.onScreenText,
    visualTags: data.visualTags,
    locationName: data.locationName,
    locationCity: data.locationCity,
    locationCompleteAddress: data.locationCompleteAddress,
  };

  if (category === 'recipe') {
    const lines = (data.caption || '')
      .split('\n')
      .map((l) => l.trim())
      .filter((l) => l.length > 2 && !l.startsWith('#'))
      .slice(0, 5);
    return {
      id,
      title,
      summary,
      category,
      platform: data.platform,
      creatorHandle: data.profileHandle,
      sourceUrl: url,
      savedAt,
      orianeIndexed: true,
      highlightMeta: `Oriane Live · Recipe`,
      orianeData,
      details: {
        kind: 'recipe',
        prepMinutes: 20,
        servings: 2,
        estimatedTotalAed: 0,
        ingredients: [],
        steps: lines.length > 0 ? lines : [summary],
      },
    };
  }

  if (category === 'course') {
    return {
      id,
      title,
      summary,
      category,
      platform: data.platform,
      creatorHandle: data.profileHandle,
      sourceUrl: url,
      savedAt,
      orianeIndexed: true,
      highlightMeta: `Oriane Live · Courses`,
      orianeData,
      details: {
        kind: 'course',
        topic: data.hashtags[0] || 'Skills & Courses',
        courses: [],
        keyTakeaways: [summary],
      },
    };
  }

  if (category === 'itinerary') {
    const destination = data.locationCity || data.locationName || 'Travel Plan';
    return {
      id,
      title,
      summary,
      category,
      platform: data.platform,
      creatorHandle: data.profileHandle,
      sourceUrl: url,
      savedAt,
      orianeIndexed: true,
      highlightMeta: `Oriane Live · ${destination}`,
      orianeData,
      details: {
        kind: 'itinerary',
        destination,
        daysCount: 1,
        estimatedBudgetAed: 0,
        stops: [
          {
            id: `stop-${Date.now()}`,
            day: 1,
            timeSlot: 'Stop 1',
            title: data.locationName || title,
            area: data.locationCity || 'Extracted from reel',
            note: summary,
            estimatedAed: 0,
            latitude: data.latitude,
            longitude: data.longitude,
          },
        ],
      },
    };
  }

  const lower = `${title} ${summary}`.toLowerCase();
  const placeKind: PlaceKind =
    lower.includes('hotel') || lower.includes('resort') || lower.includes('stay')
      ? 'hotel'
      : 'restaurant';
  const placeName = data.locationName || title;
  const city = data.locationCity || 'Dubai';
  const area = data.locationCompleteAddress || city;

  return {
    id,
    title,
    summary,
    category: 'place',
    platform: data.platform,
    creatorHandle: data.profileHandle,
    sourceUrl: url,
    savedAt,
    orianeIndexed: true,
    highlightMeta: `Oriane Live · ${placeKind === 'hotel' ? 'Hotel' : 'Restaurant'}`,
    orianeData,
    details: {
      kind: 'place',
      placeKind,
      placeName,
      area,
      city,
      latitude: data.latitude,
      longitude: data.longitude,
      googleMapsUrl: `https://maps.google.com/?q=${encodeURIComponent(
        `${placeName} ${city}`,
      )}`,
    },
  };
}

export type ProcessReelResult =
  | { ok: true; reel: ReelItem }
  | {
      ok: false;
      reason: 'not_indexed' | 'error';
      platform: ReelPlatform;
      url: string;
      message?: string;
    };

function getOrianeApiUrl(): string {
  const configured = process.env.EXPO_PUBLIC_API_BASE_URL?.trim();
  if (configured) {
    return `${configured.replace(/\/+$/, '')}/api/oriane/reel`;
  }
  if (Platform.OS === 'web') {
    return '/api/oriane/reel';
  }
  const hostUri = Constants.expoConfig?.hostUri;
  if (hostUri) {
    const host = hostUri.split(':')[0];
    if (host) {
      return `http://${host}:8081/api/oriane/reel`;
    }
  }
  return 'http://localhost:8081/api/oriane/reel';
}

/**
 * Live Oriane -> Classifier -> Enrichment pipeline via server-side /api/oriane/reel proxy.
 */
export async function processReelUrl(
  url: string,
  platform: ReelPlatform,
  onStep: (step: PipelineStep) => void,
): Promise<ProcessReelResult> {
  onStep('oriane');

  try {
    const response = await fetch(getOrianeApiUrl(), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url }),
    });

    const payload = await response.json();

    if (!payload.ok) {
      if (payload.reason === 'not_indexed') {
        return {
          ok: false,
          reason: 'not_indexed',
          platform,
          url,
          message: payload.detail,
        };
      }
      return {
        ok: false,
        reason: 'error',
        platform,
        url,
        message: payload.message || payload.error || 'Oriane lookup failed.',
      };
    }

    onStep('classify');
    const reel = buildReelFromOriane(payload.data as OrianeApiPayload, url);

    onStep('enrich');
    onStep('done');
    return { ok: true, reel };
  } catch (err) {
    return {
      ok: false,
      reason: 'error',
      platform,
      url,
      message:
        err instanceof Error
          ? err.message
          : 'Could not reach the Oriane API proxy.',
    };
  }
}

export function createFallbackReel(input: {
  url: string;
  platform: ReelPlatform;
  category: ReelCategory;
  title: string;
  notes: string;
}): ReelItem {
  const id = `reel-fallback-${Date.now()}`;
  const savedAt = new Date().toISOString();
  const cleanTitle = input.title.trim() || 'Saved Reel';
  const cleanNotes =
    input.notes.trim() || 'Saved manually (not yet indexed in Oriane).';

  if (input.category === 'recipe') {
    return {
      id,
      title: cleanTitle,
      summary: cleanNotes,
      category: 'recipe',
      platform: input.platform,
      creatorHandle: '@saved-link',
      sourceUrl: input.url,
      savedAt,
      orianeIndexed: false,
      highlightMeta: 'Manual note · AED est. pending',
      details: {
        kind: 'recipe',
        prepMinutes: 20,
        servings: 2,
        estimatedTotalAed: 0,
        ingredients: [],
        steps: [cleanNotes],
      },
    };
  }

  if (input.category === 'course') {
    return {
      id,
      title: cleanTitle,
      summary: cleanNotes,
      category: 'course',
      platform: input.platform,
      creatorHandle: '@saved-link',
      sourceUrl: input.url,
      savedAt,
      orianeIndexed: false,
      highlightMeta: 'Manual course note',
      details: {
        kind: 'course',
        topic: cleanTitle,
        courses: [],
        keyTakeaways: [cleanNotes],
      },
    };
  }

  if (input.category === 'itinerary') {
    return {
      id,
      title: cleanTitle,
      summary: cleanNotes,
      category: 'itinerary',
      platform: input.platform,
      creatorHandle: '@saved-link',
      sourceUrl: input.url,
      savedAt,
      orianeIndexed: false,
      highlightMeta: '1 day · Manual itinerary',
      details: {
        kind: 'itinerary',
        destination: 'Dubai',
        daysCount: 1,
        estimatedBudgetAed: 0,
        stops: [
          {
            id: `stop-${Date.now()}`,
            day: 1,
            timeSlot: 'Flexible',
            title: cleanTitle,
            area: 'Dubai',
            note: cleanNotes,
            estimatedAed: 0,
          },
        ],
      },
    };
  }

  return {
    id,
    title: cleanTitle,
    summary: cleanNotes,
    category: 'place',
    platform: input.platform,
    creatorHandle: '@saved-link',
    sourceUrl: input.url,
    savedAt,
    orianeIndexed: false,
    highlightMeta: 'Place · Manual save',
    details: {
      kind: 'place',
      placeKind: 'restaurant',
      placeName: cleanTitle,
      area: 'Dubai',
      city: 'Dubai',
      googleMapsUrl: `https://maps.google.com/?q=${encodeURIComponent(cleanTitle + ' Dubai')}`,
    },
  };
}
