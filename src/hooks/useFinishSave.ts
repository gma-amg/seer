import { useRouter } from 'expo-router';
import { useReelsStore } from '@/context/ReelsContext';
import { useSaveFlow } from '@/context/SaveFlowContext';
import type { ItineraryStop, ReelItem } from '@/types/reel';
import type { RecipeIngredient, TripStop } from '@/services/mockSave';

type Finished =
  | { kind: 'reel'; reel: ReelItem }
  | { kind: 'recipe'; title: string; creator: string; ingredients: RecipeIngredient[]; steps: string[]; totalAed: number }
  | { kind: 'trip'; title: string; city: string; creator: string; days: number; stops: (TripStop & { day: number })[] };

/** Builds the save for the scripted demo results. */
function demoReel(done: Exclude<Finished, { kind: 'reel' }>): ReelItem {
  const id = `save-${Date.now()}`;
  const savedAt = new Date().toISOString();
  if (done.kind === 'recipe') {
    return {
      id,
      title: done.title,
      summary: `${done.ingredients.length} ingredients · about AED ${done.totalAed.toFixed(2)} at Carrefour.`,
      category: 'recipe',
      platform: 'instagram',
      creatorHandle: done.creator,
      sourceUrl: 'https://www.instagram.com/reel/C9xQ2pasta/',
      savedAt,
      orianeIndexed: false,
      highlightMeta: `AED ${done.totalAed.toFixed(0)} est.`,
      details: {
        kind: 'recipe',
        prepMinutes: 30,
        servings: 2,
        estimatedTotalAed: done.totalAed,
        ingredients: done.ingredients.map((i) => ({ name: i.name, quantity: i.qty, estimatedAed: i.priceAed, deliveryLinks: [] })),
        steps: done.steps,
      },
    };
  }
  return {
    id,
    title: done.title,
    summary: `${done.days} days in ${done.city}, pinned and priced day by day.`,
    category: 'itinerary',
    platform: 'tiktok',
    creatorHandle: done.creator,
    sourceUrl: 'https://www.tiktok.com/@wanderwithmia/video/7392',
    savedAt,
    orianeIndexed: false,
    highlightMeta: `${done.days} days`,
    details: {
      kind: 'itinerary',
      destination: done.city,
      daysCount: done.days,
      estimatedBudgetAed: 3900,
      stops: done.stops.map(
        (s): ItineraryStop => ({
          id: `${id}-stop-${s.n}`,
          day: s.day,
          timeSlot: s.time,
          title: s.name,
          area: done.city,
          note: s.meta,
          estimatedAed: 0,
        }),
      ),
    },
  };
}

/** Files the finished save, clears the in-progress card and returns to Home. */
export function useFinishSave() {
  const router = useRouter();
  const { addReel } = useReelsStore();
  const { clearSave } = useSaveFlow();

  return (done: Finished) => {
    const reel = done.kind === 'reel' ? { ...done.reel, savedAt: new Date().toISOString() } : demoReel(done);
    addReel(reel);
    clearSave();
    if (router.canDismiss()) router.dismissTo('/');
    else router.replace('/');
  };
}
