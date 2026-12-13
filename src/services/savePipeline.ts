/**
 * Real save pipeline for the kit's save flow: reads a link through Oriane and turns the
 * resulting reel into the same event streams the scripted demo uses, so Reading and the
 * result screens animate whatever the link actually contains.
 */
import { ingredientArt } from '@/components/flow/art';
import { processReelUrl, ProcessReelResult } from '@/services/reelPipeline';
import {
  ReadingEvent,
  RecipeEvent,
  STEP_MS,
  TripEvent,
  TripPin,
  wait,
} from '@/services/mockSave';
import { artForReel } from '@/utils/saveArt';
import { platformLabel } from '@/utils/format';
import type { ItineraryDetails, ReelItem, ReelPlatform } from '@/types/reel';

export const LIVE_STEPS = ['Watching the video', 'Listening to the audio', 'Reading the caption', 'Working out what it is'];

const aed = (n: number) => `AED ${Math.round(n).toLocaleString('en-US')}`;
const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

function duration(reel?: ReelItem): string {
  const s = reel?.orianeData?.durationSeconds;
  if (!s) return '';
  return `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;
}

/** Headline, summary and button for the Reading reveal, from what the reel is about. */
export function describeReel(reel: ReelItem): { headline: string; summary: string; cta: string; found: string } {
  const d = reel.details;
  switch (d.kind) {
    case 'recipe':
      return {
        headline: 'it’s a recipe!',
        summary: [reel.title, d.ingredients.length ? plural(d.ingredients.length, 'ingredient') : '', `${d.prepMinutes} min`].filter(Boolean).join(' · '),
        cta: d.ingredients.length ? 'See your recipe' : 'See your save',
        found: d.ingredients.length ? plural(d.ingredients.length, 'ingredient') : 'a recipe',
      };
    case 'itinerary':
      return {
        headline: `it’s a ${d.daysCount}-day trip!`,
        summary: [d.destination, plural(d.stops.length, 'place'), d.estimatedBudgetAed ? `est. ${aed(d.estimatedBudgetAed)}` : ''].filter(Boolean).join(' · '),
        cta: 'See your trip',
        found: plural(d.daysCount, 'day'),
      };
    case 'place':
      return {
        headline: d.placeKind === 'hotel' ? 'it’s a place to stay!' : 'it’s a place to go!',
        summary: [d.placeName, d.area || d.city].filter(Boolean).join(' · '),
        cta: 'See the place',
        found: d.placeName,
      };
    case 'course': {
      const art = artForReel(reel);
      const kind = art === 'books' ? 'reading list' : art === 'mic' ? 'podcast' : null;
      return {
        headline: kind ? `it’s a ${kind}!` : 'it’s worth learning!',
        summary: [reel.title, d.courses.length ? plural(d.courses.length, kind === 'reading list' ? 'pick' : 'course') : ''].filter(Boolean).join(' · '),
        cta: 'See your save',
        found: kind === 'reading list' ? 'books' : kind === 'podcast' ? 'an episode' : 'a course',
      };
    }
    case 'resource': {
      const kind = d.mediaType === 'book' ? 'reading list' : d.mediaType === 'podcast' ? 'podcast' : d.mediaType === 'youtube' ? 'video' : 'good read';
      return {
        headline: `it’s a ${kind}!`,
        summary: [reel.title, d.resources.length ? plural(d.resources.length, d.mediaType === 'book' ? 'pick' : 'link') : ''].filter(Boolean).join(' · '),
        cta: 'See your save',
        found: d.mediaType === 'book' ? 'books' : d.mediaType === 'podcast' ? 'an episode' : `a ${kind}`,
      };
    }
    case 'inspiration':
      return {
        headline: 'it’s inspiration!',
        summary: [reel.title, d.theme].filter(Boolean).join(' · '),
        cta: 'See your save',
        found: 'an idea',
      };
    case 'other':
      return {
        headline: 'saved it!',
        summary: reel.title,
        cta: 'See your save',
        found: 'a save',
      };
  }
}

function stepDetail(index: number, reel?: ReelItem): string {
  const o = reel?.orianeData;
  switch (index) {
    case 0:
      return duration(reel) ? `${duration(reel)} watched` : 'watched';
    case 1:
      return o ? (o.transcript ? 'voice found' : 'no voiceover') : 'listened';
    case 2: {
      const words = (o?.caption ?? '').split(/\s+/).filter(Boolean).length;
      return words ? `${words} words` : 'read';
    }
    default:
      return reel ? describeReel(reel).found : '';
  }
}

/** Reads a real link. Steps tick at the kit's ~1.1 s pace while Oriane works in parallel. */
export async function* readLink(url: string, platform: ReelPlatform, signal?: AbortSignal): AsyncGenerator<ReadingEvent> {
  let result: ProcessReelResult | undefined;
  const pending = processReelUrl(url, platform, () => {}).then((r) => (result = r));
  const reelNow = () => (result?.ok ? result.reel : undefined);

  for (let index = 0; index < 3; index++) {
    await wait(STEP_MS, signal);
    yield { type: 'step', index, label: LIVE_STEPS[index], detail: stepDetail(index, reelNow()) };
  }
  const started = Date.now();
  const r = await pending;
  await wait(Math.max(0, STEP_MS - (Date.now() - started)), signal);

  if (r.ok) {
    yield { type: 'step', index: 3, label: LIVE_STEPS[3], detail: stepDetail(3, r.reel) };
    const text = describeReel(r.reel);
    yield { type: 'done', outcome: { type: 'ready', category: r.reel.category, reel: r.reel }, ...text };
  } else if (r.reason === 'not_indexed') {
    yield {
      type: 'done',
      outcome: { type: 'needs_input', message: r.message },
      headline: 'help me out?',
      summary: 'I couldn’t watch this one. Tell me what it is and I’ll file it.',
      cta: 'Save it',
    };
  } else {
    yield {
      type: 'done',
      outcome: { type: 'failed', message: r.message ?? 'Seer could not read that link.' },
      headline: 'something went sideways.',
      summary: r.message ?? 'Seer could not read that link.',
      cta: 'Try again',
    };
  }
}

/* ---------- Result streams built from a real reel ---------- */

const RECIPE_BEAT = 750;
const TRIP_BEAT = 700;

export async function* recipeStreamFromReel(reel: ReelItem, signal?: AbortSignal): AsyncGenerator<RecipeEvent> {
  const d = reel.details;
  if (d.kind !== 'recipe') return;
  const beat = () => wait(RECIPE_BEAT, signal);
  await beat();
  yield { type: 'title', title: reel.title, creator: reel.creatorHandle, platform: platformLabel(reel.platform), expectedIngredients: d.ingredients.length };
  await beat();
  yield { type: 'chips', chips: [`${d.prepMinutes} min prep`, plural(d.servings, 'serving'), plural(d.ingredients.length, 'ingredient')] };
  for (const i of d.ingredients) {
    await beat();
    yield { type: 'ingredient', item: { art: ingredientArt(i.name), name: i.name, qty: i.quantity, priceAed: i.estimatedAed } };
  }
  await beat();
  const apps = [...new Set(d.ingredients.flatMap((i) => i.deliveryLinks.map((l) => l.app)))];
  yield { type: 'price', note: apps.length ? `${apps.slice(0, 3).join(', ')} · estimated just now` : 'Estimated from Dubai grocery prices' };
  await beat();
  yield { type: 'steps', steps: d.steps };
  await beat();
  yield { type: 'done' };
}

export type TripMap = 'tokyo' | 'dubai' | 'plain';

export function tripMapFor(destination: string): TripMap {
  if (/japan|tokyo|kyoto|osaka/i.test(destination)) return 'tokyo';
  if (/dubai|uae|emirates|abu dhabi/i.test(destination)) return 'dubai';
  return 'plain';
}

const FALLBACK_SPOTS = [
  { left: 54, top: 72 },
  { left: 112, top: 118 },
  { left: 186, top: 86 },
  { left: 250, top: 158 },
  { left: 296, top: 98 },
  { left: 150, top: 168 },
  { left: 96, top: 30 },
  { left: 236, top: 34 },
];

/** Pin boxes (30×38) inside the 350×262 map: projected from coordinates when every stop has them. */
export function layoutPins(d: ItineraryDetails, max = 8): Omit<TripPin, 'placesFound'>[] {
  const stops = d.stops.slice(0, max);
  const geo = stops.every((s) => s.latitude != null && s.longitude != null) && stops.length > 1;
  if (!geo) return stops.map((s, k) => ({ n: k + 1, day: s.day, ...FALLBACK_SPOTS[k % FALLBACK_SPOTS.length] }));
  const lats = stops.map((s) => s.latitude!);
  const lngs = stops.map((s) => s.longitude!);
  const [minLat, maxLat, minLng, maxLng] = [Math.min(...lats), Math.max(...lats), Math.min(...lngs), Math.max(...lngs)];
  const spanLat = maxLat - minLat || 1;
  const spanLng = maxLng - minLng || 1;
  return stops.map((s, k) => ({
    n: k + 1,
    day: s.day,
    left: Math.round(30 + ((s.longitude! - minLng) / spanLng) * 270),
    top: Math.round(24 + ((maxLat - s.latitude!) / spanLat) * 150),
  }));
}

export async function* tripStreamFromReel(reel: ReelItem, signal?: AbortSignal): AsyncGenerator<TripEvent> {
  const d = reel.details;
  if (d.kind !== 'itinerary') return;
  const beat = () => wait(TRIP_BEAT, signal);
  const pins = layoutPins(d);
  const day1 = d.stops.filter((s) => s.day === (d.stops[0]?.day ?? 1));
  const areas = [...new Set(day1.map((s) => s.area).filter(Boolean))].slice(0, 2);
  const dayTitle = areas.length ? `Exploring ${areas.join(' & ')}` : `Day 1 in ${d.destination}`;

  await beat();
  yield {
    type: 'title',
    title: reel.title,
    city: d.destination,
    creator: reel.creatorHandle,
    platform: platformLabel(reel.platform),
    days: Math.max(1, d.daysCount),
    expectedPins: pins.length,
    expectedStops: day1.length,
  };
  for (const [k, pin] of pins.entries()) {
    await beat();
    yield { type: 'pin', pin: { ...pin, placesFound: k === pins.length - 1 ? d.stops.length : k + 1 } };
  }
  let spent = 0;
  for (const [k, s] of day1.entries()) {
    await beat();
    spent += s.estimatedAed;
    yield {
      type: 'stop',
      day: 1,
      dayTitle,
      stop: { n: k + 1, name: s.title, meta: [s.area, s.estimatedAed ? aed(s.estimatedAed) : 'free'].filter(Boolean).join(' · '), time: s.timeSlot },
    };
    if (k === 0) yield { type: 'budget', day: 1, dayRange: spent ? `${aed(spent)}…` : '—', final: false };
  }
  await beat();
  yield {
    type: 'budget',
    day: 1,
    dayRange: spent ? aed(spent) : 'free',
    total: d.estimatedBudgetAed ? `est. ${aed(d.estimatedBudgetAed)}` : 'budget tbc',
    final: true,
  };
  await beat();
  yield { type: 'done' };
}
