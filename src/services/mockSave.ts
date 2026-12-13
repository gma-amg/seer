/**
 * Mock save pipeline. Every function here is an async generator of typed events,
 * paced like the design kit, so the screens animate whatever arrives. Swap these
 * for the real AI stream later without touching the UI.
 */
import type { RisoArt } from '@/components/ui/riso/art';
import type { IngredientArt } from '@/components/flow/art';
import type { ReelCategory, ReelItem } from '@/types/reel';
import { detectPlatform, validateReelUrl } from '@/services/reelPipeline';

export type SaveKind = 'recipe' | 'trip';

export interface LinkPreview {
  /** Set only for the built-in sample links, which run the scripted demo. */
  kind?: SaveKind;
  url: string;
  platform: string;
  duration: string;
  caption: string;
  creator: string;
  likes: string;
  art: RisoArt;
}

export const SAMPLE_LINKS: Record<SaveKind, LinkPreview> = {
  recipe: {
    kind: 'recipe',
    url: 'instagram.com/reel/C9xQ2pasta',
    platform: 'Instagram reel',
    duration: '0:48',
    caption: 'The 20-minute pasta my nonna swears by',
    creator: '@nonna.cooks',
    likes: '214k likes',
    art: 'pasta',
  },
  trip: {
    kind: 'trip',
    url: 'tiktok.com/@wanderwithmia/video/7392',
    platform: 'TikTok',
    duration: '0:58',
    caption: '5 days in Tokyo on a budget',
    creator: '@wanderwithmia',
    likes: '88k likes',
    art: 'torii',
  },
};

/** Sample links run the scripted demo; any other reel link is read for real. */
export function previewLink(raw: string): LinkPreview | null {
  const url = raw.trim().replace(/^https?:\/\//, '').replace(/^www\./, '');
  if (!url) return null;
  const sample = Object.values(SAMPLE_LINKS).find((s) => s.url === url);
  if (sample) return sample;
  const check = validateReelUrl(raw);
  if (!check.valid) return null;
  return {
    url: check.url,
    platform: check.platform === 'tiktok' ? 'TikTok' : 'Instagram reel',
    duration: '',
    caption: 'Seer will read this when you save it',
    creator: url.split('/')[0],
    likes: '',
    art: 'plant',
  };
}

/** Why a pasted link can't be saved (null when it can, or when the field is empty). */
export function linkError(raw: string): string | null {
  if (!raw.trim() || previewLink(raw)) return null;
  const check = validateReelUrl(raw);
  if (check.valid) return null;
  return detectPlatform(raw) ? check.error : 'Seer can read Instagram reels and TikToks for now.';
}

export const STEP_MS = 1100;

export const READING_STEPS: Record<SaveKind, string[]> = {
  recipe: ['Watching the video', 'Listening to the audio', 'Reading the caption', 'Finding the recipe'],
  trip: ['Watching the video', 'Listening to the voiceover', 'Spotting places', 'Planning your days'],
};

const STEP_DETAILS: Record<SaveKind, string[]> = {
  recipe: ['0:48 watched', 'voice found', '34 words', '4 ingredients'],
  trip: ['0:58 watched', 'voice found', '12 places', '5 days'],
};

/** A finished reading step, with what Seer found (shown on the right of the row). */
/** How a read ended. Samples carry no reel: their result screens run the scripted streams. */
export type SaveOutcome =
  | { type: 'ready'; category: ReelCategory; reel?: ReelItem }
  | { type: 'needs_input'; message?: string }
  | { type: 'failed'; message: string };

export type ReadingEvent =
  | { type: 'step'; index: number; label: string; detail: string }
  | { type: 'done'; outcome: SaveOutcome; headline: string; summary: string; cta: string };

export function wait(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) return reject(new DOMException('Aborted', 'AbortError'));
    const t = setTimeout(resolve, ms);
    signal?.addEventListener(
      'abort',
      () => {
        clearTimeout(t);
        reject(new DOMException('Aborted', 'AbortError'));
      },
      { once: true },
    );
  });
}

/** Reading: one `step` event per finished step (~1.1s each), then `done`. */
export async function* readSave(kind: SaveKind, signal?: AbortSignal): AsyncGenerator<ReadingEvent> {
  const steps = READING_STEPS[kind];
  for (let index = 0; index < steps.length; index++) {
    await wait(STEP_MS, signal);
    yield { type: 'step', index, label: steps[index], detail: STEP_DETAILS[kind][index] };
  }
  yield kind === 'recipe'
    ? {
        type: 'done',
        outcome: { type: 'ready', category: 'recipe' },
        headline: 'it’s a recipe!',
        summary: 'Tomato pasta · 4 ingredients · 20 min',
        cta: 'See your recipe',
      }
    : {
        type: 'done',
        outcome: { type: 'ready', category: 'itinerary' },
        headline: 'it’s a 5-day trip!',
        summary: 'Tokyo · 12 places · est. AED 3,900',
        cta: 'See your trip',
      };
}

/* ---------- Recipe result stream (kit 4.5, 750ms beats) ---------- */

export interface RecipeIngredient {
  art: IngredientArt;
  name: string;
  qty: string;
  priceAed: number;
}

export type RecipeEvent =
  | { type: 'title'; title: string; creator: string; platform: string; expectedIngredients: number }
  | { type: 'chips'; chips: string[] }
  | { type: 'ingredient'; item: RecipeIngredient }
  | { type: 'price'; note: string }
  | { type: 'steps'; steps: string[] }
  | { type: 'done' };

const RECIPE_BEAT = 750;

const RECIPE_SCRIPT: RecipeEvent[] = [
  { type: 'title', title: 'Tomato pasta', creator: '@nonna.cooks', platform: 'Instagram', expectedIngredients: 4 },
  { type: 'chips', chips: ['10 min prep', '20 min cook', '2 servings'] },
  { type: 'ingredient', item: { art: 'tomato', name: 'Tomatoes', qty: '500 g', priceAed: 5.5 } },
  { type: 'ingredient', item: { art: 'spaghetti', name: 'Spaghetti', qty: '250 g', priceAed: 6 } },
  { type: 'ingredient', item: { art: 'oil', name: 'Olive oil', qty: '2 tbsp', priceAed: 3 } },
  { type: 'ingredient', item: { art: 'basil', name: 'Fresh basil', qty: '1 bunch', priceAed: 4 } },
  { type: 'price', note: 'Carrefour · cheapest of 3 stores · updated 2 min ago' },
  {
    type: 'steps',
    steps: [
      'Boil the spaghetti in well-salted water.',
      'Blister the tomatoes in olive oil, then add basil.',
    ],
  },
  { type: 'done' },
];

export async function* recipeStream(signal?: AbortSignal): AsyncGenerator<RecipeEvent> {
  for (const event of RECIPE_SCRIPT) {
    await wait(RECIPE_BEAT, signal);
    yield event;
  }
}

/* ---------- Trip result stream (kit 4.6, 700ms beats) ---------- */

export interface TripPin {
  n: number;
  day: number;
  /** Position inside the 350×262 map (pin box top-left). */
  left: number;
  top: number;
  placesFound: number;
}

export interface TripStop {
  n: number;
  name: string;
  meta: string;
  time: string;
}

export type TripEvent =
  | { type: 'title'; title: string; city: string; creator: string; platform: string; days: number; expectedPins: number; expectedStops: number }
  | { type: 'pin'; pin: TripPin }
  | { type: 'stop'; day: number; dayTitle: string; stop: TripStop }
  | { type: 'budget'; day: number; dayRange: string; total?: string; final: boolean }
  | { type: 'done' };

const TRIP_BEAT = 700;

const PINS: Omit<TripPin, 'placesFound'>[] = [
  { n: 1, day: 1, left: 54, top: 72 },
  { n: 2, day: 1, left: 112, top: 118 },
  { n: 3, day: 1, left: 186, top: 86 },
  { n: 4, day: 2, left: 250, top: 158 },
  { n: 5, day: 2, left: 296, top: 98 },
];

const DAY1 = 'Exploring Asakusa & Shibuya';

const TRIP_SCRIPT: TripEvent[][] = [
  [{ type: 'title', title: '5 days in Tokyo', city: 'Tokyo', creator: '@wanderwithmia', platform: 'TikTok', days: 5, expectedPins: 5, expectedStops: 3 }],
  ...PINS.map((p, i): TripEvent[] => [{ type: 'pin', pin: { ...p, placesFound: (i + 1) * 2 + 2 } }]),
  [
    { type: 'stop', day: 1, dayTitle: DAY1, stop: { n: 1, name: 'Senso-ji Temple', meta: 'Sightseeing · free', time: '9:00' } },
    { type: 'budget', day: 1, dayRange: 'AED 180–300…', final: false },
  ],
  [{ type: 'stop', day: 1, dayTitle: DAY1, stop: { n: 2, name: 'Nakamise Street', meta: 'Snacks & shopping · AED 40–80', time: '10:30' } }],
  [{ type: 'stop', day: 1, dayTitle: DAY1, stop: { n: 3, name: 'Shibuya Crossing', meta: 'Sightseeing · free', time: '17:00' } }],
  [{ type: 'budget', day: 1, dayRange: 'AED 430–750', total: 'est. AED 3,900', final: true }],
  [{ type: 'done' }],
];

export async function* tripStream(signal?: AbortSignal): AsyncGenerator<TripEvent> {
  for (const beat of TRIP_SCRIPT) {
    await wait(TRIP_BEAT, signal);
    for (const event of beat) yield event;
  }
}
