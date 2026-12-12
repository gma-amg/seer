import { ReelCategory, ReelItem, ReelPlatform } from '@/types/reel';

export type PipelineStep = 'oriane' | 'classify' | 'enrich' | 'done';

export interface SampleReelOption {
  label: string;
  badge: string;
  url: string;
}

export const SAMPLE_DEMO_URLS: SampleReelOption[] = [
  {
    label: 'Matcha Tiramisu Recipe',
    badge: 'Recipe',
    url: 'https://www.instagram.com/reel/C9matchaTiramisuDXB/',
  },
  {
    label: 'UX & Figma Free Courses',
    badge: 'Courses',
    url: 'https://www.tiktok.com/@designpathuae/video/741002938471',
  },
  {
    label: '3Fils Harbour Restaurant',
    badge: 'Place',
    url: 'https://www.instagram.com/reel/C9threeFilsJumeirah/',
  },
  {
    label: 'Hatta Mountain Day Trip',
    badge: 'Itinerary',
    url: 'https://www.tiktok.com/@uaeroadtrips/video/741008812345',
  },
  {
    label: 'Brand-new Reel (Not Indexed)',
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
  if (host === 'instagram.com' || host === 'instagr.am' || host.endsWith('.instagram.com')) {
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

  if (host === 'instagram.com' || host === 'instagr.am' || host.endsWith('.instagram.com')) {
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
    return null;
  }

  if (host === 'tiktok.com' || host.endsWith('.tiktok.com')) {
    // Standard: /@handle/video/740192837465 or /@handle/photo/740192837465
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
    // Short links: vm.tiktok.com/<code>, vt.tiktok.com/<code>, tiktok.com/t/<code>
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
        'Paste a specific Instagram reel/post link (/reel/ or /p/) or TikTok video link (/video/).',
    };
  }
  return {
    valid: true,
    platform: extracted.platform,
    platformId: extracted.platformId,
    url: extracted.url,
  };
}

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export type ProcessReelResult =
  | { ok: true; reel: ReelItem }
  | {
      ok: false;
      reason: 'not_indexed';
      platform: ReelPlatform;
      url: string;
    };

/**
 * Simulated Oriane -> Classifier -> Enrichment pipeline.
 * Swap the body of each step with live Oriane REST API (`connect.oriane.xyz`)
 * + LLM extraction + Supabase insert without touching any screen UI.
 */
export async function processReelUrl(
  url: string,
  platform: ReelPlatform,
  onStep: (step: PipelineStep) => void,
): Promise<ProcessReelResult> {
  onStep('oriane');
  await delay(550);

  const lower = url.toLowerCase();
  if (lower.includes('brandnew') || lower.includes('private') || lower.includes('unindexed')) {
    return { ok: false, reason: 'not_indexed', platform, url };
  }

  onStep('classify');
  await delay(500);

  onStep('enrich');
  await delay(550);

  const id = `reel-${Date.now()}`;
  const savedAt = new Date().toISOString();

  if (lower.includes('matcha') || lower.includes('recipe') || lower.includes('cook')) {
    onStep('done');
    return {
      ok: true,
      reel: {
        id,
        title: 'No-Bake Matcha Tiramisu',
        summary:
          'Ceremonial matcha soaked ladyfingers layered with whipped mascarpone cream.',
        category: 'recipe',
        platform,
        creatorHandle: '@uaebakes',
        sourceUrl: url,
        savedAt,
        orianeIndexed: true,
        highlightMeta: '4 ingredients · ~AED 74',
        details: {
          kind: 'recipe',
          prepMinutes: 20,
          servings: 4,
          estimatedTotalAed: 74,
          ingredients: [
            {
              name: 'Mascarpone cheese',
              quantity: '250g',
              estimatedAed: 26,
              deliveryLinks: [
                {
                  app: 'Talabat',
                  estimatedAed: 26,
                  url: 'https://www.talabat.com/uae/search?q=mascarpone',
                },
                {
                  app: 'Instashop',
                  estimatedAed: 25,
                  url: 'https://instashop.com/en-ae/search?q=mascarpone',
                },
              ],
            },
            {
              name: 'Ladyfinger biscuits',
              quantity: '200g',
              estimatedAed: 14,
              deliveryLinks: [
                {
                  app: 'Noon Minutes',
                  estimatedAed: 14,
                  url: 'https://www.noon.com/uae-en/search/?q=ladyfingers',
                },
              ],
            },
            {
              name: 'Matcha powder',
              quantity: '2 tbsp',
              estimatedAed: 22,
              deliveryLinks: [
                {
                  app: 'Careem Quik',
                  estimatedAed: 22,
                  url: 'https://www.careem.com/',
                },
              ],
            },
            {
              name: 'Whipping cream',
              quantity: '200ml',
              estimatedAed: 12,
              deliveryLinks: [
                {
                  app: 'Noon Minutes',
                  estimatedAed: 12,
                  url: 'https://www.noon.com/uae-en/search/?q=whipping+cream',
                },
              ],
            },
          ],
          steps: [
            'Whisk matcha powder with warm water until smooth and frothy.',
            'Beat mascarpone, whipping cream, and sugar to soft peaks.',
            'Dip ladyfingers briefly in matcha and layer with cream.',
            'Chill 3 hours and dust with matcha before serving.',
          ],
        },
      },
    };
  }

  if (lower.includes('design') || lower.includes('course') || lower.includes('cert') || lower.includes('skill')) {
    onStep('done');
    return {
      ok: true,
      reel: {
        id,
        title: 'Free UX Design & Figma Starter Track',
        summary:
          'Curated beginner path covering Figma auto-layout, mobile wireframing, and UX case studies.',
        category: 'course',
        platform,
        creatorHandle: '@designpathuae',
        sourceUrl: url,
        savedAt,
        orianeIndexed: true,
        highlightMeta: '2 courses · Free – AED 145',
        details: {
          kind: 'course',
          topic: 'UI/UX & Product Design',
          courses: [
            {
              title: 'Figma for Beginners',
              provider: 'Figma Learn',
              audience: 'New designers & founders wireframing apps',
              duration: '3 hours',
              costLabel: 'Free',
              url: 'https://help.figma.com/hc/en-us/sections/4405269443991-Figma-for-beginners-tutorial-4-parts',
            },
            {
              title: 'Google UX Design Professional Certificate',
              provider: 'Coursera',
              audience: 'Career switchers building a full portfolio',
              duration: '6 months (flexible)',
              costLabel: '~AED 145/month',
              url: 'https://www.coursera.org/professional-certificates/google-ux-design',
            },
          ],
          keyTakeaways: [
            'Practice recreating 3 mobile app screens in Figma first.',
            'Focus on spacing systems and reusable tokens.',
          ],
        },
      },
    };
  }

  if (lower.includes('hatta') || lower.includes('roadtrip') || lower.includes('itinerary') || lower.includes('trip')) {
    onStep('done');
    return {
      ok: true,
      reel: {
        id,
        title: 'Hatta Mountain & Kayak Day Trip',
        summary:
          'Early drive from Dubai for Hatta Dam kayaking, Wadi Hub zipline, and sunset coffee.',
        category: 'itinerary',
        platform,
        creatorHandle: '@uaeroadtrips',
        sourceUrl: url,
        savedAt,
        orianeIndexed: true,
        highlightMeta: '1 day · 3 stops · ~AED 260',
        details: {
          kind: 'itinerary',
          destination: 'Hatta, UAE',
          daysCount: 1,
          estimatedBudgetAed: 260,
          stops: [
            {
              id: 'hatta-1',
              day: 1,
              timeSlot: '08:30 AM',
              title: 'Hatta Kayak at Hatta Dam',
              area: 'Hatta Dam',
              note: 'Single or double kayak rental on turquoise water',
              estimatedAed: 120,
              latitude: 24.7879,
              longitude: 56.1157,
            },
            {
              id: 'hatta-2',
              day: 1,
              timeSlot: '12:00 PM',
              title: 'Hatta Wadi Hub & Lunch',
              area: 'Hatta Wadi Hub',
              note: 'Mountain trails & food trucks',
              estimatedAed: 95,
              latitude: 24.8012,
              longitude: 56.1265,
            },
            {
              id: 'hatta-3',
              day: 1,
              timeSlot: '04:30 PM',
              title: 'Al Hajar Sunset Viewpoint Coffee',
              area: 'Hatta Heritage Area',
              note: 'Golden hour coffee before driving back',
              estimatedAed: 45,
              latitude: 24.8048,
              longitude: 56.1219,
            },
          ],
        },
      },
    };
  }

  // Default to a Place (Restaurant) reel so any pasted URL produces a rich card + Vault map pin
  onStep('done');
  return {
    ok: true,
    reel: {
      id,
      title: '3Fils — Jumeirah Fishing Harbour',
      summary:
        'Harbourside modern Asian dining known for indomie, wagyu overload, and dragon sushi.',
      category: 'place',
      platform,
      creatorHandle: '@dubaieatsguide',
      sourceUrl: url,
      savedAt,
      orianeIndexed: true,
      highlightMeta: 'Restaurant · ~AED 210/person',
      details: {
        kind: 'place',
        placeKind: 'restaurant',
        placeName: '3Fils',
        area: 'Jumeirah Fishing Harbour',
        city: 'Dubai',
        latitude: 25.2116,
        longitude: 55.2494,
        googleMapsUrl: 'https://maps.google.com/?q=3Fils+Dubai',
        averageSpendAed: 210,
        menuHighlights: [
          { item: 'Indomie with Smoked Eel', priceAed: 52 },
          { item: 'Wagyu Overload', priceAed: 98 },
          { item: 'African Powerhouse Dessert', priceAed: 44 },
        ],
      },
    },
  };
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
            latitude: 25.2048,
            longitude: 55.2708,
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
      latitude: 25.2048,
      longitude: 55.2708,
      googleMapsUrl: `https://maps.google.com/?q=${encodeURIComponent(cleanTitle + ' Dubai')}`,
    },
  };
}
