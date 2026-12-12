import { Platform } from 'react-native';
import Constants from 'expo-constants';
import {
  AIReelInsights,
  ExtractedInsights,
  ExtractedMenuItem,
  ExtractedPromo,
  GooglePlaceData,
  OrianeComment,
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
  profilePictureUrl: string | null;
  profileVerified: boolean;
  profileFollowersCount: number | null;
  durationSeconds: number | null;
  title: string | null;
  caption: string | null;
  thumbnailMediaUrl: string | null;
  publishedAt: string | null;
  viewsCount: number | null;
  likesCount: number | null;
  commentsCount: number | null;
  hashtags: string[];
  mentions: string[];
  transcript: string | null;
  onScreenText: string[];
  visualTags: string[];
  locationName: string | null;
  locationCity: string | null;
  locationCompleteAddress: string | null;
  latitude?: number;
  longitude?: number;
  popularComments?: OrianeComment[];
  frames?: string[];
  aiInsights?: AIReelInsights | null;
  googlePlace?: GooglePlaceData | null;
}

function classifyFromOriane(data: OrianeApiPayload): ReelCategory {
  if (
    data.aiInsights?.category &&
    [
      'recipe',
      'course',
      'resource',
      'place',
      'itinerary',
      'inspiration',
      'other',
    ].includes(data.aiInsights.category)
  ) {
    return data.aiInsights.category;
  }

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

  const score: Record<Exclude<ReelCategory, 'other'>, number> = {
    recipe: 0,
    course: 0,
    resource: 0,
    place: 0,
    itinerary: 0,
    inspiration: 0,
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
  const resourceWords = [
    'book',
    'books',
    'booktok',
    'reading list',
    'must read',
    'podcast',
    'podcasts',
    'episode',
    'youtube',
    'youtuber',
    'substack',
    'newsletter',
    'essay',
    'article',
    'audiobook',
    'documentary',
  ];
  const inspirationWords = [
    'motivation',
    'motivational',
    'mindset',
    'discipline',
    'quote',
    'quotes',
    'running',
    'runner',
    'marathon',
    'workout',
    'gym',
    'fitness',
    'hustle',
    'grind',
    'consistency',
    'keep going',
    'never give up',
    'self improvement',
    'selfimprovement',
    'daily reminder',
    'affirmation',
    'gratitude',
    'inspire',
    'inspiration',
    'habits',
    'morning routine',
    'growth',
    'focus',
    'believe in yourself',
  ];

  const hasWord = (word: string) =>
    new RegExp(
      `(^|[^a-z0-9])${word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}([^a-z0-9]|$)`,
      'i',
    ).test(corpus);

  for (const w of recipeWords) if (hasWord(w)) score.recipe += 2;
  for (const w of courseWords) if (hasWord(w)) score.course += 2;
  for (const w of resourceWords) if (hasWord(w)) score.resource += 2;
  for (const w of itineraryWords) if (hasWord(w)) score.itinerary += 2;
  for (const w of placeWords) if (hasWord(w)) score.place += 2;
  for (const w of inspirationWords) if (hasWord(w)) score.inspiration += 2;
  if (data.locationName || data.locationCity) score.place += 2;
  if (data.googlePlace) score.place += 2;

  const ranked = (
    Object.entries(score) as [Exclude<ReelCategory, 'other'>, number][]
  ).sort((a, b) => b[1] - a[1]);

  if (ranked[0][1] > 0) return ranked[0][0];
  return 'other';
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

function extractInsightsFromOriane(data: OrianeApiPayload): ExtractedInsights {
  const rawText = [
    data.caption ?? '',
    data.transcript ?? '',
    ...data.onScreenText,
  ].join('\n');

  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  // 1. Promos, discounts & coupon codes
  const promos: ExtractedPromo[] = [];
  const seenPromos = new Set<string>();
  const promoPattern =
    /(\b\d{1,3}%\s*off\b|\bpromo(?:tion)?\b|\bcoupon\b|\bvoucher\b|\bdiscount\b|\b1[\s-]*for[\s-]*1\b|\bbogo\b|\bfree\b.*\b(?:delivery|drink|dessert|entry|trial)\b|\buse\s+code\b)/i;
  const codePattern =
    /(?:use\s+code|promo\s*code|coupon\s*code|code\s*[:\-])\s*["'`]?([A-Z0-9_-]{3,20})["'`]?/i;
  const windowPattern =
    /\b(?:from\s+\d{1,2}\s*(?:to|-|–)\s*\d{1,2}\s+[A-Za-z]{3,9}|\d{1,2}\s+[A-Za-z]{3,9}\s*(?:to|-|–)\s*\d{1,2}\s+[A-Za-z]{3,9}|until\s+[A-Za-z0-9\s]{3,20}|valid\s+(?:until|till|through)\s+[A-Za-z0-9\s]{3,20})\b/i;

  for (const line of lines) {
    if (!promoPattern.test(line)) continue;
    const cleaned = line
      .replace(/^[\p{Extended_Pictographic}\uFE0F\u200D\s•\-–—]+/gu, '')
      .replace(/[\p{Extended_Pictographic}\uFE0F\u200D\s]+$/gu, '')
      .trim();
    if (!cleaned || cleaned.length < 6) continue;
    const key = cleaned.toLowerCase();
    if (seenPromos.has(key)) continue;
    seenPromos.add(key);

    const codeMatch = cleaned.match(codePattern);
    const windowMatch = cleaned.match(windowPattern);
    promos.push({
      summary: cleaned,
      code: codeMatch ? codeMatch[1].toUpperCase() : undefined,
      validWindow: windowMatch ? windowMatch[0].trim() : undefined,
    });
    if (promos.length >= 3) break;
  }

  // 2. Menu items & dish prices (e.g. "Guizhou Sour Soup Fish – $39.90", "Mandi - AED 45")
  const menuItems: ExtractedMenuItem[] = [];
  const priceLinePattern =
    /^(.{2,60}?)\s*[–—\-:|]\s*((?:AED|USD|SGD|EUR|GBP|SAR|QAR|DHS?|\$|£|€)\s?\d+(?:[.,]\d{1,2})?(?:\s*(?:AED|SGD|USD|DHS?))?)$/i;
  for (const line of lines) {
    const cleaned = line
      .replace(/^[\p{Extended_Pictographic}\uFE0F\u200D\s•*]+/gu, '')
      .trim();
    const match = cleaned.match(priceLinePattern);
    if (!match) continue;
    const name = match[1].trim();
    const priceLabel = match[2].trim();
    if (name.length >= 2 && !name.startsWith('#')) {
      menuItems.push({ name, priceLabel });
    }
    if (menuItems.length >= 10) break;
  }

  // 3. Opening hours
  const openingHours: string[] = [];
  const hoursPattern =
    /\b\d{1,2}(?::\d{2})?\s*(?:am|pm)\s*(?:–|—|-|to)\s*\d{1,2}(?::\d{2})?\s*(?:am|pm)\b/i;
  for (const line of lines) {
    if (hoursPattern.test(line)) {
      const cleaned = line
        .replace(/^[\p{Extended_Pictographic}\uFE0F\u200D\s]+/gu, '')
        .trim();
      if (cleaned) openingHours.push(cleaned);
      if (openingHours.length >= 2) break;
    }
  }

  // 4. Transit (MRT / Metro / Station)
  let transit: string | undefined;
  for (const line of lines) {
    if (/\b(?:mrt|metro|station|tram|bus\s+stop)\b/i.test(line)) {
      transit = line
        .replace(/^[\p{Extended_Pictographic}\uFE0F\u200D\s]+/gu, '')
        .trim();
      break;
    }
  }

  // 5. Exact address (line with 📍 + street/unit/number/comma)
  let exactAddress: string | undefined;
  const addressCue =
    /\b(?:street|st|road|rd|ave|avenue|blvd|boulevard|mall|tower|plaza|lane|drive|way|singapore|dubai|abu\s+dhabi)\b/i;
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    if (line.includes('📍')) {
      const cleaned = line.replace(/📍/g, '').trim();
      const next = lines[i + 1];
      if (next && /\d/.test(next) && addressCue.test(next)) {
        exactAddress = `${cleaned} · ${next.trim()}`;
      } else if (
        cleaned &&
        ((/\d/.test(cleaned) && addressCue.test(cleaned)) || cleaned.includes(','))
      ) {
        exactAddress = cleaned;
      }
      break;
    }
  }

  // 6. Tagged brands / mentioned accounts
  const taggedSet = new Set<string>();
  for (const handle of [...(data.mentions ?? []), ...(data.visualTags ?? [])]) {
    const clean = handle.trim();
    if (clean.startsWith('@') && clean.toLowerCase() !== data.profileHandle.toLowerCase()) {
      taggedSet.add(clean);
    }
  }

  return {
    promos,
    menuItems,
    openingHours,
    transit,
    exactAddress,
    taggedBrands: Array.from(taggedSet).slice(0, 6),
  };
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

  const extracted = extractInsightsFromOriane(data);

  const orianeData: OrianeMetadata = {
    orianeId: data.orianeId,
    source: data.source,
    platformId: data.platformId,
    platformType: data.platformType,
    profileDisplayName: data.profileDisplayName,
    profilePictureUrl: data.profilePictureUrl ?? null,
    profileVerified: Boolean(data.profileVerified),
    profileFollowersCount: data.profileFollowersCount,
    durationSeconds: data.durationSeconds ?? null,
    caption: data.caption,
    thumbnailMediaUrl: data.thumbnailMediaUrl,
    publishedAt: data.publishedAt,
    viewsCount: data.viewsCount,
    likesCount: data.likesCount,
    commentsCount: data.commentsCount,
    hashtags: data.hashtags,
    mentions: data.mentions ?? [],
    transcript: data.transcript,
    onScreenText: data.onScreenText,
    visualTags: data.visualTags,
    locationName: data.locationName,
    locationCity: data.locationCity,
    locationCompleteAddress: data.locationCompleteAddress,
    popularComments: data.popularComments ?? [],
    frames: data.frames ?? [],
    extracted:
      data.aiInsights?.menuItems &&
      data.aiInsights.menuItems.length > 0 &&
      extracted.menuItems.length === 0
        ? { ...extracted, menuItems: data.aiInsights.menuItems }
        : extracted,
    aiInsights: data.aiInsights ?? null,
    googlePlace: data.googlePlace
      ? {
          ...data.googlePlace,
          photos: (data.googlePlace.photos ?? []).map(resolveProxyAssetUrl),
        }
      : null,
  };

  if (category === 'inspiration') {
    const quoteCandidate =
      data.aiInsights?.quote ||
      data.onScreenText.find((t) => t.trim().length > 10) ||
      (data.transcript && data.transcript.length <= 220
        ? data.transcript.trim()
        : null) ||
      (data.caption || '')
        .split('\n')
        .map((l) => l.trim())
        .find((l) => l.length > 12 && !l.startsWith('#')) ||
      undefined;
    const theme =
      data.aiInsights?.theme ||
      (data.hashtags[0] ? `#${data.hashtags[0].replace(/^#/, '')}` : 'Mindset & Inspiration');
    const takeaways =
      data.aiInsights?.takeaways && data.aiInsights.takeaways.length > 0
        ? data.aiInsights.takeaways
        : [summary];
    return {
      id,
      title: data.aiInsights?.title || title,
      summary: data.aiInsights?.summary || summary,
      category: 'inspiration',
      platform: data.platform,
      creatorHandle: data.profileHandle,
      sourceUrl: url,
      savedAt,
      orianeIndexed: true,
      highlightMeta: `Inspiration · ${theme}`,
      orianeData,
      details: {
        kind: 'inspiration',
        quote: quoteCandidate,
        theme,
        takeaways,
        tags: data.hashtags.slice(0, 6),
      },
    };
  }

  if (category === 'other') {
    const keyPoints =
      data.aiInsights?.takeaways && data.aiInsights.takeaways.length > 0
        ? data.aiInsights.takeaways
        : data.onScreenText.length > 0
          ? data.onScreenText.slice(0, 4)
          : [summary];
    return {
      id,
      title: data.aiInsights?.title || title,
      summary: data.aiInsights?.summary || summary,
      category: 'other',
      platform: data.platform,
      creatorHandle: data.profileHandle,
      sourceUrl: url,
      savedAt,
      orianeIndexed: true,
      highlightMeta: 'Oriane Live · General',
      orianeData,
      details: {
        kind: 'other',
        keyPoints,
        tags: data.hashtags.slice(0, 6),
      },
    };
  }

  if (category === 'recipe') {
    const ai = data.aiInsights;
    const aiIngredients = (ai?.ingredients ?? []).map((ing) => {
      const baseAed =
        typeof ing.estimatedAed === 'number' && ing.estimatedAed > 0
          ? Math.round(ing.estimatedAed * 10) / 10
          : 8;
      return {
        name: ing.name,
        quantity: ing.quantity || '1 unit',
        estimatedAed: baseAed,
        deliveryLinks: [
          {
            app: 'Talabat' as const,
            estimatedAed: baseAed,
            url: `https://www.talabat.com/uae/search?q=${encodeURIComponent(ing.name)}`,
          },
          {
            app: 'Noon Minutes' as const,
            estimatedAed: Math.max(1, Math.round((baseAed - 0.5) * 10) / 10),
            url: `https://www.noon.com/uae-en/search/?q=${encodeURIComponent(ing.name)}`,
          },
          {
            app: 'Instashop' as const,
            estimatedAed: Math.round((baseAed + 1) * 10) / 10,
            url: `https://instashop.com/en-ae/search?q=${encodeURIComponent(ing.name)}`,
          },
          {
            app: 'Careem Quik' as const,
            estimatedAed: Math.round((baseAed + 0.5) * 10) / 10,
            url: `https://www.careem.com/en-ae/?q=${encodeURIComponent(ing.name)}`,
          },
        ],
      };
    });
    const estimatedTotalAed = Math.round(
      aiIngredients.reduce((acc, i) => acc + i.estimatedAed, 0),
    );
    const lines = (data.caption || '')
      .split('\n')
      .map((l) => l.trim())
      .filter((l) => l.length > 2 && !l.startsWith('#'))
      .slice(0, 5);
    const steps =
      ai?.steps && ai.steps.length > 0
        ? ai.steps
        : lines.length > 0
          ? lines
          : [summary];
    return {
      id,
      title: ai?.title || title,
      summary: ai?.summary || summary,
      category,
      platform: data.platform,
      creatorHandle: data.profileHandle,
      sourceUrl: url,
      savedAt,
      orianeIndexed: true,
      highlightMeta:
        aiIngredients.length > 0
          ? `${aiIngredients.length} ingredients · ~AED ${estimatedTotalAed}`
          : `Oriane Live · Recipe`,
      orianeData,
      details: {
        kind: 'recipe',
        prepMinutes: 20,
        servings: 2,
        estimatedTotalAed,
        ingredients: aiIngredients,
        steps,
      },
    };
  }

  if (category === 'course') {
    const ai = data.aiInsights;
    const aiCourses = (ai?.courses ?? []).map((c, idx) => ({
      id: `ai-course-${Date.now()}-${idx}`,
      title: c.title,
      provider: c.provider || 'Online',
      audience: 'Self-paced learners',
      duration: c.duration || 'Self-paced',
      costLabel: c.costLabel || 'Check link',
      url: `https://www.google.com/search?q=${encodeURIComponent(`${c.title} ${c.provider || ''} course`)}`,
    }));
    const takeaways =
      ai?.takeaways && ai.takeaways.length > 0 ? ai.takeaways : [summary];
    return {
      id,
      title: ai?.title || title,
      summary: ai?.summary || summary,
      category,
      platform: data.platform,
      creatorHandle: data.profileHandle,
      sourceUrl: url,
      savedAt,
      orianeIndexed: true,
      highlightMeta:
        aiCourses.length > 0
          ? `${aiCourses.length} course${aiCourses.length === 1 ? '' : 's'} extracted`
          : `Oriane Live · Courses`,
      orianeData,
      details: {
        kind: 'course',
        topic: ai?.theme || data.hashtags[0] || 'Skills & Courses',
        courses: aiCourses,
        keyTakeaways: takeaways,
      },
    };
  }

  if (category === 'resource') {
    const ai = data.aiInsights;
    const corpus = `${title} ${summary} ${data.caption || ''} ${data.transcript || ''}`.toLowerCase();
    const inferredType =
      ai?.resourceType ||
      (corpus.includes('substack') || corpus.includes('newsletter')
        ? 'substack'
        : corpus.includes('podcast') || corpus.includes('episode')
          ? 'podcast'
          : corpus.includes('youtube') || corpus.includes('video')
            ? 'youtube'
            : corpus.includes('book') || corpus.includes('read')
              ? 'book'
              : 'article');
    const aiResources = (ai?.resources ?? []).map((r, idx) => {
      const mType = r.mediaType || inferredType;
      const fallbackUrl =
        mType === 'youtube'
          ? `https://www.youtube.com/results?search_query=${encodeURIComponent(r.title)}`
          : mType === 'substack'
            ? `https://substack.com/search/${encodeURIComponent(r.title)}`
            : mType === 'podcast'
              ? `https://open.spotify.com/search/${encodeURIComponent(r.title)}`
              : `https://www.google.com/search?q=${encodeURIComponent(`${r.title} ${r.creator || ''} ${mType}`)}`;
      return {
        id: `ai-res-${Date.now()}-${idx}`,
        title: r.title,
        creator: r.creator || data.profileHandle,
        mediaType: mType,
        note: r.note || undefined,
        url: r.url || fallbackUrl,
      };
    });
    const takeaways =
      ai?.takeaways && ai.takeaways.length > 0 ? ai.takeaways : [summary];
    const typeLabel =
      inferredType === 'youtube'
        ? 'YouTube'
        : inferredType === 'substack'
          ? 'Substack'
          : inferredType.charAt(0).toUpperCase() + inferredType.slice(1);
    return {
      id,
      title: ai?.title || title,
      summary: ai?.summary || summary,
      category: 'resource',
      platform: data.platform,
      creatorHandle: data.profileHandle,
      sourceUrl: url,
      savedAt,
      orianeIndexed: true,
      highlightMeta:
        aiResources.length > 0
          ? `${typeLabel} · ${aiResources.length} saved`
          : `${typeLabel} · Resource`,
      orianeData,
      details: {
        kind: 'resource',
        mediaType: inferredType,
        topic: ai?.theme || data.hashtags[0] || 'Saved Resource',
        resources: aiResources,
        keyTakeaways: takeaways,
        tags: data.hashtags.slice(0, 6),
      },
    };
  }

  if (category === 'itinerary') {
    const ai = data.aiInsights;
    const destination = data.locationCity || data.locationName || 'Travel Plan';
    const aiStops = (ai?.stops ?? []).map((s, idx) => ({
      id: `stop-${Date.now()}-${idx}`,
      day: typeof s.day === 'number' && s.day > 0 ? s.day : 1,
      timeSlot: s.timeSlot || `Stop ${idx + 1}`,
      title: s.title,
      area: s.area || destination,
      note: s.note || '',
      estimatedAed: 0,
      latitude: idx === 0 ? data.latitude : undefined,
      longitude: idx === 0 ? data.longitude : undefined,
    }));
    const stops =
      aiStops.length > 0
        ? aiStops
        : [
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
          ];
    const daysCount = Math.max(1, ...stops.map((s) => s.day));
    return {
      id,
      title: ai?.title || title,
      summary: ai?.summary || summary,
      category,
      platform: data.platform,
      creatorHandle: data.profileHandle,
      sourceUrl: url,
      savedAt,
      orianeIndexed: true,
      highlightMeta: `${daysCount}d · ${stops.length} stop${stops.length === 1 ? '' : 's'} · ${destination}`,
      orianeData,
      details: {
        kind: 'itinerary',
        destination,
        daysCount,
        estimatedBudgetAed: 0,
        stops,
      },
    };
  }

  const lower = `${title} ${summary}`.toLowerCase();
  const placeKind: PlaceKind =
    lower.includes('hotel') || lower.includes('resort') || lower.includes('stay')
      ? 'hotel'
      : 'restaurant';
  const gp = data.googlePlace;
  const placeName = gp?.name || data.locationName || title;
  const city = data.locationCity || 'Dubai';
  const area = gp?.formattedAddress || data.locationCompleteAddress || city;
  const placeLat = gp?.latitude ?? data.latitude;
  const placeLng = gp?.longitude ?? data.longitude;
  const mapsUrl =
    gp?.googleMapsUrl ||
    `https://maps.google.com/?q=${encodeURIComponent(`${placeName} ${city}`)}`;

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
    highlightMeta: gp?.rating
      ? `★ ${gp.rating.toFixed(1)} · ${gp.priceLevel || (placeKind === 'hotel' ? 'Hotel' : 'Place')}`
      : `Oriane Live · ${placeKind === 'hotel' ? 'Hotel' : 'Restaurant'}`,
    orianeData,
    details: {
      kind: 'place',
      placeKind,
      placeName,
      area,
      city,
      latitude: placeLat,
      longitude: placeLng,
      googleMapsUrl: mapsUrl,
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

export function getApiBaseUrl(): string {
  const configured = process.env.EXPO_PUBLIC_API_BASE_URL?.trim();
  if (configured) {
    return configured.replace(/\/+$/, '');
  }
  if (Platform.OS === 'web') {
    return '';
  }
  const hostUri = Constants.expoConfig?.hostUri;
  if (hostUri) {
    const host = hostUri.split(':')[0];
    if (host) {
      return `http://${host}:8081`;
    }
  }
  return 'http://localhost:8081';
}

function resolveProxyAssetUrl(url: string): string {
  if (!url.startsWith('/')) return url;
  const base = getApiBaseUrl();
  return base ? `${base}${url}` : url;
}

function getOrianeApiUrl(): string {
  return `${getApiBaseUrl()}/api/oriane/reel`;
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

  if (input.category === 'resource') {
    return {
      id,
      title: cleanTitle,
      summary: cleanNotes,
      category: 'resource',
      platform: input.platform,
      creatorHandle: '@saved-link',
      sourceUrl: input.url,
      savedAt,
      orianeIndexed: false,
      highlightMeta: 'Article · Manual resource',
      details: {
        kind: 'resource',
        mediaType: 'article',
        topic: cleanTitle,
        resources: [],
        keyTakeaways: [cleanNotes],
        tags: [],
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

  if (input.category === 'inspiration') {
    return {
      id,
      title: cleanTitle,
      summary: cleanNotes,
      category: 'inspiration',
      platform: input.platform,
      creatorHandle: '@saved-link',
      sourceUrl: input.url,
      savedAt,
      orianeIndexed: false,
      highlightMeta: 'Inspiration · Manual note',
      details: {
        kind: 'inspiration',
        quote: cleanNotes,
        theme: 'Mindset & Inspiration',
        takeaways: [cleanNotes],
        tags: [],
      },
    };
  }

  if (input.category === 'other') {
    return {
      id,
      title: cleanTitle,
      summary: cleanNotes,
      category: 'other',
      platform: input.platform,
      creatorHandle: '@saved-link',
      sourceUrl: input.url,
      savedAt,
      orianeIndexed: false,
      highlightMeta: 'General · Manual note',
      details: {
        kind: 'other',
        keyPoints: [cleanNotes],
        tags: [],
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
